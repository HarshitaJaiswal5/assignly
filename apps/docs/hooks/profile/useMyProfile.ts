import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { profileService } from '@/services/profileService';

import type {
  ProfileResponse,
  UpdateProfileRequest,
} from '@/types/profile.types';

export const PROFILE_QUERY_KEY = ['my-profile'];

export const useProfile = {
  get: () =>
    useQuery<ProfileResponse, Error>({
      queryKey: PROFILE_QUERY_KEY,
      queryFn: () => profileService.getMyProfile(),
      staleTime: 30 * 1000,
    }),

  update: () => {
    const queryClient = useQueryClient();

    return useMutation<
      ProfileResponse,
      Error,
      UpdateProfileRequest
    >({
      mutationFn: (data) => profileService.updateMyProfile(data),

      onSuccess: (updatedProfile) => {
        queryClient.setQueryData<ProfileResponse>(
          PROFILE_QUERY_KEY,
          updatedProfile
        );
      },
    });
  },
};