/**
 * Phản hồi thành công
 */
const success = (res, data = null, message = 'Thành công', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/**
 * Phản hồi lỗi
 */
const error = (res, message = 'Đã có lỗi xảy ra', statusCode = 500, errors = null) => {
  const response = {
    success: false,
    message,
  };
  if (errors) response.errors = errors;
  return res.status(statusCode).json(response);
};

/**
 * Phản hồi lỗi validation (400)
 */
const validationError = (res, errors, message = 'Dữ liệu không hợp lệ') => {
  return error(res, message, 400, errors);
};

/**
 * Phản hồi 404 Not Found
 */
const notFound = (res, message = 'Không tìm thấy tài nguyên') => {
  return error(res, message, 404);
};

/**
 * Phản hồi 401 Unauthorized
 */
const unauthorized = (res, message = 'Bạn chưa đăng nhập') => {
  return error(res, message, 401);
};

/**
 * Phản hồi 403 Forbidden
 */
const forbidden = (res, message = 'Bạn không có quyền thực hiện thao tác này') => {
  return error(res, message, 403);
};

export default { success, error, validationError, notFound, unauthorized, forbidden };
