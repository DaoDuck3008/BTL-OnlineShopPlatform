import express from 'express';
import { authenticate } from '../../core/middlewares/auth.middleware.js';
import { adminOnly } from '../../core/middlewares/role.middleware.js';
import adminController from './admin.controller.js';
import orderController from '../order/order.controller.js';
import employeeController from '../staff/employee.controller.js';

import { validate } from '../../core/middlewares/validate.middleware.js';
import { createProductSchema } from '../../core/validations/product.validation.js';
import { uploadAny } from '../../core/middlewares/upload.middleware.js';

const router = express.Router();

router.use(authenticate, adminOnly);

router.get('/dashboard', adminController.renderDashboard);
router.get('/pos', adminController.renderPOS);
router.get('/pos/products', adminController.searchPOSProducts);
router.post('/pos/checkout', adminController.checkoutPOS);

// Product Management
router.get('/products', adminController.renderProducts);
router.get('/products/create', adminController.renderCreateProduct);
// Category Management
router.get('/products/categories', adminController.renderCategories);
router.get('/products/categories/create', adminController.renderCreateCategory);
router.post('/products/categories', adminController.createCategory);
router.get('/products/categories/edit/:id', adminController.renderEditCategory);
router.post('/products/categories/:id/update', adminController.updateCategory);
router.delete('/products/categories/:id', adminController.deleteCategory);
router.get('/products/variants', adminController.renderVariants);

// Note: Specific routes must come BEFORE dynamic :id routes
router.get('/products/edit/:id', adminController.renderEditProduct);
router.post(
  '/products/:id/update', 
  uploadAny, 
  validate(createProductSchema, '/admin/products'), 
  adminController.updateProduct
);

// Dynamic Product Routes (Catch-all)
router.get('/products/:id', adminController.renderProductDetail);
router.delete('/products/:id', uploadAny, adminController.deleteProduct);

router.post(
  '/products', 
  uploadAny, 
  validate(createProductSchema,'/admin/products/create'), 
  adminController.createProduct
);
router.get('/orders', orderController.renderOrders);
router.get('/orders/:id', orderController.renderOrderDetail);
router.post('/orders/:id/status', orderController.updateOrderStatus);
router.delete('/orders/:id', orderController.deleteOrder);

// Employee Management
router.get('/employees', employeeController.renderEmployees);
router.get('/employees/create', employeeController.renderCreateEmployee);
router.post('/employees/create', employeeController.createEmployee);
router.get('/employees/edit/:id', employeeController.renderEditEmployee);
router.post('/employees/:id/update', employeeController.updateEmployee);
router.delete('/employees/:id', employeeController.deleteEmployee);
router.get('/employees/:id', employeeController.renderEmployeeDetail);

router.get('/users', adminController.renderUsers);


export default router;


