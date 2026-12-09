import api from './api';

export const requestService = {
  // Public & Client Request APIs
  async createRequest(formData) {
    const { data } = await api.post('/requests', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },

  async sendEmailOtp(email) {
    const { data } = await api.post('/requests/email-otp/send', { email });
    return data.data;
  },

  async verifyEmailOtp({ email, otp }) {
    const { data } = await api.post('/requests/email-otp/verify', { email, otp });
    return data.data;
  },

  async sendPhoneOtp(phone) {
    const { data } = await api.post('/requests/otp/send', { phone });
    return data.data;
  },

  async verifyPhoneOtp({ phone, otp }) {
    const { data } = await api.post('/requests/otp/verify', { phone, otp });
    return data.data;
  },

  async getReferenceStatus(referenceId, token) {
    const { data } = await api.get(`/requests/reference/${encodeURIComponent(referenceId)}`, {
      params: { token },
    });
    return data.data;
  },

  async getMyRequests(params = {}) {
    const { data } = await api.get('/requests/my-requests', { params });
    return data.data;
  },

  async getRequestDetails(requestId) {
    const { data } = await api.get(`/requests/${requestId}`);
    return data.data;
  },

  // Admin APIs
  async getAdminDashboard(params = {}) {
    const { data } = await api.get('/admin/dashboard', { params });
    return data.data;
  },

  async getAdminRequests(params = {}) {
    const { data } = await api.get('/admin/requests', { params });
    return data.data;
  },

  async getAdminRequestDetails(requestId) {
    const { data } = await api.get(`/admin/requests/${requestId}`);
    return data.data;
  },

  async updateRequestStatus(requestId, payload) {
    const { data } = await api.patch(`/admin/requests/${requestId}/status`, payload);
    return data.data;
  },

  async updateDeliveryDate(requestId, payload) {
    const { data } = await api.patch(`/admin/requests/${requestId}/deadline`, payload);
    return data.data;
  },

  async updatePricing(requestId, payload) {
    const { data } = await api.patch(`/admin/requests/${requestId}/pricing`, payload);
    return data.data;
  },

  async updateAdminNotes(requestId, payload) {
    const { data } = await api.patch(`/admin/requests/${requestId}/notes`, payload);
    return data.data;
  },

  async deleteAttachment(requestId, attachmentId) {
    const { data } = await api.delete(
      `/admin/requests/${requestId}/attachments/${attachmentId}`
    );
    return data.data;
  },

  async rejectRequest(requestId, payload) {
    const { data } = await api.post(`/admin/requests/${requestId}/reject`, payload);
    return data.data;
  },

  async getClients(params = {}) {
    const { data } = await api.get('/admin/clients', { params });
    return data.data;
  },

  // Messaging APIs (for legacy client-account requests)
  async getMessages(requestId) {
    const { data } = await api.get(`/requests/${requestId}/messages`);
    return data.data;
  },

  async sendMessage(requestId, payload) {
    const isFormData = payload instanceof FormData;
    const { data } = await api.post(
      `/requests/${requestId}/messages`,
      payload,
      isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
    );
    return data.data;
  },

  async markMessageRead(messageId) {
    const { data } = await api.patch(`/messages/${messageId}/read`);
    return data.data;
  },

  async markAllMessagesRead(requestId) {
    const { data } = await api.patch(`/requests/${requestId}/messages/read-all`);
    return data.data;
  },
};
