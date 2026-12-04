import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import type { ApplicationActionPayload } from '@/types/applicants.types';
import { applicationActionService } from '@/services/applicationActionService';

const useApplicantAction = (
  action: (data: ApplicationActionPayload) => Promise<unknown>
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: action,

    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['assignment-applications', variables.gigId],
        }),
        queryClient.invalidateQueries({
          queryKey: ['active-work'],
        }),
      ]);
    },
  });
};

export const useGigApplicants = (gigId: string) => {
  return useQuery({
    queryKey: ['assignment-applications', gigId],
    queryFn: () => applicationActionService.getGigApplicants(gigId),
    enabled: Boolean(gigId),
    staleTime: 30 * 1000,
  });
};

export const useAcceptApplicant = () => {
  return useApplicantAction((data) =>
    applicationActionService.acceptApplicant(data)
  );
};

export const useRejectApplicant = () => {
  return useApplicantAction((data) =>
    applicationActionService.rejectApplicant(data)
  );
};

export const useRestoreApplicant = () => {
  return useApplicantAction((data) =>
    applicationActionService.restoreApplicant(data)
  );
};