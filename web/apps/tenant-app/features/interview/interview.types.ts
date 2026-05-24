export interface Interview {
  id: string;
  candidateId: string;
  candidateName: string;
  position: string;
  scheduledAt: string;
  status: InterviewStatus;
  score?: number;
  questions: InterviewQuestion[];
  feedback?: InterviewFeedback;
}

export type InterviewStatus = "scheduled" | "in_progress" | "completed" | "cancelled";

export interface InterviewQuestion {
  id: string;
  text: string;
  type: "technical" | "behavioral" | "situational";
  answer?: string;
  score?: number;
}

export interface InterviewFeedback {
  overallScore: number;
  strengths: string[];
  weaknesses: string[];
  notes: string;
  recommendation: "hire" | "reject" | "reconsider";
}

export interface InterviewListParams {
  status?: InterviewStatus;
  page?: number;
  limit?: number;
  search?: string;
}

export interface CreateInterviewRequest {
  candidateId: string;
  scheduledAt: string;
  questions: string[];
}

export interface UpdateInterviewRequest {
  status?: InterviewStatus;
  scheduledAt?: string;
}