import bcrypt from 'bcrypt';

const SALT_ROUNDS = 10;

/**
 * Băm mật khẩu
 * @param {string} plainPassword
 * @returns {Promise<string>} hashedPassword
 */
export const hashPassword = async (plainPassword) => {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
};

/**
 * So sánh mật khẩu với hash
 * @param {string} plainPassword
 * @param {string} hashedPassword
 * @returns {Promise<boolean>}
 */
export const comparePassword = async (plainPassword, hashedPassword) => {
  return bcrypt.compare(plainPassword, hashedPassword);
};
