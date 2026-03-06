import express from 'express';
import checkoutController from '../controllers/checkout.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { orderSchema } from '../validations/order.validation.js';

const router = express.Router();

router.use(authenticate);

router.get('/', checkoutController.renderCheckout);
router.get('/confirmation/:orderId', checkoutController.renderConfirmation);
router.get('/vnpay-return', checkoutController.handleVnpayReturn);
router.post('/place-order', validate(orderSchema), checkoutController.placeOrder);

export default router;
