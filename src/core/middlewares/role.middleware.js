

/**
 * Tạo middleware kiểm tra role
 * @param {...string} roles - Các role được phép (vd: 'admin', 'customer')
 */
export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      const error = new Error('Bạn cần đăng nhập để thực hiện thao tác này');
      error.statusCode = 401;
      return next(error);
    }

    if (!roles.includes(req.user.role)) {
      const error = new Error('Bạn không có quyền truy cập trang này');
      error.statusCode = 403;
      return next(error);
    }

    next();
  };
};

/**
 * Shorthand: chỉ admin mới được vào
 */
export const adminOnly = requireRole('ADMIN');
