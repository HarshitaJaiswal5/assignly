import { profileApiService } from '@/app/api/profile/profile.api';

import type {
  ProfileResponse,
  UpdateProfileRequest,
} from '@/types/profile.types';

export class ProfileService {
  public async getMyProfile(): Promise<ProfileResponse> {
    return profileApiService.getMyProfile();
  }

  public async updateMyProfile(
    data: UpdateProfileRequest
  ): Promise<ProfileResponse> {
    return profileApiService.updateMyProfile(data);
  }
}

export const profileService = new ProfileService();