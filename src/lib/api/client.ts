import {
  DepartmentDetail,
  DepartmentSummary,
  MentorProfile,
  PlanProgressItem,
  QuestionItem,
  TrackWithGuide,
  UserProfile,
} from './types';

const IS_SERVER = typeof window === 'undefined';

function getBaseUrl(): string {
  if (IS_SERVER) {
    return process.env.API_ORIGIN || 'http://127.0.0.1:5000';
  }
  return '';
}

export async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const baseUrl = getBaseUrl();
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${baseUrl}/api/v1${normalizedEndpoint}`;

  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body && typeof options.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
    cache: options.cache || 'no-store',
  });

  if (!res.ok) {
    let errorData: any;
    try {
      errorData = await res.json();
    } catch {
      errorData = { message: `Request failed with status ${res.status}` };
    }
    const message = errorData?.message || `HTTP ${res.status} Error`;
    const error = new Error(Array.isArray(message) ? message.join(', ') : message);
    (error as any).status = res.status;
    (error as any).code = errorData?.code;
    (error as any).fieldErrors = errorData?.fieldErrors;
    throw error;
  }

  return res.json();
}

export const api = {
  // Public Catalog
  getDepartments: () => fetchApi<DepartmentSummary[]>('/departments'),
  getDepartment: (slug: string) => fetchApi<DepartmentDetail>(`/departments/${slug}`),
  getTrackGuide: (deptSlug: string, trackSlug: string) =>
    fetchApi<TrackWithGuide>(`/departments/${deptSlug}/tracks/${trackSlug}`),
  getMentorProfile: (id: string) => fetchApi<MentorProfile>(`/departments/mentors/${id}`),

  // Auth
  register: (data: { email: string; name: string; password: string }) =>
    fetchApi<{ user: UserProfile; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  login: (data: { email: string; password: string }) =>
    fetchApi<{ user: UserProfile; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  logout: () =>
    fetchApi<{ success: boolean }>('/auth/logout', {
      method: 'POST',
    }),
  getMe: () => fetchApi<UserProfile>('/auth/me'),

  // Community
  getQuestion: (id: string) => fetchApi<QuestionItem>(`/questions/${id}`),
  createQuestion: (data: { trackId: string; title: string; body: string; projectUrl?: string }) =>
    fetchApi<{ id: string; message: string }>('/questions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  answerQuestion: (id: string, body: string) =>
    fetchApi<{ id: string; body: string; createdAt: string }>(`/questions/${id}/answers`, {
      method: 'POST',
      body: JSON.stringify({ body }),
    }),
  getMyQuestions: () => fetchApi<any[]>('/questions/my/threads'),

  // Plan
  getPlan: () => fetchApi<PlanProgressItem[]>('/me/plan'),
  updatePlan: (trackId: string, completedStepIds: string[]) =>
    fetchApi<any>('/me/plan', {
      method: 'PUT',
      body: JSON.stringify({ trackId, completedStepIds }),
    }),
  mergePlan: (items: Array<{ trackId: string; completedStepIds: string[] }>) =>
    fetchApi<any>('/me/plan/merge', {
      method: 'POST',
      body: JSON.stringify({ items }),
    }),

  // Staff endpoints
  createDepartment: (data: { name: string; code: string; slug: string; description?: string }) =>
    fetchApi<any>('/departments', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getRevisions: (departmentId?: string) =>
    fetchApi<any[]>(`/staff/revisions${departmentId ? `?departmentId=${departmentId}` : ''}`),
  createRevision: (data: {
    trackId: string;
    title: string;
    summary: string;
    taskTitle: string;
    taskDescription: string;
    taskVerificationCriteria: string;
    portfolioOutcome: string;
    steps: Array<{
      stepKey: string;
      orderIndex: number;
      title: string;
      description: string;
      resourceTitle: string;
      resourceUrl: string;
    }>;
  }) =>
    fetchApi<any>('/staff/revisions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  submitRevision: (id: string) =>
    fetchApi<any>(`/staff/revisions/${id}/submit`, {
      method: 'POST',
    }),
  requestChanges: (id: string, reviewNotes: string) =>
    fetchApi<any>(`/staff/revisions/${id}/request-changes`, {
      method: 'POST',
      body: JSON.stringify({ reviewNotes }),
    }),
  publishRevision: (id: string, expectedVersion: number) =>
    fetchApi<any>(`/staff/revisions/${id}/publish`, {
      method: 'POST',
      body: JSON.stringify({ expectedVersion }),
    }),
  getQuestionsQueue: (departmentId?: string) =>
    fetchApi<any[]>(`/staff/questions${departmentId ? `?departmentId=${departmentId}` : ''}`),
  assignQuestion: (id: string, mentorId: string) =>
    fetchApi<any>(`/staff/questions/${id}/assign`, {
      method: 'PATCH',
      body: JSON.stringify({ mentorId }),
    }),
  flagSpam: (id: string, spamReason: string) =>
    fetchApi<any>(`/staff/questions/${id}/spam`, {
      method: 'PATCH',
      body: JSON.stringify({ spamReason }),
    }),
  getMemberships: (departmentId?: string) =>
    fetchApi<any[]>(`/staff/memberships${departmentId ? `?departmentId=${departmentId}` : ''}`),
  appointStaff: (data: { departmentId: string; email: string; role: string; expertise?: string }) =>
    fetchApi<any>('/staff/memberships', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  // V2: Notifications
  getNotifications: () => fetchApi<{ items: any[]; unreadCount: number }>('/notifications'),
  markNotificationRead: (id: string) =>
    fetchApi<any>(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () =>
    fetchApi<any>('/notifications/read-all', { method: 'POST' }),

  // V2: Mentor Applications
  applyForMentor: (data: {
    departmentId: string;
    expertise: string;
    workSampleUrl: string;
    motivation: string;
  }) =>
    fetchApi<any>('/mentor-applications', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getMyMentorApplications: () => fetchApi<any[]>('/mentor-applications/me'),
  getMentorApplicationsQueue: (departmentId?: string) =>
    fetchApi<any[]>(
      `/staff/mentor-applications${departmentId ? `?departmentId=${departmentId}` : ''}`,
    ),
  decideMentorApplication: (
    id: string,
    data: { decision: 'APPROVED' | 'REJECTED'; decisionNotes?: string },
  ) =>
    fetchApi<any>(`/staff/mentor-applications/${id}/decide`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // V2: Project Submissions & Feedback
  createSubmission: (data: {
    trackId: string;
    projectUrl: string;
    demoUrl?: string;
    notes: string;
  }) =>
    fetchApi<any>('/submissions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getMySubmissions: () => fetchApi<any[]>('/submissions/me'),
  getSubmission: (id: string) => fetchApi<any>(`/submissions/${id}`),
  resubmitProject: (
    id: string,
    data: { projectUrl: string; demoUrl?: string; notes: string },
  ) =>
    fetchApi<any>(`/submissions/${id}/resubmit`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getSubmissionsQueue: (departmentId?: string) =>
    fetchApi<any[]>(
      `/staff/submissions${departmentId ? `?departmentId=${departmentId}` : ''}`,
    ),
  addSubmissionFeedback: (
    id: string,
    data: { versionId: string; decision: 'CHANGES_REQUESTED' | 'APPROVED'; body: string },
  ) =>
    fetchApi<any>(`/staff/submissions/${id}/feedback`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // V2: Community Reports, Duplicate Links & Moderation History
  reportQuestion: (id: string, reason: string) =>
    fetchApi<any>(`/questions/${id}/report`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),
  markDuplicateQuestion: (id: string, duplicateOfId: string) =>
    fetchApi<any>(`/staff/questions/${id}/duplicate`, {
      method: 'PATCH',
      body: JSON.stringify({ duplicateOfId }),
    }),
  getReportsQueue: (departmentId?: string) =>
    fetchApi<any[]>(
      `/staff/reports${departmentId ? `?departmentId=${departmentId}` : ''}`,
    ),
  resolveReport: (
    id: string,
    data: { status: 'RESOLVED' | 'DISMISSED'; resolutionNotes?: string },
  ) =>
    fetchApi<any>(`/staff/reports/${id}/resolve`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  getModerationLogs: (departmentId?: string) =>
    fetchApi<any[]>(
      `/staff/moderation-logs${departmentId ? `?departmentId=${departmentId}` : ''}`,
    ),

  // V3: Cross-department published search
  searchPublished: (q: string, departmentSlug?: string) =>
    fetchApi<{ query: string; tracks: any[]; guides: any[]; questions: any[] }>(
      `/search?q=${encodeURIComponent(q)}${departmentSlug ? `&departmentSlug=${encodeURIComponent(departmentSlug)}` : ''}`,
    ),

  // V3: Multi-department onboarding, launch gate, metrics, stale guides & escalations
  getStaffDepartments: () => fetchApi<any[]>('/staff/departments'),
  createTrack: (data: {
    departmentId: string;
    title: string;
    slug: string;
    summary: string;
    dailyWork: string;
    entryRole: string;
    requiredTools: string;
    salaryRange?: string;
  }) =>
    fetchApi<any>('/staff/tracks', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  launchDepartment: (departmentId: string) =>
    fetchApi<any>(`/staff/departments/${departmentId}/launch`, {
      method: 'POST',
    }),
  getRevisionsFiltered: (params: {
    departmentId?: string;
    reviewedBefore?: string;
    staleDays?: number;
  }) => {
    const qs = new URLSearchParams();
    if (params.departmentId) qs.set('departmentId', params.departmentId);
    if (params.reviewedBefore) qs.set('reviewedBefore', params.reviewedBefore);
    if (params.staleDays !== undefined) qs.set('staleDays', String(params.staleDays));
    const qStr = qs.toString();
    return fetchApi<any[]>(`/staff/revisions${qStr ? `?${qStr}` : ''}`);
  },
  getDepartmentMetrics: (departmentId: string, windowDays = 30) =>
    fetchApi<any>(
      `/staff/metrics?departmentId=${encodeURIComponent(departmentId)}&windowDays=${windowDays}`,
    ),
  createEscalation: (data: {
    departmentId: string;
    targetType: string;
    targetId: string;
    title: string;
    reason: string;
  }) =>
    fetchApi<any>('/staff/escalations', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getEscalations: (departmentId?: string) =>
    fetchApi<any[]>(
      `/staff/escalations${departmentId ? `?departmentId=${encodeURIComponent(departmentId)}` : ''}`,
    ),
  handleEscalation: (
    id: string,
    data: { status: 'OPEN' | 'IN_REVIEW' | 'RESOLVED' | 'DISMISSED'; resolutionNotes?: string },
  ) =>
    fetchApi<any>(`/staff/escalations/${id}/handle`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  // V4: Public Student Portfolio & Verified Work Showcase
  getPublicShowcase: (departmentSlug?: string, trackSlug?: string) => {
    const qs = new URLSearchParams();
    if (departmentSlug) qs.set('departmentSlug', departmentSlug);
    if (trackSlug) qs.set('trackSlug', trackSlug);
    const qStr = qs.toString();
    return fetchApi<any[]>(`/portfolio/showcase${qStr ? `?${qStr}` : ''}`);
  },
  getPublicStudentPortfolio: (userId: string) =>
    fetchApi<any>(`/portfolio/students/${userId}`),
  getMyPortfolio: () => fetchApi<any>('/me/portfolio'),
  updateMyPortfolio: (data: {
    name?: string;
    bio?: string;
    instituteName?: string;
    semester?: string;
    githubUrl?: string;
    isPortfolioPublic?: boolean;
  }) =>
    fetchApi<any>('/me/portfolio', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  toggleSubmissionShowcase: (
    submissionId: string,
    data: { isPublicShowcase: boolean; title?: string },
  ) =>
    fetchApi<any>(`/submissions/${submissionId}/showcase`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  removeStaff: (membershipId: string) =>
    fetchApi<any>(`/staff/memberships/${membershipId}`, {
      method: 'DELETE',
    }),
};
