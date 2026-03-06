import jwt from 'jsonwebtoken';
import env from '../config/env.config.js';

/**
 * Tạo JWT token
 * @param {object} payload - Dữ liệu cần mã hoá (id, email, role)
 * @returns {string} token
 */
export const generateToken = (payload) => {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
};

/**
 * Xác thực và giải mã JWT token
 * @param {string} token
 * @returns {object} decoded payload
 */
export const verifyToken = (token) => {
  return jwt.verify(token, env.JWT_SECRET);
};
