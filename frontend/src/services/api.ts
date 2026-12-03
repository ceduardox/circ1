import axios from 'axios';

let getAccessToken: () => string | null = () => null;
let updateAccessToken: (token: string | null) => void = () => {};
let refreshPromise: Promise<string> | null = null;

export function configureAuthTokenHandlers(
  getter: () => string | null,
  setter: (token: string | null) => void,
) {
  getAccessToken = getter;
  updateAccessToken = setter;
}

export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;
    const requestUrl = originalRequest?.url || '';
    const isAuthRequest = requestUrl.includes('/auth/login')
      || requestUrl.includes('/auth/register')
      || requestUrl.includes('/auth/refresh');

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry && !isAuthRequest) {
      originalRequest._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = api.post('/auth/refresh')
            .then(({ data }) => {
              updateAccessToken(data.accessToken);
              return data.accessToken as string;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }

        const accessToken = await refreshPromise;
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch {
        updateAccessToken(null);
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  updateProfile: (data: any) => api.put('/auth/me', data),
  updatePushPreferences: (data: any) => api.put('/auth/push-preferences', data),
  registerStatus: () => api.get('/auth/register-status'),
  updateReferralPlans: (plans: string[]) => api.put('/auth/referral-plans', { plans }),
  uploadAvatar: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/auth/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export const programApi = {
  currentDay: () => api.get('/program/current-day'),
  getDay: (dayNumber: number) => api.get(`/program/day/${dayNumber}`),
  getDays: () => api.get('/program/days'),
  achievements: () => api.get('/program/achievements'),
  completeContent: (dayNumber: number, contentId: string, answers?: any) =>
    api.post(`/program/day/${dayNumber}/content/${contentId}/complete`, { answers }),
  saveReflection: (data: any) => api.post('/program/reflection', data),
  progress: () => api.get('/program/progress'),
  previousDay: () => api.post('/program/previous-day'),
  search: (q: string) => api.get('/program/search', { params: { q } }),
  useFreeze: () => api.post('/program/use-freeze'),
};

export const membershipApi = {
  status: () => api.get('/membership/status'),
  requestPayment: (data?: any) => api.post('/membership/membership/payment/request', data),
  requestMonthlyPayment: (data?: any) => api.post('/membership/monthly/payment/request', data),
  paymentStatus: (id: string) => api.get(`/membership/payments/${id}/status`),
  pendingPayment: () => api.get('/membership/payments/pending'),
  earnings: () => api.get('/membership/earnings'),
  network: () => api.get('/membership/network'),
  withdrawals: () => api.get('/membership/withdrawals'),
  requestWithdrawal: (data: any) => api.post('/membership/withdrawals', data),
  payoutAccounts: () => api.get('/membership/payout-accounts'),
  savePayoutAccount: (data: any) => api.post('/membership/payout-accounts', data),
  deletePayoutAccount: (id: string) => api.delete(`/membership/payout-accounts/${id}`),
  notifications: () => api.get('/membership/notifications'),
  markNotificationsRead: () => api.post('/membership/notifications/read'),
  markNotificationRead: (id: string) => api.post(`/membership/notifications/${id}/read`),
  deleteNotification: (id: string) => api.delete(`/membership/notifications/${id}`),
  clearNotifications: () => api.delete('/membership/notifications'),
  testNotification: () => api.post('/membership/notifications/test'),
  dailySummary: () => api.get('/membership/daily-earnings/summary'),
  dailyHistory: (page?: number) => api.get('/membership/daily-earnings/history', { params: { page } }),
};

export const vipProApi = {
  modules: () => api.get('/vip-pro/modules'),
  toggleModule: (id: string, item?: string) => api.post(`/vip-pro/modules/${id}/toggle`, { item }),
};

export const teamApi = {
  contacts: () => api.get('/team/contacts'),
  createContact: (data: any) => api.post('/team/contacts', data),
  updateContact: (id: string, data: any) => api.put(`/team/contacts/${id}`, data),
  deleteContact: (id: string) => api.delete(`/team/contacts/${id}`),
  social: () => api.get('/team/social'),
  saveSocial: (data: any) => api.post('/team/social', data),
  deleteSocial: (date: string) => api.delete(`/team/social/${date}`),
};

export const chatApi = {
  messages: (params?: any) => api.get('/chat/messages', { params }),
  send: (data: any) => api.post('/chat/messages', data),
  uploadImage: (file: File) => {
    const form = new FormData();
    form.append('image', file);
    return api.post('/chat/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  users: () => api.get('/chat/users'),
  deleteMessage: (id: string) => api.delete(`/chat/messages/${id}`),
  restoreMessage: (id: string) => api.post(`/chat/messages/${id}/restore`),
  setBlocked: (id: string, blocked: boolean) => api.put(`/chat/users/${id}/block`, { blocked }),
  audit: () => api.get('/chat/audit'),
};

export const adminBusinessApi = {
  settings: () => api.get('/admin/business/settings'),
  updateSettings: (data: any) => api.put('/admin/business/settings', data),
  payments: () => api.get('/admin/business/payments'),
  retained: () => api.get('/admin/business/retained'),
  approvePayment: (id: string) => api.post(`/admin/business/payments/${id}/approve`),
  rejectPayment: (id: string) => api.post(`/admin/business/payments/${id}/reject`),
  deactivatePayment: (id: string) => api.post(`/admin/business/payments/${id}/deactivate`),
  verifyPayment: (id: string) => api.post(`/admin/business/payments/${id}/verify`),
  network: () => api.get('/admin/business/network'),
  members: () => api.get('/admin/business/members'),
  setMemberMembership: (id: string, action: 'exempt' | 'activate30' | 'deactivate') =>
    api.post(`/admin/business/members/${id}/membership`, { action }),
  setMemberDays: (id: string, days: number) =>
    api.post(`/admin/business/members/${id}/membership`, { action: 'setDays', days }),
  addMemberDays: (id: string, days: number) =>
    api.post(`/admin/business/members/${id}/membership`, { action: 'addDays', days }),
  assignPlan: (id: string, planId: string) =>
    api.post(`/admin/business/members/${id}/assign-plan`, { planId }),
  withdrawals: () => api.get('/admin/business/withdrawals'),
  approveWithdrawal: (id: string, data?: any) => api.post(`/admin/business/withdrawals/${id}/approve`, data),
  rejectWithdrawal: (id: string) => api.post(`/admin/business/withdrawals/${id}/reject`),
  balanceLog: (userId: string) => api.get(`/admin/business/balance-log/${userId}`),
  runDailyEarnings: (date?: string) => api.post('/admin/business/daily-earnings/run', { date }),
  dailyEarnings: (page?: number) => api.get('/admin/business/daily-earnings', { params: { page } }),
};

export const adminApi = {
  stats: () => api.get('/admin/stats'),
  users: (params?: any) => api.get('/admin/users', { params }),
  createUser: (data: any) => api.post('/admin/users', data),
  updateUser: (id: string, data: any) => api.put(`/admin/users/${id}`, data),
  impersonate: (id: string) => api.post(`/admin/impersonate/${id}`),
  getDays: () => api.get('/admin/program/days'),
  createDay: (data: any) => api.post('/admin/program/days', data),
  updateDay: (id: string, data: any) => api.put(`/admin/program/days/${id}`, data),
  deleteDay: (id: string) => api.delete(`/admin/program/days/${id}`),
  createContent: (data: any) => api.post('/admin/program/contents', data),
  updateContent: (id: string, data: any) => api.put(`/admin/program/contents/${id}`, data),
  deleteContent: (id: string) => api.delete(`/admin/program/contents/${id}`),
  reorderContents: (dayId: string, contentIds: string[]) =>
    api.put(`/admin/program/days/${dayId}/reorder`, { contentIds }),
  analytics: () => api.get('/admin/analytics/overview'),
  stuckUsers: (days?: number) => api.get('/admin/business/stuck-users', { params: { days } }),
  funnel: () => api.get('/admin/business/funnel'),
  transcribe: (url: string) => api.post('/admin/transcribe', { url }),
  transcriptionStatus: (id: string) => api.get(`/admin/transcribe/${id}`),
  transcriptions: () => api.get('/admin/transcribe'),
};

export const tiktokApi = {
  my: () => api.get('/tiktok/my'),
  activate: () => api.post('/tiktok/activate'),
  extraPaymentRequest: () => api.post('/tiktok/extra-payment/request'),
  extraPaymentPending: () => api.get('/tiktok/extra-payment/pending'),
  extraPaymentStatus: (id: string) => api.get(`/tiktok/extra-payment/${id}/status`),
  updateProductPlan: (productIds: string[]) => api.put('/tiktok/product-plan', { productIds }),
  material: () => api.get('/tiktok/material'),
  customVideo: () => api.get('/tiktok/custom-video'),
  uploadCustomVideoPhoto: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/tiktok/custom-video/upload-photo', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  createCustomVideo: (data: any) => api.post('/tiktok/custom-video', data),
  updateCustomVideo: (id: string, data: any) => api.put(`/tiktok/custom-video/${id}`, data),
  cancelCustomVideo: (id: string) => api.delete(`/tiktok/custom-video/${id}`),
};

export const adminTiktokApi = {
  searchUsers: (search: string, page?: number) => api.get('/admin/tiktok/users', { params: { search, page } }),
  campaign: (userId: string) => api.get(`/admin/tiktok/campaigns/${userId}`),
  activateCampaign: (userId: string) => api.post(`/admin/tiktok/campaigns/${userId}/activate`),
  updatePack: (userId: string, data: any) => api.put(`/admin/tiktok/campaigns/${userId}/pack`, data),
  updateProductPlan: (userId: string, productIds: string[]) => api.put(`/admin/tiktok/campaigns/${userId}/product-plan`, { productIds }),
  addCreator: (userId: string, data: any) => api.post(`/admin/tiktok/campaigns/${userId}/creators`, data),
  updateCreator: (id: string, data: any) => api.put(`/admin/tiktok/creators/${id}`, data),
  deleteCreator: (id: string) => api.delete(`/admin/tiktok/creators/${id}`),
  creatorPool: (params?: any) => api.get('/admin/tiktok/creator-pool', { params }),
  assignFromPool: (userId: string, poolId: string) => api.post(`/admin/tiktok/campaigns/${userId}/creators/from-pool`, { poolId }),
  recalculateSales: (userId: string) => api.post(`/admin/tiktok/campaigns/${userId}/recalculate-sales`),
  products: () => api.get('/admin/tiktok/products'),
  createProduct: (data: any) => api.post('/admin/tiktok/products', data),
  updateProduct: (id: string, data: any) => api.put(`/admin/tiktok/products/${id}`, data),
  deleteProduct: (id: string) => api.delete(`/admin/tiktok/products/${id}`),
  uploadProductImage: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/admin/tiktok/products/upload-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  mediaCategories: () => api.get('/admin/tiktok/media-categories'),
  createMediaCategory: (data: any) => api.post('/admin/tiktok/media-categories', data),
  updateMediaCategory: (id: string, data: any) => api.put(`/admin/tiktok/media-categories/${id}`, data),
  deleteMediaCategory: (id: string) => api.delete(`/admin/tiktok/media-categories/${id}`),
  uploadProductMedia: (productId: string, file: File, onProgress?: (pct: number) => void) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/admin/tiktok/products/${productId}/media`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress && e.total) onProgress(Math.min(100, Math.round((e.loaded / e.total) * 100)));
      },
    });
  },
  updateMedia: (id: string, data: any) => api.put(`/admin/tiktok/media/${id}`, data),
  deleteMedia: (id: string) => api.delete(`/admin/tiktok/media/${id}`),
  customVideos: () => api.get('/admin/tiktok/custom-videos'),
  receiveCustomVideo: (id: string) => api.post(`/admin/tiktok/custom-videos/${id}/receive`),
  uploadCustomVideoItem: (itemId: string, file: File, onProgress?: (pct: number) => void) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/admin/tiktok/custom-videos/items/${itemId}/video`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress && e.total) onProgress(Math.min(100, Math.round((e.loaded / e.total) * 100)));
      },
    });
  },
  deliverCustomVideo: (id: string) => api.post(`/admin/tiktok/custom-videos/${id}/deliver`),
  registerSale: (data: any) => api.post('/admin/tiktok/sales', data),
  deleteSale: (id: string) => api.delete(`/admin/tiktok/sales/${id}`),
  pendingCommissions: () => api.get('/admin/tiktok/commissions/pending'),
  approveCommission: (id: string) => api.post(`/admin/tiktok/commissions/${id}/approve`),
  rejectCommission: (id: string) => api.post(`/admin/tiktok/commissions/${id}/reject`),
  allCommissions: () => api.get('/admin/tiktok/commissions'),
};

export const contractsApi = {
  my: () => api.get('/contracts'),
  sign: (id: string, data: { signedName: string; signatureImage: string }) => api.post(`/contracts/${id}/sign`, data),
  publicGet: (token: string) => api.get(`/contracts/public/${token}`),
  publicSign: (token: string, signatureImage: string) => api.post(`/contracts/public/${token}/sign`, { signatureImage }),
};

export const adminContractsApi = {
  list: () => api.get('/admin/contracts'),
  create: (data: { title: string; body: string }) => api.post('/admin/contracts', data),
  update: (id: string, data: { title?: string; body?: string }) => api.put(`/admin/contracts/${id}`, data),
  remove: (id: string) => api.delete(`/admin/contracts/${id}`),
  assign: (id: string, userIds: string[]) => api.post(`/admin/contracts/${id}/assign`, { userIds }),
  repSign: (id: string, data: { name: string; signatureImage: string }) => api.post(`/admin/contracts/${id}/rep-sign`, data),
  createRepInvite: (id: string, name: string) => api.post(`/admin/contracts/${id}/rep-invite`, { name }),
  revokeRepInvite: (id: string, inviteId: string) => api.delete(`/admin/contracts/${id}/rep-invite/${inviteId}`),
};
