/**
 * Middleware để validate req.body bằng Joi schema
 * @param {Joi.ObjectSchema} schema - Schema của Joi
 * @param {string} redirectPath - Đường dẫn redirect nếu có lỗi (mặc định là 'back')
 */
export const validate = (schema, redirectPath = "back") => {
  return (req, res, next) => {
    // Luôn đảm bảo variants là mảng sạch nếu nó tồn tại
    if (req.body.variants && Array.isArray(req.body.variants)) {
      req.body.variants = req.body.variants.filter(
        (v) => v !== undefined && v !== null
      );
    }

    const { error } = schema.validate(req.body, {
      abortEarly: false,
      allowUnknown: true,
    });

    if (error) {
      const errorMessages = error.details.map((detail) => detail.message);

      // Nếu là request AJAX thì trả về JSON
      const isAJAX = req.xhr || 
                    req.headers.accept?.includes("json") || 
                    req.headers["content-type"]?.includes("application/json");

      if (isAJAX) {
        return res.status(400).json({
          status: "error",
          errors: errorMessages,
        });
      }

      // Ngược lại dùng flash và redirect
      req.flash("error", errorMessages);
      const backURL = req.get("Referrer") || "/";
      return res.redirect(redirectPath === "back" ? backURL : redirectPath);
    }

    next();
  };
};
