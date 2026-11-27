import {
  DepartmentDetail,
  DepartmentSummary,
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
  return ''; // Browser uses relative path through proxy
}

export async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const baseUrl = getBaseUrl();
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const prefix = baseUrl ? '/api/v1' : '/api/v1';
  const url = `${baseUrl}${prefix}${normalizedEndpoint}`;

  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body && typeof options.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include', // Send and receive cookies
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
  getRevisions: (departmentId?: string) =>
    fetchApi<any[]>(`/staff/revisions${departmentId ? `?departmentId=${departmentId}` : ''}`),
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
};
