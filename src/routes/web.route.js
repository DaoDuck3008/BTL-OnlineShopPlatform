import express from 'express';
import db from '../models/index.js';
import locationController from '../controllers/location.controller.js';

const router = express.Router();
const { sequelize } = db;

// Location Proxy Routes
router.get('/api/locations/provinces', locationController.getProvinces);
router.get('/api/locations/provinces/:code', locationController.getProvinceDetail);
router.get('/api/locations/wards/province/:provinceCode', locationController.getWards);
router.get('/api/locations/wards/:code', locationController.getWardDetail);

router.get("/", async (req, res) => {
  let dbStatus = "disconnected";
  let dbError = null;

  try {
    await sequelize.authenticate();
    dbStatus = "connected";
  } catch (err) {
    dbError = err.message;
  }

  res.render("pages/home", {
    title: "ClothingShop — Server Test",
    dbStatus,
    dbError,
    nodeEnv: process.env.NODE_ENV,
    uptime: Math.floor(process.uptime()) + "s",
  });
});

export default router;
