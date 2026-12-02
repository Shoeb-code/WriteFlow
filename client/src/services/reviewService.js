import api from './api';

export const reviewService = {
  // Public APIs
  async submitReview(payload) {
    const { data } = await api.post('/reviews', payload);
    return data;
  },

  async getReviews(params = {}) {
    const { data } = await api.get('/reviews', { params });
    return data.data;
  },

  async getReviewSummary() {
    const { data } = await api.get('/reviews/summary');
    return data.data;
  },

  // Admin APIs
  async getAdminReviews(params = {}) {
    const { data } = await api.get('/admin/reviews', { params });
    return data.data;
  },

  async approveReview(reviewId) {
    const { data } = await api.patch(`/admin/reviews/${reviewId}/approve`);
    return data.data;
  },

  async rejectReview(reviewId) {
    const { data } = await api.patch(`/admin/reviews/${reviewId}/reject`);
    return data.data;
  },

  async deleteReview(reviewId) {
    const { data } = await api.delete(`/admin/reviews/${reviewId}`);
    return data.data;
  },
};
