import Joi from 'joi';

export const orderSchema = Joi.object({
    fullName: Joi.string().trim().required().messages({
        'string.empty': 'Họ và tên không được để trống',
        'any.required': 'Họ và tên là bắt buộc'
    }),
    email: Joi.string().email().trim().required().messages({
        'string.empty': 'Email không được để trống',
        'string.email': 'Email không hợp lệ',
        'any.required': 'Email là bắt buộc'
    }),
    phone: Joi.string().pattern(/^(0[3|5|7|8|9])([0-9]{8})$/).required().messages({
        'string.empty': 'Số điện thoại không được để trống',
        'string.pattern.base': 'Số điện thoại không hợp lệ (hỗ trợ đầu số Việt Nam, 10 số)',
        'any.required': 'Số điện thoại là bắt buộc'
    }),
    province_code: Joi.string().required().messages({
        'string.empty': 'Vui lòng chọn Tỉnh / Thành phố',
        'any.required': 'Tỉnh / Thành phố là bắt buộc'
    }),
    ward_code: Joi.string().required().messages({
        'string.empty': 'Vui lòng chọn Phường / Xã',
        'any.required': 'Phường / Xã là bắt buộc'
    }),
    address: Joi.string().trim().required().messages({
        'string.empty': 'Số nhà, tên đường không được để trống',
        'any.required': 'Địa chỉ là bắt buộc'
    }),
    payment_method: Joi.string().valid('COD', 'VNPAY').required().messages({
        'any.only': 'Phương thức thanh toán không hợp lệ',
        'any.required': 'Vui lòng chọn phương thức thanh toán'
    }),
    items: Joi.string().required().messages({
        'string.empty': 'Không có sản phẩm nào để thanh toán',
        'any.required': 'Danh sách sản phẩm là bắt buộc'
    }),
    notes: Joi.string().allow('').optional()
}).unknown(true);
