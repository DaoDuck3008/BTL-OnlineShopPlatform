import { verifyToken } from '../utils/jwt.util.js';


/**
 * Middleware xác thực JWT từ cookie hoặc Authorization header
 */
export const authenticate = (req, res, next) => {
  try {
    // Ưu tiên lấy token từ cookie, sau đó mới lấy từ header
    const token =
      req.cookies?.token ||
      (req.headers.authorization?.startsWith('Bearer ')
        ? req.headers.authorization.split(' ')[1]
        : null);

    if (!token) {
      const error = new Error('Bạn cần đăng nhập để truy cập trang này');
      error.statusCode = 401;
      return next(error);
    }

    const decoded = verifyToken(token);
    req.user = decoded; // { id, email, role, iat, exp }
    next();
  } catch (err) {
    const error = new Error('Phiên làm việc đã hết hạn hoặc không hợp lệ');
    error.statusCode = 401;
    next(error);
  }
};

/**
 * Middleware xác thực nhưng không bắt buộc (optionally authenticated)
 * Dùng cho các route hiển thị công khai nhưng vẫn cần biết user là ai nếu đã đăng nhập
 */
export const optionalAuthenticate = (req, res, next) => {
  try {
    const token =
      req.cookies?.token ||
      (req.headers.authorization?.startsWith('Bearer ')
        ? req.headers.authorization.split(' ')[1]
        : null);

    if (token) {
      req.user = verifyToken(token);
    }
  } catch (_) {
    // Bỏ qua nếu token lỗi
  }
  next();
};
