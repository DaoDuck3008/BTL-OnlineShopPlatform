import multer from "multer";

const storage = multer.memoryStorage();

// Cấu hình chung
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (_req, file, cb) => {
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Chỉ chấp nhận file ảnh (jpg, png, webp, gif)'), false);
    }
  }
});

// Xuất các middleware cụ thể để sử dụng trong routes
export const uploadSingle = upload.single('image');
export const uploadMultiple = upload.array('images', 10);
export const uploadAny = upload.any();

export default upload;
