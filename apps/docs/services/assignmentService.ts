import type { GigFilters } from '@/types/gigFilters.types';
import type { Assignment } from '@/types/assignment.types';
import { gigApiService } from '@/app/api/assignment/assignment.api';
import { MyAssignments } from '@/types/myAssignments.types';
import {
  CreateAssignmentPayload,
  CreateAssignmentResponse,
} from '@/types/uploadAssignments.types';
import { PostedFilter, PostedGigsData } from '@/types/postedGigs.types';

export class GigService {
  public async getGigs(
    filters: GigFilters
  ): Promise<Assignment.TrackAssignment[]> {
    return gigApiService.getGigs(filters);
  }

  public async getGigDetails(
    gigId: string
  ): Promise<Assignment.AssignmentDetails> {
    return gigApiService.getGigDetails(gigId);
  }

  public async getPostedAssignments(
    status: PostedFilter = 'ALL'
  ): Promise<PostedGigsData> {
    return gigApiService.getPostedAssignments(status);
  }

  public async getRequestedAssignments(): Promise<
    MyAssignments.RequestedAssignment[]
  > {
    return gigApiService.getRequestedAssignments();
  }

  public async createAssignment(
    payload: CreateAssignmentPayload
  ): Promise<CreateAssignmentResponse> {
    return gigApiService.createAssignment(payload);
  }
}

export const gigService = new GigService();
