import authService from '../services/auth.service.js';



const renderLogin = (req, res) => {
  const error = req.query.error || null;
  res.render('pages/login', { title: 'Đăng nhập', error });
};

const renderRegister = (req, res) => {
  const error = req.query.error || null;
  res.render('pages/register', { title: 'Đăng ký', error });
};


const register = async (req, res, next) => {
  try {
    const { fullName, email, phone, password, confirmPassword } = req.body;

    // Validate mật khẩu khớp (vẫn để ở service hoặc middleware nếu muốn, nhưng ở đây tạm throw lỗi)
    if (password !== confirmPassword) {
      const error = new Error('Mật khẩu xác nhận không khớp');
      error.statusCode = 400;
      throw error;
    }

    await authService.register({ fullName, email, phone, password });

    // Đăng ký thành công
    req.flash('success', 'Đăng ký tài khoản thành công! Vui lòng đăng nhập.');
    res.redirect('/auth/login');
  } catch (err) {
    next(err);
  }
};


const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const { user, token } = await authService.login(email, password);

    // Lưu token vào cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000, // 1 ngày
    });

    req.flash('success', `Chào mừng quay trở lại, ${user.full_name}!`);
    // Chuyển hướng về trang chủ hoặc trang trước đó
    res.redirect('/');
  } catch (err) {
    next(err);
  }
};


const logout = (req, res) => {
  res.clearCookie('token');
  req.flash('success', 'Bạn đã đăng xuất thành công.');
  res.redirect('/auth/login');
};

export default {
  renderLogin,
  renderRegister,
  register,
  login,
  logout,
};

