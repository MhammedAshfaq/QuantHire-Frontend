# 9. Interview Module (Core Feature)

---

## Interview UI Architecture

The interview module is the most complex frontend feature. It handles three modalities (text, audio, video), real-time recording via MediaRecorder API, chunked uploads to S3 via pre-signed URLs, server-authoritative timer synchronization, and offline resilience with IndexedDB persistence.

```
┌────────────────────────────────────────────────────────────┐
│                INTERVIEW PAGE ARCHITECTURE                   │
│                                                            │
│  InterviewPage                                              │
│  ├── InterviewHeader                                        │
│  │   ├── CompanyLogo (tenant-branded)                       │
│  │   ├── ProgressBar (question 4 of 10)                     │
│  │   └── TotalTimer (45:00 remaining)                       │
│  │                                                          │
│  ├── QuestionStage (one question at a time)                 │
│  │   ├── ReadPhase (15s)                                    │
│  │   │   └── QuestionCard (question text, difficulty badge) │
│  │   ├── PreparePhase (30s, auto-advance)                   │
│  │   │   └── ThinkingIndicator (animated countdown)         │
│  │   └── RespondPhase (N minutes per question config)       │
│  │       ├── [if text] → TextResponseEditor                │
│  │       ├── [if audio] → AudioRecorder                     │
│  │       └── [if video] → VideoRecorder                     │
│  │                                                          │
│  ├── AutosaveIndicator ("Saved 5s ago" / "Saving...")       │
│  ├── NetworkStatusBar (shows only when offline/weak)        │
│  └── NavigationButtons (Previous, Next, Submit)             │
└────────────────────────────────────────────────────────────┘
```

---

## Interview State Machine (Client)

```typescript
// features/interviews/utils/interviewStateMachine.ts

type InterviewPhase =
  | 'loading'           // Fetching interview data
  | 'preflight'         // Browser checks, camera/mic permissions
  | 'consent'           // Recording consent screen
  | 'instructions'      // "You will answer 10 questions..."
  | 'question_read'     // Reading phase (15s)
  | 'question_prepare'  // Preparation phase (30s)
  | 'question_respond'  // Response phase (N minutes)
  | 'question_review'   // Review answer before next
  | 'complete'          // All questions answered -> submit
  | 'submitted'         // Final submission confirmed
  | 'error';            // Recoverable or non-recoverable error

type InterviewEvent =
  | 'LOADED' | 'START_CONSENT' | 'CONSENT_GIVEN'
  | 'READ_TIMEOUT' | 'PREPARE_TIMEOUT'
  | 'RESPONSE_START' | 'RESPONSE_SUBMIT'
  | 'NEXT_QUESTION' | 'PREV_QUESTION'
  | 'SUBMIT_INTERVIEW' | 'ERROR';

const transitions: Record<InterviewPhase, Partial<Record<InterviewEvent, InterviewPhase>>> = {
  loading:          { LOADED: 'preflight' },
  preflight:        { START_CONSENT: 'consent', ERROR: 'error' },
  consent:          { CONSENT_GIVEN: 'instructions' },
  instructions:     { RESPONSE_START: 'question_read' },
  question_read:    { READ_TIMEOUT: 'question_prepare' },
  question_prepare: { PREPARE_TIMEOUT: 'question_respond' },
  question_respond: { RESPONSE_SUBMIT: 'question_review' },
  question_review:  { NEXT_QUESTION: 'question_read', PREV_QUESTION: 'question_read' },
  complete:         { SUBMIT_INTERVIEW: 'submitted' },
  error:            { LOADED: 'preflight' },
};
```

---

## Recording UI (MediaRecorder API)

### Video Recorder Hook
```typescript
// features/media/hooks/useVideoRecorder.ts
interface UseVideoRecorderOptions {
  onChunkReady: (chunk: Blob, index: number) => Promise<void>;
  chunkIntervalMs: number;      // 30_000 (30s per chunk)
}

export function useVideoRecorder(options: UseVideoRecorderOptions) {
  const [recordingState, setRecordingState] = useState<
    'inactive' | 'requesting' | 'recording' | 'paused' | 'error'
  >('inactive');
  const [duration, setDuration] = useState(0);
  const [previewStream, setPreviewStream] = useState<MediaStream | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunkIndexRef = useRef(0);

  const startRecording = useCallback(async () => {
    try {
      setRecordingState('requesting');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720, frameRate: 24 },
        audio: { sampleRate: 48000, channelCount: 1, echoCancellation: true, noiseSuppression: true },
      });

      setPreviewStream(stream);
      const recorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')
          ? 'video/webm;codecs=vp8,opus'
          : 'video/webm',
      });

      recorder.ondataavailable = async (event) => {
        if (event.data.size > 0) {
          await options.onChunkReady(event.data, chunkIndexRef.current++);
        }
      };

      recorder.onerror = () => setRecordingState('error');
      recorder.start(options.chunkIntervalMs);
      mediaRecorderRef.current = recorder;
      setRecordingState('recording');
    } catch (err) {
      if (err instanceof DOMException && err.name === 'NotAllowedError') {
        setRecordingState('error');
      }
    }
  }, []);

  const stopRecording = useCallback(() => {
    mediaRecorderRef.current?.stop();
    previewStream?.getTracks().forEach((t) => t.stop());
    setRecordingState('inactive');
    setPreviewStream(null);
  }, [previewStream]);

  return { recordingState, duration, previewStream, startRecording, stopRecording };
}
```

### Chunked Upload Integration
```typescript
// features/media/hooks/useMediaUpload.ts
export function useMediaUpload(interviewId: string, questionId: string) {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [totalChunks, setTotalChunks] = useState(0);
  const uploadedChunks = useRef(0);
  const etagsRef = useRef<Array<{ etag: string; partNumber: number }>>([]);

  const uploadChunk = useCallback(async (chunk: Blob, index: number) => {
    setTotalChunks((n) => n + 1);
    const { uploadUrl } = await mediaService.getUploadUrl(interviewId, questionId, index);
    const response = await fetch(uploadUrl, { method: 'PUT', body: chunk });
    etagsRef.current.push({ etag: response.headers.get('ETag') ?? '', partNumber: index + 1 });
    uploadedChunks.current++;
    setUploadProgress((uploadedChunks.current / (totalChunks || 1)) * 100);
  }, [interviewId, questionId]);

  const finalize = useCallback(async () => {
    await mediaService.finalizeUpload(interviewId, questionId, {
      chunks: etagsRef.current,
      totalChunks: uploadedChunks.current,
    });
  }, [interviewId, questionId]);

  return { uploadProgress, uploadChunk, finalize };
}
```

---

## Timer Synchronization

The client timer is display-only. The server is authoritative for deadlines to handle clock skew.

```typescript
// features/interviews/hooks/useInterviewTimer.ts
export function useInterviewTimer(deadline: string, onExpire: () => void) {
  const [remaining, setRemaining] = useState(() =>
    Math.max(0, Math.floor((new Date(deadline).getTime() - Date.now()) / 1000))
  );

  useEffect(() => {
    // Sync with server every 60s
    const syncInterval = setInterval(async () => {
      const { serverTime } = await interviewService.getServerTime();
      const corrected = Math.max(
        0,
        Math.floor((new Date(deadline).getTime() - new Date(serverTime).getTime()) / 1000)
      );
      setRemaining(corrected);
    }, 60_000);

    // Local countdown (display only)
    const tick = setInterval(() => {
      setRemaining((prev) => { if (prev <= 1) { onExpire(); return 0; } return prev - 1; });
    }, 1000);

    return () => { clearInterval(syncInterval); clearInterval(tick); };
  }, [deadline]);

  return {
    minutes: Math.floor(remaining / 60),
    seconds: remaining % 60,
    isWarning: remaining < 60,
    isCritical: remaining < 30,
  };
}
```

---

## State Persistence & Resume

```typescript
// Features/interviews/hooks/useInterviewResume.ts
interface LocalInterviewState {
  interviewId: string;
  currentQuestionIndex: number;
  responses: Record<string, {
    text: string;
    status: 'draft' | 'saving' | 'saved';
    savedAt: string | null;
  }>;
}

// On mount: reconcile IndexedDB local state with server state
export function useInterviewResume(interviewId: string) {
  const [localState, setLocalState] = useState<LocalInterviewState | null>(null);

  useEffect(() => {
    const local = loadFromIndexedDB(interviewId);
    const serverState = await interviewService.getResumeState(interviewId);
    // Server-confirmed responses are locked; local-only are still editable
    setLocalState(reconcile(local, serverState));
  }, [interviewId]);

  return localState;
}
```

---

## Edge Cases the Interview UI Handles

| Scenario | UI Response |
|---|---|
| Camera permission denied | Fall back to audio-only; show "Enable camera for video responses" |
| Mic permission denied | Switch to text-only mode; show message explaining limitation |
| Browser doesn't support MediaRecorder | Pre-flight catches this; offers "Continue with text-only mode" |
| Tab hidden during recording | Visual warning overlay on refocus; log to analytics |
| Internet disconnected | Offline banner; responses saved to IndexedDB; retry on reconnect |
| Upload fails after 3 retries | Option: "Continue without uploading" or "Retry upload" |
| Timer expires mid-response | Auto-save current text; mark as timed out; advance to next |
| Multiple tabs open | Server detects duplicate session; second tab shows "Interview already in progress" |