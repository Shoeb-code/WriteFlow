import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import {
  getCookieOptions,
  getUserProfile,
  loginUser,
  registerClient,
} from '../services/auth.service.js';

export const register = asyncHandler(async (req, res) => {
  const { user, token } = await registerClient(req.body);
  res.cookie('token', token, getCookieOptions());
  res.status(201).json(new ApiResponse(201, { user }, 'Account registered successfully'));
});

export const login = asyncHandler(async (req, res) => {
  const { user, token } = await loginUser(req.body);
  res.cookie('token', token, getCookieOptions());
  res.status(200).json(new ApiResponse(200, { user }, 'Logged in successfully'));
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
  });
  res.status(200).json(new ApiResponse(200, null, 'Logged out successfully'));
});

export const getMe = asyncHandler(async (req, res) => {
  const profile = await getUserProfile(req.user._id);
  res.status(200).json(new ApiResponse(200, profile, 'Profile fetched successfully'));
});
