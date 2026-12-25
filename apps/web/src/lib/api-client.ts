/**
 * UrjaSutra Unified API Client
 * Connects the customer frontend directly to the FastAPI backend.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

function getAuthHeader(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const token = localStorage.getItem('urjasutra_token');
    if (token) return { Authorization: `Bearer ${token}` };
  } catch {
    // ignore
  }
  return {};
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  const response = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    let errorDetail = `api_${response.status}`;
    try {
      const body = await response.json();
      if (body && body.detail) errorDetail = body.detail;
    } catch {
      // ignore
    }
    throw new Error(errorDetail);
  }

  return (await response.json()) as T;
}

export const api = {
  // Auth
  signup: (body: any) => request<any>('/api/v1/auth/signup', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: any) => request<any>('/api/v1/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request<any>('/api/v1/auth/me'),

  // Sites
  getSites: () => request<{ sites: any[] }>('/api/v1/sites'),
  createSite: (body: any) => request<any>('/api/v1/sites', { method: 'POST', body: JSON.stringify(body) }),
  getSite: (siteId: string) => request<any>(`/api/v1/sites/${siteId}`),

  // Dashboard
  getDashboard: (siteId: string = 'default') => request<any>(`/api/v1/dashboard/${siteId}`),
  getUrjaTwin: (siteId: string = 'default') => request<any>(`/api/v1/dashboard/twin/${siteId}`),

  // Bills
  getBills: (siteId?: string) => request<{ bills: any[] }>(siteId ? `/api/v1/bills?site_id=${siteId}` : '/api/v1/bills'),
  getBillDetail: (billId: string) => request<any>(`/api/v1/bills/${billId}`),
  uploadBill: async (file: File, siteId?: string) => {
    const formData = new FormData();
    formData.append('file', file);
    if (siteId) formData.append('site_id', siteId);

    const response = await fetch(`${API_BASE_URL}/api/v1/bills/upload`, {
      method: 'POST',
      headers: {
        ...getAuthHeader(),
      },
      body: formData,
    });
    if (!response.ok) throw new Error(`Upload failed: ${response.status}`);
    return await response.json();
  },
  verifyAndSaveBill: (body: any) => request<any>('/api/v1/bills/verify-and-save', { method: 'POST', body: JSON.stringify(body) }),

  // Historical Analytics
  getAnalytics: (siteId: string = 'default', months: number = 12) =>
    request<any>(`/api/v1/analytics/${siteId}?months=${months}`),

  // Savings Center
  getSavings: (siteId: string = 'default') => request<any>(`/api/v1/savings/${siteId}`),
  addToActionPlan: (oppId: string) => request<any>(`/api/v1/savings/${oppId}/add-to-plan`, { method: 'POST' }),

  // What-If Simulator
  runSimulation: (body: any) => request<any>('/api/v1/simulate', { method: 'POST', body: JSON.stringify(body) }),

  // AI Energy Advisor
  chatAdvisor: (message: string, siteId?: string, locale: string = 'en') =>
    request<any>('/api/v1/advisor/chat', {
      method: 'POST',
      body: JSON.stringify({ message, site_id: siteId, locale }),
    }),

  // Action Plan & Track Results
  getActions: (siteId: string = 'default') => request<any>(`/api/v1/actions/${siteId}`),
  updateActionStatus: (actionId: string, status: string, before?: string, after?: string, observedSaving?: number) =>
    request<any>(`/api/v1/actions/${actionId}/status`, {
      method: 'PUT',
      body: JSON.stringify({
        status,
        before_metric: before,
        after_metric: after,
        observed_saving_inr: observedSaving,
      }),
    }),

  // Reports
  getReport: (siteId: string = 'default') => request<any>(`/api/v1/reports/${siteId}`),

  // Notifications
  getNotifications: (siteId?: string) => request<any>(siteId ? `/api/v1/notifications?site_id=${siteId}` : '/api/v1/notifications'),
  markNotificationRead: (id: string) => request<any>(`/api/v1/notifications/${id}/read`, { method: 'PUT' }),
  markAllNotificationsRead: () => request<any>('/api/v1/notifications/mark-all-read', { method: 'POST' }),
};
