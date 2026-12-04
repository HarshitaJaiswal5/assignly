import { useQuery } from '@tanstack/react-query';

import { applicationService } from '@/services/applicationService';

export const useGigApplicants = (gigId: string) => {
  return useQuery({
    queryKey: ['assignment-applications', gigId],
    queryFn: () => applicationService.getGigApplicants(gigId),
    enabled: Boolean(gigId),
    staleTime: 30 * 1000,
  });
};

export const useActiveWork = () => {
  return useQuery({
    queryKey: ['active-work'],
    queryFn: () => applicationService.getActiveWork(),
    staleTime: 30 * 1000,
  });
};