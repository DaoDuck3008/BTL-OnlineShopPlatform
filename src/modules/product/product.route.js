import express from 'express';

import productController from './product.controller.js';

const router = express.Router();

router.get('/shop', productController.listProducts);
router.get('/product/:id', productController.getProductDetail);


export default router;
