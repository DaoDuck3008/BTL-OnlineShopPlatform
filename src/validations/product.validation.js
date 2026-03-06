import Joi from 'joi';

export const createProductSchema = Joi.object({
  name: Joi.string().required().messages({
    'string.empty': 'Tên sản phẩm không được để trống',
    'any.required': 'Tên sản phẩm là bắt buộc',
  }),
  basePrice: Joi.number().min(0).required().messages({
    'number.base': 'Giá cơ bản phải là số',
    'number.min': 'Giá cơ bản không được nhỏ hơn 0',
    'any.required': 'Giá cơ bản là bắt buộc',
  }),
  categoryId: Joi.string().required().messages({
    'string.empty': 'Vui lòng chọn danh mục',
    'any.required': 'Danh mục là bắt buộc',
  }),
  description: Joi.string().required().messages({
    'string.empty': 'Mô tả không được để trống',
    'any.required': 'Mô tả là bắt buộc',
  }),
  
  variants: Joi.alternatives().try(
    Joi.array().items(
      Joi.object({
        color: Joi.string().required().messages({
          'string.empty': 'Tên màu sắc không được để trống',
        }),
        sizes: Joi.alternatives().try(
          Joi.object().pattern(Joi.string(), Joi.object({
            name: Joi.string().required(),
            stock: Joi.number().min(0).required(),
            price: Joi.number().min(0).allow(null, '').optional()
          })),
          Joi.array().items(Joi.object({
            name: Joi.string().required(),
            stock: Joi.number().min(0).required(),
            price: Joi.number().min(0).allow(null, '').optional()
          })).sparse()
        ).required()
      }).unknown(true)
    ).sparse().min(1),
    
    Joi.object().pattern(
      Joi.string(),
      Joi.object({
        color: Joi.string().required(),
        sizes: Joi.any().required()
      }).unknown(true)
    ).min(1)
  ).required().messages({
    'any.required': 'Sản phẩm phải có ít nhất một biến thể màu sắc',
    'alternatives.types': 'Sản phẩm phải có ít nhất một biến thể màu sắc (Sai định dạng)',
    'array.min': 'Sản phẩm phải có ít nhất một biến thể màu sắc',
    'object.min': 'Sản phẩm phải có ít nhất một biến thể màu sắc'
  })
}).unknown(true);
