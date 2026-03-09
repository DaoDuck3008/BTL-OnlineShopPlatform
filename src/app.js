import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import expressLayouts from 'express-ejs-layouts';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import flash from 'connect-flash';
import env from './core/config/env.config.js';

// Routes
import webRoute from './modules/home/home.route.js';
import authRoute from './modules/auth/auth.route.js';
import cartRoute from './modules/order/cart.route.js';
import productRoute from './modules/product/product.route.js';
import adminRoute from './modules/admin/admin.route.js';
import checkoutRoute from './modules/order/checkout.route.js';

// Middlewares
import {
  notFoundHandler,
  errorHandler,
} from './core/middlewares/error.middleware.js';
import { optionalAuthenticate } from './core/middlewares/auth.middleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// ==============================
// Bảo mật & tối ưu
// ==============================
app.use(
  helmet({
    // Cho phép tải font từ Google Fonts trong CSP
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdn.quilljs.com"],
        styleSrcAttr: ["'self'", "'unsafe-inline'"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "https://fonts.googleapis.com"],
        scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.quilljs.com"],
        scriptSrcAttr: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:", "blob:"],
        connectSrc: ["'self'", "https://provinces.open-api.vn"],
      },
    },
  }),
);
app.use(compression());

// ==============================
// Logging & Parsing
// ==============================
app.use(morgan("dev"));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ==============================
// Session & Flash
// ==============================
app.use(
  session({
    secret: env.JWT_SECRET || 'secret_cat',
    resave: false,
    saveUninitialized: false,
    cookie: { 
      maxAge: 1000 * 60 * 60 * 24, // 1 ngày
      secure: env.NODE_ENV === 'production' 
    },
  })
);
app.use(flash());

// ==============================
// Inject user & flash vào tất cả views qua res.locals
// ==============================
app.use(optionalAuthenticate);
app.use((req, res, next) => {
  res.locals.user = req.user || null;
  res.locals.messages = {
    success: req.flash('success'),
    error: req.flash('error'),
    info: req.flash('info'),
    warning: req.flash('warning'),
  };
  next();
});

// ==============================
// Static files
// ==============================
app.use(express.static(path.join(__dirname, "public")));

// Ignore favicon.ico
app.get("/favicon.ico", (req, res) => res.status(204).end());

// ==============================
// View Engine: EJS + Layouts
// ==============================
app.set("view engine", "ejs");
app.set("views", [
  path.join(__dirname, "views"),
  path.join(__dirname, "modules/home/views"),
  path.join(__dirname, "modules/auth/views"),
  path.join(__dirname, "modules/product/views"),
  path.join(__dirname, "modules/order/views"),
  path.join(__dirname, "modules/admin/views"),
  path.join(__dirname, "modules/staff/views"),
]);
app.use(expressLayouts);
app.set("layout", "layouts/main");
app.set("layout extractScripts", true);
app.set("layout extractStyles", true);

// ==============================
// Routes
// ==============================
app.use("/", webRoute);
app.use("/auth", authRoute);
app.use("/cart", cartRoute);
app.use("/", productRoute);
app.use("/admin", adminRoute);
app.use("/checkout", checkoutRoute);

// ==============================
// Error Handling
// ==============================
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
