import db from '../../core/models/index.js';
import { hashPassword, comparePassword } from '../../core/utils/hash.util.js';
import { generateToken } from '../../core/utils/jwt.util.js';

const { User, Role, Cart } = db;

const register = async (userData) => {
  const { fullName, email, phone, password } = userData;

  // 1. Kiểm tra email đã tồn tại chưa
  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    throw new Error('Email đã được sử dụng');
  }

  // 2. Tìm role CUSTOMER
  const customerRole = await Role.findOne({ where: { role_code: 'CUSTOMER' } });
  if (!customerRole) {
    throw new Error('Không tìm thấy Role CUSTOMER trong hệ thống');
  }

  // 3. Hash mật khẩu
  const hashedPassword = await hashPassword(password);

  // 4. Tạo User mới
  const newUser = await User.create({
    full_name: fullName,
    email,
    username: email, 
    password: hashedPassword,
    role_id: customerRole.role_id,
    status: 'active',
  });

  // 5. Tạo giỏ hàng cho user mới
  await Cart.create({ user_id: newUser.user_id });

  return newUser;
};

const login = async (email, password) => {
  // 1. Tìm user theo email kèm theo role
  const user = await User.findOne({
    where: { email },
    include: [{ model: Role, as: 'role' }],
  });

  if (!user) {
    throw new Error('Email hoặc mật khẩu không chính xác');
  }

  // 2. Kiểm tra mật khẩu
  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) {
    throw new Error('Email hoặc mật khẩu không chính xác');
  }

  // 3. Tạo JWT token
  const token = generateToken({
    id: user.user_id,
    email: user.email,
    role: user.role ? user.role.role_code : 'CUSTOMER',
    fullName: user.full_name,
  });

  return { user, token };
};

export default { register, login };

