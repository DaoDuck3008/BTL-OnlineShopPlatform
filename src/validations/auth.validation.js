import Joi from "joi";

export const registerSchema = Joi.object({
  fullName: Joi.string().min(2).max(100).required().messages({
    "string.min": "Họ tên phải có ít nhất 2 ký tự",
    "string.max": "Họ tên không quá 100 ký tự",
    "any.required": "Họ tên là bắt buộc",
  }),
  email: Joi.string().email().required().messages({
    "string.email": "Email không hợp lệ",
    "any.required": "Email là bắt buộc",
  }),
  password: Joi.string().min(6).max(50).required().messages({
    "string.min": "Mật khẩu phải có ít nhất 6 ký tự",
    "any.required": "Mật khẩu là bắt buộc",
  }),
  confirmPassword: Joi.any().valid(Joi.ref("password")).required().messages({
    "any.only": "Xác nhận mật khẩu không khớp",
    "any.required": "Xác nhận mật khẩu là bắt buộc",
  }),
  phone: Joi.string()
    .pattern(/^(0|\+84)[3-9]\d{8}$/)
    .optional()
    .messages({ "string.pattern.base": "Số điện thoại không hợp lệ" }),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    "string.email": "Email không hợp lệ",
    "any.required": "Email là bắt buộc",
  }),
  password: Joi.string().required().messages({
    "any.required": "Mật khẩu là bắt buộc",
  }),
});
