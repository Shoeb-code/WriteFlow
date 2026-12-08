import jwt from 'jsonwebtoken';
import User from '../models/User.model.js';
import Message from '../models/Message.model.js';
import ApiError from '../utils/ApiError.js';
import { USER_ROLES } from '../utils/constants.js';

export function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

export function getCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  };
}

export async function registerClient({ name, email, password, phone }) {
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email address already exists.');
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    phone,
    role: USER_ROLES.CLIENT,
  });

  const token = signToken(user);
  return { user: user.toJSON(), token };
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Contact support.');
  }

  if (user.role !== USER_ROLES.ADMIN) {
    throw new ApiError(
      403,
      'Portal login is restricted to administrators. Clients can submit work requests directly without an account.'
    );
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = signToken(user);
  return { user: user.toJSON(), token };
}

export async function getUserProfile(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  let unreadMessagesCount = 0;
  if (user.role === USER_ROLES.ADMIN) {
    const adminUsers = await User.find({ role: USER_ROLES.ADMIN }).select('_id');
    const adminIds = adminUsers.map((a) => a._id);
    unreadMessagesCount = await Message.countDocuments({
      receiver: { $in: adminIds },
      isRead: false,
    });
  } else {
    unreadMessagesCount = await Message.countDocuments({
      receiver: user._id,
      isRead: false,
    });
  }

  return {
    user: user.toJSON(),
    unreadMessagesCount,
  };
}

export async function ensureSeededAdmin() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD?.trim();
  const adminName = process.env.ADMIN_NAME?.trim() || 'Platform Administrator';

  if (!adminEmail || !adminPassword) {
    return null;
  }

  const existing = await User.findOne({ email: adminEmail }).select('+password');
  if (existing) {
    let changed = false;

    if (existing.role !== USER_ROLES.ADMIN) {
      existing.role = USER_ROLES.ADMIN;
      changed = true;
    }

    if (!existing.isActive) {
      existing.isActive = true;
      changed = true;
    }

    const passwordMatches = await existing.comparePassword(adminPassword);
    if (!passwordMatches) {
      existing.password = adminPassword; // hashed in pre-save hook via bcrypt
      changed = true;
    }

    if (changed) {
      await existing.save();
      console.log(`Updated existing account to admin: ${existing.email}`);
      return { user: existing.toJSON(), action: 'updated' };
    }

    return { user: existing.toJSON(), action: 'unchanged' };
  }

  const admin = await User.create({
    name: adminName,
    email: adminEmail,
    password: adminPassword, // hashed in pre-save hook via bcrypt
    phone: '+10000000000',
    role: USER_ROLES.ADMIN,
    isActive: true,
  });

  console.log(`Created admin account: ${admin.email}`);
  return { user: admin.toJSON(), action: 'created' };
}
