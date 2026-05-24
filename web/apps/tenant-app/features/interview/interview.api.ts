import { apiClient } from "@coe/utils/api";
import type {
  Interview,
  InterviewListParams,
  CreateInterviewRequest,
  UpdateInterviewRequest,
  InterviewFeedback,
} from "./interview.types";

export const interviewApi = {
  list: (params?: InterviewListParams) => {
    const query = params
      ? "?" +
        new URLSearchParams(
          Object.fromEntries(
            Object.entries(params).filter(([, v]) => v != null)
          ) as Record<string, string>
        ).toString()
      : "";
    return apiClient<Interview[]>(`/interviews${query}`);
  },

  getById: (id: string) =>
    apiClient<Interview>(`/interviews/${id}`),

  create: (data: CreateInterviewRequest) =>
    apiClient<Interview>("/interviews", {
      method: "POST",
      body: JSON.stringify(data) as unknown as undefined,
    }),

  update: (id: string, data: UpdateInterviewRequest) =>
    apiClient<Interview>(`/interviews/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data) as unknown as undefined,
    }),

  delete: (id: string) =>
    apiClient<void>(`/interviews/${id}`, { method: "DELETE" }),

  submitFeedback: (id: string, feedback: InterviewFeedback) =>
    apiClient<void>(`/interviews/${id}/feedback`, {
      method: "POST",
      body: JSON.stringify(feedback) as unknown as undefined,
    }),
};