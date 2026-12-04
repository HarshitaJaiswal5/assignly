export namespace Application {
  export interface ApplyRequest {
    negotiatedPrice: number;
  }

  export interface Application {
    id: string;
    gigId: string;
    userId: string;
    negotiatedPrice: number;
    status: string;
    createdAt: string;
  }

  export interface ApplyResponse {
    success: boolean;
    message: string;
    data: null;
  }

  export interface ApplyAssignmentRequest extends ApplyRequest {
    gigId: string;
  }

  export type ActiveWorkStage = 'ACCEPTED' | 'SUBMISSION' | 'COMPLETED';

  export interface ActiveWorkItem {
    id: string;
    applicationId: string;
    title: string;
    category: string;
    amount: number;
    deliveryDate: string;
    deliveryAddress: string;
    stage: ActiveWorkStage;
    poster: {
      id: string;
      name: string;
      image: string | null;
    };
    acceptedAt: string | null;
    submittedAt: string | null;
  }
}
