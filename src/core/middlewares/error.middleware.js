import env from '../config/env.config.js';

/**
 * Middleware xử lý lỗi tập trung
 * Phải có đúng 4 tham số để Express nhận diện đây là error handler
 */
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Đã có lỗi hệ thống xảy ra';
  
  // Log lỗi để debug (chỉ log error stack trong môi trường dev)
  if (env.NODE_ENV === 'development') {
    console.error(`[DEBUG ERROR]`, err);
  } else {
    console.error(`[ERROR] ${message}`);
  }

  // 1. Phản hồi cho API hoặc AJAX request
  if (req.xhr || req.headers.accept?.includes('application/json') || req.path.startsWith('/api/')) {
    return res.status(statusCode).json({
      success: false,
      message,
      ...(env.NODE_ENV === 'development' && { stack: err.stack }),
    });
  }

  // 2. Xử lý đặc biệt cho các trang Auth (Login/Register) 
  // Nếu lỗi xảy ra khi submit form Auth, render lại trang đó kèm lỗi
  if (req.path === '/auth/login' && req.method === 'POST') {
    return res.status(statusCode).render('pages/login', {
      title: 'Đăng nhập',
      error: message
    });
  }
  
  if (req.path === '/auth/register' && req.method === 'POST') {
    return res.status(statusCode).render('pages/register', {
      title: 'Đăng ký',
      error: message
    });
  }

  // 3. Xử lý lỗi 401 (Chưa đăng nhập) - Chuyển hướng về trang login cho Web request
  if (statusCode === 401) {
    req.flash('error', message);
    return res.redirect('/auth/login');
  }

  // 4. Xử lý lỗi 403 (Truy cập trái phép)
  if (statusCode === 403) {
    const layout = req.path.startsWith('/admin') ? 'layouts/admin' : 'layouts/main';
    return res.status(403).render('pages/error', {
      title: 'Truy cập bị từ chối',
      statusCode: 403,
      layout,
      message: 'Bạn không có quyền truy cập vào nội dung này. Vui lòng quay lại hoặc liên hệ quản trị viên.',
    });
  }

  // 4. Render trang lỗi chung cho Web request
  const layout = req.path.startsWith('/admin') ? 'layouts/admin' : 'layouts/main';
  
  return res.status(statusCode).render('pages/error', {
    title: statusCode === 404 ? 'Không tìm thấy trang' : (statusCode === 403 ? 'Truy cập bị từ chối' : `Lỗi ${statusCode}`),
    statusCode,
    message,
    layout,
    ...(env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

/**
 * Middleware bắt route 404
 */
export const notFoundHandler = (req, res, next) => {
  const err = new Error(`Không tìm thấy trang: ${req.originalUrl}`);
  err.statusCode = 404;
  next(err);
};
