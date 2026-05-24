"use client";

import React, { useState, type FormEvent } from "react";
import { Modal } from "@coe/ui/Modal";
import { Button } from "@coe/ui/Button";
import { Input } from "@coe/ui/Input";
import { useCreateInterview } from "../interview.hooks";

interface CreateInterviewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateInterviewModal: React.FC<CreateInterviewModalProps> = ({
  isOpen,
  onClose,
}) => {
  const createInterview = useCreateInterview();

  const [candidateId, setCandidateId] = useState("");
  const [position, setPosition] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [questionsText, setQuestionsText] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!candidateId.trim() || !position.trim() || !scheduledAt) {
      setFormError("Please fill in all required fields.");
      return;
    }

    const questions = questionsText
      .split("\n")
      .map((q) => q.trim())
      .filter(Boolean);

    if (questions.length === 0) {
      setFormError("Please add at least one question.");
      return;
    }

    try {
      await createInterview.mutateAsync({
        candidateId: candidateId.trim(),
        scheduledAt,
        questions,
      });
      setCandidateId("");
      setPosition("");
      setScheduledAt("");
      setQuestionsText("");
      onClose();
    } catch {
      setFormError("Failed to create interview. Please try again.");
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Schedule Interview" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        {formError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {formError}
          </div>
        )}

        <Input
          label="Candidate ID"
          placeholder="e.g. candidate_123"
          value={candidateId}
          onChange={(e) => setCandidateId(e.target.value)}
          fullWidth
        />

        <Input
          label="Position"
          placeholder="e.g. Senior Frontend Developer"
          value={position}
          onChange={(e) => setPosition(e.target.value)}
          fullWidth
        />

        <Input
          label="Date & Time"
          type="datetime-local"
          value={scheduledAt}
          onChange={(e) => setScheduledAt(e.target.value)}
          fullWidth
        />

        <div className="form-group">
          <label className="form-label" htmlFor="questions">
            Questions (one per line)
          </label>
          <textarea
            id="questions"
            rows={5}
            className="block w-full rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm text-neutral-900 placeholder-neutral-400 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-neutral-800 dark:text-white dark:placeholder-neutral-500 dark:border-neutral-700"
            placeholder="Tell me about your experience with React...&#10;How do you handle state management?"
            value={questionsText}
            onChange={(e) => setQuestionsText(e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={createInterview.isPending}>
            Schedule Interview
          </Button>
        </div>
      </form>
    </Modal>
  );
};