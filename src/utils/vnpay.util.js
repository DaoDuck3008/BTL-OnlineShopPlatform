import crypto from 'crypto';
import qs from 'qs';
import env from '../config/env.config.js';

/**
 * Sắp xếp object theo key (yêu cầu của VNPay)
 */
const sortObject = (obj) => {
  const sorted = {};
  Object.keys(obj)
    .sort()
    .forEach((key) => {
      sorted[key] = obj[key];
    });
  return sorted;
};

/**
 * Tạo URL thanh toán VNPay
 * @param {object} params - Thông tin đơn hàng
 * @param {string} params.orderId     - Mã đơn hàng
 * @param {number} params.amount      - Số tiền (VND)
 * @param {string} params.orderDesc   - Mô tả đơn hàng
 * @param {string} params.ipAddr      - IP người dùng
 * @param {string} params.locale      - Ngôn ngữ ('vn' | 'en')
 * @returns {string} paymentUrl
 */
export const createPaymentUrl = ({ orderId, amount, orderDesc, ipAddr, locale = 'vn' }) => {
  const date = new Date();
  const createDate = date
    .toISOString()
    .replace(/[-:T.Z]/g, '')
    .slice(0, 14); // yyyyMMddHHmmss

  const vnpParams = {
    vnp_Version: '2.1.0',
    vnp_Command: 'pay',
    vnp_TmnCode: env.VNPAY_TMN_CODE,
    vnp_Locale: locale,
    vnp_CurrCode: 'VND',
    vnp_TxnRef: orderId,
    vnp_OrderInfo: orderDesc,
    vnp_OrderType: 'other',
    vnp_Amount: amount * 100, // VNPay yêu cầu nhân 100
    vnp_ReturnUrl: env.VNPAY_RETURN_URL,
    vnp_IpAddr: ipAddr,
    vnp_CreateDate: createDate,
  };

  const sortedParams = sortObject(vnpParams);
  const signData = qs.stringify(sortedParams, { encode: false });
  const hmac = crypto.createHmac('sha512', env.VNPAY_HASH_SECRET);
  const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');

  sortedParams.vnp_SecureHash = signed;

  return `${env.VNPAY_URL}?${qs.stringify(sortedParams, { encode: false })}`;
};

/**
 * Xác minh chữ ký callback từ VNPay
 * @param {object} vnpParams - Query params nhận được từ VNPay callback
 * @returns {boolean} isValid
 */
export const verifyReturnUrl = (vnpParams) => {
  const secureHash = vnpParams.vnp_SecureHash;

  const params = { ...vnpParams };
  delete params.vnp_SecureHash;
  delete params.vnp_SecureHashType;

  const sortedParams = sortObject(params);
  const signData = qs.stringify(sortedParams, { encode: false });
  const hmac = crypto.createHmac('sha512', env.VNPAY_HASH_SECRET);
  const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');

  return secureHash === signed;
};
