export namespace Assignment {
  export enum GigCategory {
    DSA = 'DSA',
    WEB_DEV = 'Web Dev',
    JAVA = 'Java',
    PYTHON = 'Python',
    DATABASE = 'Database',
    DESIGN = 'Design',
    WRITING = 'Writing',
    OTHERS = 'Others',
  }

  export type AssignmentStatus =
    | 'OPEN'
    | 'ASSIGNED'
    | 'COMPLETED'
    | 'IN_PROGRESS'
    | 'SUBMITTED'
    | 'CANCELLED';

  export interface TrackAssignment {
    id: string;
    title: string;
    category: GigCategory;

    user: {
      name: string;
      avatar: boolean;
    };

    amount: number;
    deliveryDate: string;

    applicantsCount: number;
  }

  export interface AssignmentDetails extends TrackAssignment {
    instructions: string;
    referencePdf: string | null;
    additionalStationaryAmount: number;
  }

  export interface TrackAssignmentCardProps {
    Assignment: TrackAssignment;
    onViewDetails?: (Assignment: TrackAssignment) => void;
  }

  export interface Response {
    success: boolean;
    message: string;
    data: TrackAssignment[];
  }

  export interface DetailsResponse {
    success: boolean;
    message: string;
    data: AssignmentDetails;
  }
}
