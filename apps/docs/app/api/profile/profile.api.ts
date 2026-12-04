import { apiClient } from '@/lib/api/ApiClient';
import { ApiResponse } from '@/types/applicants.types';

import type {
  ProfileResponse,
  UpdateProfileRequest,
} from '@/types/profile.types';


export class ProfileApiService {
  public async getMyProfile(): Promise<ProfileResponse> {
    const response = await apiClient.get<ApiResponse<ProfileResponse>>(
      '/profile/me'
    );

    return response.data;
  }

  public async updateMyProfile(
    data: UpdateProfileRequest
  ): Promise<ProfileResponse> {
    const response = await apiClient.patch<ApiResponse<ProfileResponse>>(
      '/profile/me',
      data
    );

    return response.data;
  }
}

export const profileApiService = new ProfileApiService();