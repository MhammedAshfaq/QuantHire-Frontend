import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { interviewApi } from "./interview.api";
import { QUERY_KEYS } from "@coe/config/constants";
import type {
  InterviewListParams,
  CreateInterviewRequest,
  UpdateInterviewRequest,
} from "./interview.types";

export function useInterviews(params?: InterviewListParams) {
  return useQuery({
    queryKey: [...QUERY_KEYS.INTERVIEWS.LIST, params],
    queryFn: () => interviewApi.list(params),
  });
}

export function useInterview(id: string) {
  return useQuery({
    queryKey: QUERY_KEYS.INTERVIEWS.DETAIL(id),
    queryFn: () => interviewApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateInterview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateInterviewRequest) => interviewApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.INTERVIEWS.LIST });
    },
  });
}

export function useUpdateInterview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateInterviewRequest }) =>
      interviewApi.update(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.INTERVIEWS.LIST });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.INTERVIEWS.DETAIL(id) });
    },
  });
}

export function useDeleteInterview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => interviewApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.INTERVIEWS.LIST });
    },
  });
}