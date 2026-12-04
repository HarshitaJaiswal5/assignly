import { profileRepository } from '@repositories/profile.repository.js';
import type { UpdateProfileInput } from '@repo/zod-validation/types';
import type { ProfileResponse } from '@shared-types/profile.js';

const mapProfile = (profile: Awaited<
  ReturnType<typeof profileRepository.getOrCreateProfile>
>): ProfileResponse => ({
  ...profile,
  keywords: Array.isArray(profile.keywords)
    ? profile.keywords as ProfileResponse['keywords']
    : [],
});

export const profileService = {
  getMyProfile: async (
    userId: string
  ): Promise<ProfileResponse> => {
    const profile =
      await profileRepository.getOrCreateProfile(userId);

    return mapProfile(profile);
  },

  updateMyProfile: async (
    userId: string,
    data: UpdateProfileInput
  ): Promise<ProfileResponse> => {
    const profile =
      await profileRepository.updateProfile(userId, data);

    return mapProfile(profile);
  },
};