import crypto from 'crypto';
import qs from 'qs';
import env from '../../core/config/env.config.js';

class VnpayService {
    /**
     * Sắp xếp object theo key Alphabet (yêu cầu của VNPay)
     */
    sortObject(obj) {
        let sorted = {};
        let str = [];
        let key;
        for (key in obj) {
            if (obj.hasOwnProperty(key)) {
                str.push(encodeURIComponent(key));
            }
        }
        str.sort();
        for (key = 0; key < str.length; key++) {
            sorted[str[key]] = encodeURIComponent(obj[decodeURIComponent(str[key])]).replace(/%20/g, "+");
        }
        return sorted;
    }

    /**
     * Tạo URL thanh toán VNPay
     */
    createPaymentUrl(req, orderId, amount, orderInfo) {
        const ipAddr = req.headers['x-forwarded-for'] ||
            req.connection.remoteAddress ||
            req.socket.remoteAddress ||
            req.connection.socket?.remoteAddress || '127.0.0.1';

        const tmnCode = env.VNPAY_TMN_CODE;
        const secretKey = env.VNPAY_HASH_SECRET;
        let vnpUrl = env.VNPAY_URL;
        const returnUrl = env.VNPAY_RETURN_URL;

        const date = new Date();
        const createDate = this.formatDate(date);
        
        // VNPay TxnRef tối đa 24 ký tự. 
        // Chúng ta sử dụng: 8 ký tự đầu UUID + '-' + HHmmss (tổng ~15 ký tự)
        // Điều này đảm bảo tính duy nhất trong thời gian ngắn và khớp với DB
        const shortOrderId = orderId.toString().split('-')[0] + '-' + createDate.slice(8, 14);

        // Cấu hình các tham số VNPay
        let vnp_Params = {};
        vnp_Params['vnp_Version'] = '2.1.0';
        vnp_Params['vnp_Command'] = 'pay';
        vnp_Params['vnp_TmnCode'] = tmnCode;
        vnp_Params['vnp_Locale'] = 'vn';
        vnp_Params['vnp_CurrCode'] = 'VND';
        vnp_Params['vnp_TxnRef'] = shortOrderId;
        vnp_Params['vnp_OrderInfo'] = 'Thanh toan don hang: ' + shortOrderId;
        vnp_Params['vnp_OrderType'] = 'other';
        vnp_Params['vnp_Amount'] = Math.round(Number(amount) * 100);
        vnp_Params['vnp_ReturnUrl'] = returnUrl;
        vnp_Params['vnp_IpAddr'] = ipAddr.split(',')[0].trim(); // Lấy IP đầu tiên nếu qua proxy
        vnp_Params['vnp_CreateDate'] = createDate;

        // Sắp xếp tham số
        vnp_Params = this.sortObject(vnp_Params);

        // Tạo chữ ký bảo mật
        const signData = qs.stringify(vnp_Params, { encode: false });
        const hmac = crypto.createHmac("sha512", secretKey);
        const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest("hex");
        
        vnp_Params['vnp_SecureHash'] = signed;
        
        // Tạo URL cuối cùng
        vnpUrl += '?' + qs.stringify(vnp_Params, { encode: false });

        return vnpUrl;
    }

    /**
     * Kiểm tra chữ ký bảo mật từ VNPay phản hồi
     */
    validateReturn(vnp_Params) {
        const secretKey = env.VNPAY_HASH_SECRET;
        const vnp_SecureHash = vnp_Params['vnp_SecureHash'];

        delete vnp_Params['vnp_SecureHash'];
        delete vnp_Params['vnp_SecureHashType'];

        vnp_Params = this.sortObject(vnp_Params);

        const signData = qs.stringify(vnp_Params, { encode: false });
        const hmac = crypto.createHmac("sha512", secretKey);
        const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest("hex");

        return vnp_SecureHash === signed;
    }

    /**
     * Format date yyyyMMddHHmmss
     */
    formatDate(date) {
        const pad = (n) => n < 10 ? '0' + n : n;
        return date.getFullYear().toString() +
            pad(date.getMonth() + 1) +
            pad(date.getDate()) +
            pad(date.getHours()) +
            pad(date.getMinutes()) +
            pad(date.getSeconds());
    }
}

export default new VnpayService();
