import { apiClient } from '../services/apiClient';
import type {
  ApiResponse,
  User,
  WasteCategory,
  WasteListing,
  Factory,
  PickupRequest,
  ProcessingStatus,
  FactoryReview,
  RewardTransaction,
  NotificationItem,
  ChatMessage,
  AuthResponseData,
} from '../types';

// ==========================================
// 1. Authentication APIs
// ==========================================
export const authApi = {
  login: async (payload: { email: string; password: string }): Promise<ApiResponse<AuthResponseData>> => {
    const res = await apiClient.post('/auth/login', payload);
    return res.data;
  },

  register: async (payload: { name: string; email: string; password: string; role?: string; phone?: string }): Promise<ApiResponse<{ user_id: number; email: string }>> => {
    const res = await apiClient.post('/auth/register', payload);
    return res.data;
  },

  forgotPassword: async (payload: { email: string }): Promise<ApiResponse<any>> => {
    const res = await apiClient.post('/auth/forgot-password', payload);
    return res.data;
  },

  resetPassword: async (payload: { email: string; otp: string; new_password: string }): Promise<ApiResponse<any>> => {
    const res = await apiClient.post('/auth/reset-password', payload);
    return res.data;
  },

  verifyOtp: async (payload: { email: string; otp: string }): Promise<ApiResponse<AuthResponseData>> => {
    try {
      const res = await apiClient.post('/auth/verify-otp', payload);
      return res.data;
    } catch (err: any) {
      if (err?.response?.status === 404) {
        const res = await apiClient.post('/auth/verify-email', payload);
        return res.data;
      }
      throw err;
    }
  },

  verifyResetOtp: async (payload: { email: string; otp: string }): Promise<ApiResponse<null>> => {
    const res = await apiClient.post('/auth/verify-reset-otp', payload);
    return res.data;
  },

  verifyEmail: async (payload: { email: string; otp: string }): Promise<ApiResponse<AuthResponseData>> => {
    const res = await apiClient.post('/auth/verify-email', payload);
    return res.data;
  },

  resendOtp: async (payload: { email: string; purpose?: string }): Promise<ApiResponse<null>> => {
    try {
      const res = await apiClient.post('/auth/resend-otp', payload);
      return res.data;
    } catch (err: any) {
      if (err?.response?.status === 404) {
        const res = await apiClient.post('/auth/resend-verification', payload);
        return res.data;
      }
      throw err;
    }
  },

  resendVerification: async (payload: { email: string }): Promise<ApiResponse<null>> => {
    const res = await apiClient.post('/auth/resend-verification', payload);
    return res.data;
  },

  logout: async (): Promise<ApiResponse<null>> => {
    const res = await apiClient.post('/auth/logout');
    return res.data;
  },
};

// ==========================================
// 2. User Management APIs
// ==========================================
export const userApi = {
  getMe: async (): Promise<ApiResponse<User>> => {
    const res = await apiClient.get('/users/me');
    return res.data;
  },

  updateMe: async (payload: { name?: string; phone?: string; address?: string; fcm_token?: string }): Promise<ApiResponse<User>> => {
    const res = await apiClient.put('/users/me', payload);
    return res.data;
  },

  uploadAvatar: async (formData: FormData): Promise<ApiResponse<{ avatar_url: string }>> => {
    const res = await apiClient.patch('/users/me/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
};

// ==========================================
// 3. Waste Listings APIs
// ==========================================
export const wasteApi = {
  getListings: async (params?: any): Promise<ApiResponse<WasteListing[]>> => {
    const res = await apiClient.get('/waste', { params });
    return res.data;
  },

  getAvailable: async (params?: any): Promise<ApiResponse<WasteListing[]>> => {
    try {
      const res = await apiClient.get('/waste/available', { params });
      return res.data;
    } catch {
      const res = await apiClient.get('/waste', { params: { ...params, status: 'AVAILABLE' } });
      return res.data;
    }
  },

  getMyListings: async (params?: any): Promise<ApiResponse<WasteListing[]>> => {
    const res = await apiClient.get('/waste/my-listings', { params });
    return res.data;
  },

  getListingById: async (id: number): Promise<ApiResponse<WasteListing>> => {
    const res = await apiClient.get(`/waste/${id}`);
    return res.data;
  },

  createListing: async (payload: any): Promise<ApiResponse<WasteListing>> => {
    const res = await apiClient.post('/waste', payload);
    return res.data;
  },

  updateListing: async (id: number, payload: any): Promise<ApiResponse<WasteListing>> => {
    const res = await apiClient.put(`/waste/${id}`, payload);
    return res.data;
  },

  cancelListing: async (id: number): Promise<ApiResponse<null>> => {
    const res = await apiClient.post(`/waste/${id}/cancel`);
    return res.data;
  },

  uploadImages: async (id: number, files: File[]): Promise<ApiResponse<string[]>> => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    const res = await apiClient.post(`/waste/${id}/images`, formData, {
      headers: { 'Content-Type': undefined },
    });
    return res.data;
  },
};

// ==========================================
// 4. Waste Categories APIs
// ==========================================
export const categoryApi = {
  getCategories: async (): Promise<ApiResponse<WasteCategory[]>> => {
    const res = await apiClient.get('/categories');
    return res.data;
  },

  getCategoryById: async (id: number): Promise<ApiResponse<WasteCategory>> => {
    const res = await apiClient.get(`/categories/${id}`);
    return res.data;
  },
};

// ==========================================
// 5. Factory Discovery & Operations APIs
// ==========================================
export const factoryApi = {
  getFactories: async (params?: any): Promise<ApiResponse<Factory[]>> => {
    const res = await apiClient.get('/factories', { params });
    return res.data;
  },

  getFactoryById: async (id: number): Promise<ApiResponse<Factory>> => {
    const res = await apiClient.get(`/factories/${id}`);
    return res.data;
  },

  updateStatus: async (id: number, is_operational: boolean): Promise<ApiResponse<Factory>> => {
    const res = await apiClient.patch(`/factories/${id}/status`, { is_operational });
    return res.data;
  },

  updateCategories: async (id: number, categories: string[]): Promise<ApiResponse<Factory>> => {
    const res = await apiClient.put(`/factories/${id}/categories`, { categories });
    return res.data;
  },

  submitReview: async (
    factoryId: number,
    payload: { pickup_request_id?: number; rating: number; comment?: string }
  ): Promise<ApiResponse<FactoryReview>> => {
    const res = await apiClient.post(`/factories/${factoryId}/reviews`, payload);
    return res.data;
  },

  getFactoryReviews: async (id: number, params?: any): Promise<ApiResponse<FactoryReview[]>> => {
    const res = await apiClient.get(`/factories/${id}/reviews`, { params });
    return res.data;
  },

  getCertifications: async (id: number): Promise<ApiResponse<any[]>> => {
    const res = await apiClient.get(`/factories/${id}/certifications`);
    return res.data;
  },

  getFactoryAnalytics: async (id?: number | string): Promise<ApiResponse<any>> => {
    const targetUrl = id ? `/factories/${id}/analytics` : '/factories/me/analytics';
    const res = await apiClient.get(targetUrl);
    return res.data;
  },

  getMyFactory: async (): Promise<ApiResponse<Factory>> => {
    const res = await apiClient.get('/factories/me');
    return res.data;
  },

  updateMyFactory: async (payload: Record<string, any>): Promise<ApiResponse<Factory>> => {
    const res = await apiClient.put('/factories/me', payload);
    return res.data;
  },

  getMyDrivers: async (): Promise<ApiResponse<any[]>> => {
    const res = await apiClient.get('/factories/me/drivers');
    return res.data;
  },

  addDriver: async (payload: { name: string; phone: string; vehicle_number: string; vehicle_type?: string }): Promise<ApiResponse<any>> => {
    const res = await apiClient.post('/factories/me/drivers', payload);
    return res.data;
  },
};

// ==========================================
// 6. Pickup Requests & Dispatch APIs
// ==========================================
export const pickupApi = {
  getRequests: async (): Promise<ApiResponse<PickupRequest[]>> => {
    const res = await apiClient.get('/pickups');
    return res.data;
  },

  getPickups: async (params?: any): Promise<ApiResponse<PickupRequest[]>> => {
    const res = await apiClient.get('/pickups', { params });
    return res.data;
  },

  getPickupsPaginated: async (params?: any): Promise<ApiResponse<PickupRequest[]>> => {
    const res = await apiClient.get('/pickups', { params });
    return res.data;
  },

  getListingPickups: async (listingId: number | string): Promise<ApiResponse<PickupRequest[]>> => {
    const res = await apiClient.get('/pickups', { params: { listing: listingId } });
    return res.data;
  },

  getPickupById: async (id: number | string): Promise<ApiResponse<PickupRequest>> => {
    const res = await apiClient.get(`/pickups/${id}`);
    return res.data;
  },

  getTrackingData: async (id: number | string, customToken?: string): Promise<ApiResponse<any>> => {
    try {
      const config = customToken ? { headers: { Authorization: `Bearer ${customToken}` } } : {};
      const res = await apiClient.get(`/pickups/${id}/tracking`, config);
      return res.data;
    } catch {
      // Fallback to getPickupById if tracking endpoint is default
      const config = customToken ? { headers: { Authorization: `Bearer ${customToken}` } } : {};
      const res = await apiClient.get(`/pickups/${id}`, config);
      return res.data;
    }
  },

  createRequest: async (payload: any): Promise<ApiResponse<PickupRequest>> => {
    const res = await apiClient.post('/pickups', payload);
    return res.data;
  },

  createPickupRequest: async (payload: any): Promise<ApiResponse<PickupRequest>> => {
    const res = await apiClient.post('/pickups', payload);
    return res.data;
  },

  acceptPickup: async (id: number | string): Promise<ApiResponse<PickupRequest>> => {
    const res = await apiClient.post(`/pickups/${id}/accept`);
    return res.data;
  },

  acceptPickupWithDetails: async (id: number | string, payload?: any): Promise<ApiResponse<PickupRequest>> => {
    try {
      const res = await apiClient.put(`/pickups/${id}/accept`, payload);
      return res.data;
    } catch {
      const res = await apiClient.post(`/pickups/${id}/accept`, payload);
      return res.data;
    }
  },

  rejectPickup: async (id: number | string, reason?: string): Promise<ApiResponse<PickupRequest>> => {
    const res = await apiClient.post(`/pickups/${id}/reject`, { rejection_reason: reason || 'Listing owner declined offer.' });
    return res.data;
  },

  rejectPickupWithReason: async (id: number | string, reason?: string): Promise<ApiResponse<PickupRequest>> => {
    try {
      const res = await apiClient.put(`/pickups/${id}/reject`, { reason });
      return res.data;
    } catch {
      const res = await apiClient.post(`/pickups/${id}/reject`, { rejection_reason: reason });
      return res.data;
    }
  },

  updateStatus: async (id: number, status: string): Promise<ApiResponse<PickupRequest>> => {
    const res = await apiClient.patch(`/pickups/${id}/status`, { status });
    return res.data;
  },

  addProcessingStage: async (id: number, stage: string): Promise<ApiResponse<ProcessingStatus>> => {
    const res = await apiClient.post(`/pickups/${id}/processing`, { stage });
    return res.data;
  },

  getProcessingHistory: async (id: number | string): Promise<ApiResponse<any>> => {
    try {
      const res = await apiClient.get(`/processing/${id}`);
      return res.data;
    } catch {
      const res = await apiClient.get(`/pickups/${id}`);
      return res.data;
    }
  },

  addProcessingStageFull: async (payload: { pickup_request_id: number | string; stage: string; notes?: string; processed_weight?: number }): Promise<ApiResponse<any>> => {
    try {
      const res = await apiClient.post('/processing', payload);
      return res.data;
    } catch {
      const res = await apiClient.post(`/pickups/${payload.pickup_request_id}/processing`, payload);
      return res.data;
    }
  },

  markCollected: async (id: number | string): Promise<ApiResponse<PickupRequest>> => {
    try {
      const res = await apiClient.put(`/pickups/${id}/collect`);
      return res.data;
    } catch {
      const res = await apiClient.post(`/pickups/${id}/collect`);
      return res.data;
    }
  },

  completePickup: async (id: number | string, actual_weight_kg: number): Promise<ApiResponse<PickupRequest>> => {
    try {
      const res = await apiClient.put(`/pickups/${id}/complete`, { actual_weight_kg });
      return res.data;
    } catch {
      const res = await apiClient.post(`/pickups/${id}/complete`, { actual_weight_kg });
      return res.data;
    }
  },
};

// ==========================================
// 7. Rewards & Green Wallet APIs
// ==========================================
export const rewardApi = {
  getDashboard: async (): Promise<ApiResponse<any>> => {
    try {
      const res = await apiClient.get('/rewards/dashboard');
      return res.data;
    } catch {
      const walletRes = await apiClient.get('/rewards/wallet');
      const analyticsRes = await apiClient.get('/rewards/analytics');
      return {
        success: true,
        message: 'Loaded rewards dashboard',
        data: {
          wallet: walletRes.data.data || walletRes.data,
          analytics: analyticsRes.data.data || analyticsRes.data,
        },
      };
    }
  },

  getWallet: async (): Promise<ApiResponse<{ points: number; balance: number }>> => {
    const res = await apiClient.get('/rewards/wallet');
    return res.data;
  },

  getAnalytics: async (): Promise<ApiResponse<any>> => {
    const res = await apiClient.get('/rewards/analytics');
    return res.data;
  },

  getTransactions: async (params?: any): Promise<ApiResponse<RewardTransaction[]>> => {
    const res = await apiClient.get('/rewards/transactions', { params });
    return res.data;
  },

  getTransactionsPaginated: async (params?: any): Promise<ApiResponse<RewardTransaction[]>> => {
    const res = await apiClient.get('/rewards/transactions', { params });
    return res.data;
  },

  redeemPoints: async (
    arg1: number | { points: number; redemption_type?: string; method?: string; payout_account?: string },
    method?: string
  ): Promise<ApiResponse<RewardTransaction>> => {
    let points: number;
    let redemptionMethod: string;

    if (typeof arg1 === 'object') {
      points = arg1.points;
      redemptionMethod = arg1.redemption_type || arg1.method || 'bank_transfer';
    } else {
      points = arg1;
      redemptionMethod = method || 'bank_transfer';
    }

    const res = await apiClient.post('/rewards/redeem', { points, method: redemptionMethod });
    return res.data;
  },

  approveReward: async (payload: { pickup_request_id: number | string; approved?: boolean; remarks?: string; verified_weight?: number }): Promise<ApiResponse<any>> => {
    try {
      const res = await apiClient.post('/rewards/approve', payload);
      return res.data;
    } catch {
      const res = await apiClient.post(`/pickups/${payload.pickup_request_id}/rewards/approve`, payload);
      return res.data;
    }
  },
};

// ==========================================
// 8. Communication & Chat APIs
// ==========================================
export const chatApi = {
  getMessages: async (pickupId: number): Promise<ApiResponse<ChatMessage[]>> => {
    const res = await apiClient.get(`/chat/${pickupId}`);
    return res.data;
  },

  sendMessage: async (
    arg1: number | { message: string; pickup_request_id?: number },
    arg2?: string | { message: string }
  ): Promise<ApiResponse<ChatMessage>> => {
    let pickupId: number;
    let messageText: string;

    if (typeof arg1 === 'object') {
      pickupId = arg1.pickup_request_id || 1;
      messageText = arg1.message;
    } else {
      pickupId = arg1;
      if (typeof arg2 === 'object') {
        messageText = arg2.message;
      } else {
        messageText = arg2 || '';
      }
    }

    const res = await apiClient.post(`/chat/${pickupId}`, { message: messageText });
    return res.data;
  },

  markAsRead: async (messageId: number): Promise<ApiResponse<null>> => {
    const res = await apiClient.post(`/chat/read/${messageId}`);
    return res.data;
  },
};

// ==========================================
// 9. Notifications APIs
// ==========================================
export const notificationApi = {
  getNotifications: async (): Promise<ApiResponse<NotificationItem[]>> => {
    const res = await apiClient.get('/notifications');
    return res.data;
  },

  markAsRead: async (id: number): Promise<ApiResponse<null>> => {
    const res = await apiClient.post(`/notifications/${id}/read`);
    return res.data;
  },

  markAllAsRead: async (): Promise<ApiResponse<null>> => {
    const res = await apiClient.post('/notifications/read-all');
    return res.data;
  },

  deleteNotification: async (id: number): Promise<ApiResponse<null>> => {
    const res = await apiClient.delete(`/notifications/${id}`);
    return res.data;
  },

  registerDevice: async (fcm_token: string): Promise<ApiResponse<null>> => {
    const res = await apiClient.post('/notifications/device', { fcm_token });
    return res.data;
  },
};

// ==========================================
// 10. Admin Control Panel APIs
// ==========================================
export const adminApi = {
  getDashboard: async (): Promise<ApiResponse<any>> => {
    const res = await apiClient.get('/admin/dashboard');
    return res.data;
  },

  getUsers: async (): Promise<ApiResponse<User[]>> => {
    const res = await apiClient.get('/admin/users');
    return res.data;
  },

  suspendUser: async (id: number, reason: string): Promise<ApiResponse<null>> => {
    const res = await apiClient.post(`/admin/users/${id}/suspend`, { reason });
    return res.data;
  },

  updateUserStatus: async (id: number, is_active: boolean): Promise<ApiResponse<User>> => {
    const res = await apiClient.patch(`/admin/users/${id}/status`, { is_active });
    return res.data;
  },

  verifyFactory: async (id: number, is_verified: boolean): Promise<ApiResponse<Factory>> => {
    const res = await apiClient.post(`/admin/factories/${id}/verify`, { is_verified });
    return res.data;
  },

  broadcastNotification: async (payload: { title: string; body: string }): Promise<ApiResponse<null>> => {
    const res = await apiClient.post('/admin/broadcast', payload);
    return res.data;
  },

  getAuditLogs: async (params?: any): Promise<ApiResponse<any[]>> => {
    try {
      const res = await apiClient.get('/admin/audit-logs', { params });
      return res.data;
    } catch {
      const res = await apiClient.get('/admin/logs', { params });
      return res.data;
    }
  },
  broadcastAnnouncement: async (payload: { title: string; body: string }): Promise<ApiResponse<null>> => {
    const res = await apiClient.post('/admin/broadcast', payload);
    return res.data;
  },
};
