const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (!res.ok) {
    const body = await res.text();
    throw new ApiError(res.status, body || res.statusText);
  }

  return res.json() as Promise<T>;
}

export const archflowApi = {
  health: () => request<{ status: string; service: string; database: string; timestamp: string }>("/health"),

  auth: {
    login: (email: string, password: string) =>
      request<{ token: string; user: unknown }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    me: (token: string) => request<unknown>("/auth/me", {}, token),
  },

  projects: {
    list: (token: string) => request<unknown[]>("/projects", {}, token),
    get: (token: string, id: string) => request<unknown>(`/projects/${id}`, {}, token),
    createRequest: (token: string, payload: unknown) =>
      request<unknown>("/projects/requests", { method: "POST", body: JSON.stringify(payload) }, token),
    acceptRequest: (token: string, requestId: string) =>
      request<unknown>(`/projects/requests/${requestId}/accept`, { method: "POST" }, token),
  },

  drawings: {
    listByProject: (token: string, projectId: string) =>
      request<unknown[]>(`/drawings/project/${projectId}`, {}, token),
    versions: (token: string, drawingId: string) =>
      request<unknown[]>(`/drawings/${drawingId}/versions`, {}, token),
  },

  reviews: {
    listSubmissions: (token: string, projectId?: string) =>
      request<unknown[]>(projectId ? `/reviews/submissions?projectId=${projectId}` : "/reviews/submissions", {}, token),
    addComment: (token: string, submissionId: string, payload: unknown) =>
      request<unknown>(`/reviews/submissions/${submissionId}/comments`, { method: "POST", body: JSON.stringify(payload) }, token),
    issueDecision: (token: string, submissionId: string, payload: unknown) =>
      request<unknown>(`/reviews/submissions/${submissionId}/decision`, { method: "POST", body: JSON.stringify(payload) }, token),
  },

  notifications: {
    list: (token: string) => request<unknown[]>("/notifications", {}, token),
    markRead: (token: string, id: string) =>
      request<unknown>(`/notifications/${id}/read`, { method: "PATCH" }, token),
  },

  reports: {
    summary: (token: string) => request<unknown>("/reports/summary", {}, token),
  },
};
