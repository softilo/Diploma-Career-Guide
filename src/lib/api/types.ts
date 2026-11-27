export type GlobalRole = 'PLATFORM_ADMIN' | 'STUDENT';
export type DepartmentRole = 'DEPARTMENT_ADMIN' | 'MENTOR' | 'MODERATOR';
export type RevisionStatus = 'DRAFT' | 'SUBMITTED' | 'CHANGES_REQUESTED' | 'PUBLISHED' | 'ARCHIVED';
export type QuestionStatus = 'OPEN' | 'ASSIGNED' | 'ANSWERED' | 'SPAM';

export interface UserMembership {
  departmentId: string;
  departmentSlug: string;
  departmentName?: string;
  role: DepartmentRole;
  expertise?: string | null;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  globalRole: GlobalRole;
  avatarUrl?: string | null;
  bio?: string | null;
  isActive: boolean;
  memberships: UserMembership[];
  createdAt: string;
}

export interface TrackStep {
  id: string;
  stepKey: string;
  orderIndex: number;
  title: string;
  description: string;
  estimatedHours: number;
  resourceTitle: string;
  resourceUrl: string;
}

export interface TrackSummary {
  id: string;
  title: string;
  slug: string;
  summary: string;
  dailyWork: string;
  entryRole: string;
  requiredTools: string;
  salaryRange?: string | null;
}

export interface DepartmentSummary {
  id: string;
  name: string;
  slug: string;
  code: string;
  description?: string | null;
  tracks: TrackSummary[];
}

export interface DepartmentDetail extends DepartmentSummary {
  memberships: Array<{
    id: string;
    role: DepartmentRole;
    expertise?: string | null;
    user: {
      id: string;
      name: string;
      avatarUrl?: string | null;
      bio?: string | null;
    };
  }>;
}

export interface GuideDetail {
  id: string;
  version: number;
  title: string;
  summary: string;
  taskTitle: string;
  taskDescription: string;
  taskVerificationCriteria: string;
  portfolioOutcome: string;
  author: {
    id: string;
    name: string;
    avatarUrl?: string | null;
    bio?: string | null;
  };
  reviewer?: {
    id: string;
    name: string;
    avatarUrl?: string | null;
    bio?: string | null;
  } | null;
  reviewNotes?: string | null;
  publishedAt: string;
  steps: TrackStep[];
}

export interface AnswerItem {
  id: string;
  body: string;
  createdAt: string;
  author: {
    id: string;
    name: string;
    avatarUrl?: string | null;
    bio?: string | null;
    memberships?: UserMembership[];
  };
}

export interface QuestionItem {
  id: string;
  title: string;
  body: string;
  projectUrl?: string | null;
  status: QuestionStatus;
  createdAt: string;
  student: {
    id: string;
    name: string;
    avatarUrl?: string | null;
  };
  assignedMentor?: {
    id: string;
    name: string;
    avatarUrl?: string | null;
    bio?: string | null;
  } | null;
  answers: AnswerItem[];
}

export interface TrackWithGuide extends TrackSummary {
  department: {
    id: string;
    name: string;
    slug: string;
    code: string;
  };
  steps: TrackStep[];
  guide: GuideDetail | null;
  questions: QuestionItem[];
}

export interface PlanProgressItem {
  trackId: string;
  trackTitle: string;
  trackSlug: string;
  department: {
    id: string;
    name: string;
    slug: string;
    code: string;
  };
  completedStepIds: string[];
  totalSteps: number;
  completedCount: number;
  progressPercent: number;
  isCompleted: boolean;
  savedAt: string;
  updatedAt: string;
}

export interface MentorProfile {
  id: string;
  name: string;
  avatarUrl?: string | null;
  bio?: string | null;
  createdAt: string;
  memberships: Array<{
    id: string;
    role: DepartmentRole;
    expertise?: string | null;
    department: {
      id: string;
      name: string;
      slug: string;
      code: string;
    };
  }>;
  authoredRevisions: Array<{
    id: string;
    version: number;
    title: string;
    summary: string;
    publishedAt: string;
    track: {
      id: string;
      title: string;
      slug: string;
      department: {
        name: string;
        slug: string;
        code: string;
      };
    };
  }>;
  reviewedRevisions: Array<{
    id: string;
    version: number;
    title: string;
    publishedAt: string;
    track: {
      id: string;
      title: string;
      slug: string;
      department: {
        name: string;
        slug: string;
        code: string;
      };
    };
  }>;
  answers: Array<{
    id: string;
    body: string;
    createdAt: string;
    question: {
      id: string;
      title: string;
      track: {
        id: string;
        title: string;
        slug: string;
        department: {
          name: string;
          slug: string;
        };
      };
    };
  }>;
}

export interface ApiErrorResponse {
  statusCode: number;
  code: string;
  message: string;
  fieldErrors?: Record<string, string[]>;
  timestamp?: string;
}
