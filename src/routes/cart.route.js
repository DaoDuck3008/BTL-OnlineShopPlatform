import express from 'express';
import cartController from '../controllers/cart.controller.js';

const router = express.Router();

router.get('/', cartController.renderCart);
router.post('/add', cartController.addToCart);
router.patch('/update/:id', cartController.updateQuantity);
router.delete('/item/:id', cartController.removeItem);

export default router;

