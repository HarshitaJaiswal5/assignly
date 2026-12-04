import { applicationApiService } from '@/app/api/application/application.api';
import type {
  ApplicationActionResponse,
  GigApplicantsResponse,
} from '@/types/applicants.types';
import type { ApplicationActionPayload } from '@/types/applicants.types';
import { applicationActionApiService } from '@/app/api/application/application.action.api';

export class ApplicationActionService {
  public async getGigApplicants(
    gigId: string
  ): Promise<GigApplicantsResponse> {
    return applicationActionApiService.getGigApplicants(gigId);
  }

  public async acceptApplicant(
    data: ApplicationActionPayload
  ): Promise<ApplicationActionResponse> {
    return applicationActionApiService.acceptApplicant(data);
  }

  public async rejectApplicant(
    data: ApplicationActionPayload
  ): Promise<ApplicationActionResponse> {
    return applicationActionApiService.rejectApplicant(data);
  }

  public async restoreApplicant(
    data: ApplicationActionPayload
  ): Promise<ApplicationActionResponse> {
    return applicationActionApiService.restoreApplicant(data);
  }
}

export const applicationActionService = new ApplicationActionService();