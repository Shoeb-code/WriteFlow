import api from './api';

export const pricingService = {
  async getPublicPricing({ previewDraft = false } = {}) {
    const { data } = await api.get('/pricing', {
      params: previewDraft ? { preview: 'draft' } : undefined,
      headers: { 'Cache-Control': 'no-cache' },
    });
    return data.data;
  },

  async getPublicPlans() {
    const { data } = await api.get('/pricing/plans', {
      headers: { 'Cache-Control': 'no-cache' },
    });
    return data.data;
  },

  async getAdminPricing() {
    const { data } = await api.get('/admin/pricing', {
      headers: { 'Cache-Control': 'no-cache' },
    });
    return data.data;
  },

  async createPlan(payload) {
    const { data } = await api.post('/admin/pricing/plans', payload);
    return data.data;
  },

  async updatePlan(planId, payload) {
    const { data } = await api.patch(`/admin/pricing/plans/${planId}`, payload);
    return data.data;
  },

  async deletePlan(planId) {
    const { data } = await api.delete(`/admin/pricing/plans/${planId}`);
    return data.data;
  },

  async updateContent(payload) {
    const { data } = await api.patch('/admin/pricing/content', payload);
    return data.data;
  },

  async saveDraft(payload) {
    const { data } = await api.post('/admin/pricing/draft', payload);
    return data.data;
  },

  async publishChanges() {
    const { data } = await api.post('/admin/pricing/publish');
    return data.data;
  },
};
