import { useMutation, useQueryClient } from '@tanstack/react-query';
import { gigService } from '@/services/assignmentService';

import type {
  CreateAssignmentPayload,
} from '@/types/uploadAssignments.types';

export const useCreateAssignment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateAssignmentPayload) =>
      gigService.createAssignment(payload),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['my-assignments', 'posted'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['gigs'],
        }),
      ]);
    },
  });
};