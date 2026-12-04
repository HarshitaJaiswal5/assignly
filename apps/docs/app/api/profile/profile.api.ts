import { apiClient } from '@/lib/api/ApiClient';
import type {
  ProfileApiResponse,
  ProfileResponse,
  UpdateProfileRequest,
} from '@/types/profile.types';


export class ProfileApiService {
  public async getMyProfile(): Promise<ProfileResponse> {
    const response = await apiClient.get<ProfileApiResponse>(
      '/profile/me'
    );

    return response.data;
  }

  public async updateMyProfile(
    data: UpdateProfileRequest
  ): Promise<ProfileResponse> {
    const response = await apiClient.patch<ProfileApiResponse>(
      '/profile/me',
      data
    );

    return response.data;
  }
}

export const profileApiService = new ProfileApiService();