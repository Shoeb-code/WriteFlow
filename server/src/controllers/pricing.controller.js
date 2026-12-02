import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import {
  createDraftPlan,
  deleteDraftPlan,
  getAdminPricingOverview,
  getPublicPricing,
  publishPricingChanges,
  savePricingDraft,
  updateDraftContent,
  updateDraftPlan,
} from '../services/pricing.service.js';

function assertNoDraftLeak(req) {
  const wantsDraft = req.query?.preview === 'draft';
  if (wantsDraft && req.user?.role !== 'admin') {
    throw new ApiError(403, 'Admin access is required to preview draft pricing.');
  }
  return wantsDraft;
}

export const fetchPublicPricing = asyncHandler(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const previewDraft = assertNoDraftLeak(req);
  const data = await getPublicPricing({ previewDraft });
  return res.status(200).json(new ApiResponse(200, data, 'Pricing retrieved successfully'));
});

export const fetchPublicPlans = asyncHandler(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const previewDraft = assertNoDraftLeak(req);
  const data = await getPublicPricing({ previewDraft });
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { plans: data.plans, isDraftPreview: data.isDraftPreview },
        'Pricing plans retrieved successfully'
      )
    );
});

export const fetchPublicContent = asyncHandler(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const previewDraft = assertNoDraftLeak(req);
  const data = await getPublicPricing({ previewDraft });
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { content: data.content, isDraftPreview: data.isDraftPreview },
        'Pricing content retrieved successfully'
      )
    );
});

export const fetchAdminPricing = asyncHandler(async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const overview = await getAdminPricingOverview();
  return res
    .status(200)
    .json(new ApiResponse(200, overview, 'Admin pricing CMS retrieved successfully'));
});

export const postAdminPricingPlan = asyncHandler(async (req, res) => {
  const created = await createDraftPlan(req.body, req.user);
  const overview = await getAdminPricingOverview();
  return res
    .status(201)
    .json(
      new ApiResponse(201, { plan: created, overview }, `Plan "${created.name}" added to draft`)
    );
});

export const patchAdminPricingPlan = asyncHandler(async (req, res) => {
  const updated = await updateDraftPlan(req.params.planId, req.body, req.user);
  const overview = await getAdminPricingOverview();
  return res
    .status(200)
    .json(
      new ApiResponse(200, { plan: updated, overview }, `Plan "${updated.name}" updated in draft`)
    );
});

export const removeAdminPricingPlan = asyncHandler(async (req, res) => {
  const result = await deleteDraftPlan(req.params.planId, req.user);
  const overview = await getAdminPricingOverview();
  return res
    .status(200)
    .json(
      new ApiResponse(200, { ...result, overview }, `Plan "${result.deletedName}" deleted from draft`)
    );
});

export const patchAdminPricingContent = asyncHandler(async (req, res) => {
  const draftContent = await updateDraftContent(req.body, req.user);
  const overview = await getAdminPricingOverview();
  return res
    .status(200)
    .json(new ApiResponse(200, { content: draftContent, overview }, 'Draft pricing content saved'));
});

export const postAdminPricingDraft = asyncHandler(async (req, res) => {
  const overview = await savePricingDraft(req.body, req.user);
  return res
    .status(200)
    .json(new ApiResponse(200, overview, 'Pricing draft saved successfully'));
});

export const postAdminPricingPublish = asyncHandler(async (req, res) => {
  const overview = await publishPricingChanges(req.user);
  return res
    .status(200)
    .json(new ApiResponse(200, overview, 'Pricing changes published live'));
});
