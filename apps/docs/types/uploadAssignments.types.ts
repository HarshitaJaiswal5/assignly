import type { Assignment } from '@/types/assignment.types';

export interface UploadAssignmentFormProps {
  onSubmit?: (data: UploadAssignmentFormData) => void;
  isSubmitting?: boolean;
}

export interface UploadAssignmentFormData {
  title: string;
  category: string;
  description: string;
  amount: number;
  dueDate: string;
  dueTime: string;
  location: string;
  instructions: string;
  deliveryLatitude: number | null;
  deliveryLongitude: number | null;
}

export interface UploadAssignmentFiles {
  questionsFile: File | null;
  referenceFile: File | null;
}

export interface CreateAssignmentPayload {
  title: string;
  description: string;
  subject: string[];
  amount: number;
  deliveryDate: string;
  deliveryAddress: string;
  deliveryLatitude?: number;
  deliveryLongitude?: number;
  instructions?: string;
  descriptionPDF?: string | null;
  referencePDF?: string | null;
  additionalStationary?: string[];
  additionalStationaryAmount?: number;
}

export interface CreateAssignmentResponse {
  success: boolean;
  message: string;
  data: Assignment.AssignmentDetails;
}

