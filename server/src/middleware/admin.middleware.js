import ApiError from '../utils/ApiError.js';
import { USER_ROLES } from '../utils/constants.js';

export const requireAdmin = (req, _res, next) => {
  if (!req.user || req.user.role !== USER_ROLES.ADMIN) {
    return next(new ApiError(403, 'Access denied. Administrator privileges required.'));
  }
  return next();
};

export const requireClient = (req, _res, next) => {
  if (!req.user || req.user.role !== USER_ROLES.CLIENT) {
    return next(new ApiError(403, 'Access denied. Client account required.'));
  }
  return next();
};
