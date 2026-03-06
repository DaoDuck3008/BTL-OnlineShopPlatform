import express from 'express';
import authController from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Trang đăng nhập
router.get('/login', authController.renderLogin);


// Xử lý đăng nhập 
router.post('/login', authController.login);

// Trang đăng ký
router.get('/register', authController.renderRegister);

// Xử lý đăng ký
router.post('/register', authController.register);

// Đăng xuất
router.get('/logout', authenticate, authController.logout);

export default router;


