import checkoutService from '../services/checkout.service.js';
import vnpayService from '../services/vnpay.service.js';

class CheckoutController {
    async renderCheckout(req, res) {
        try {
            const userId = req.user.id;
            const itemIds = req.query.items ? req.query.items.split(',') : [];

            if (itemIds.length === 0) {
                req.flash('warning', 'Vui lòng chọn sản phẩm để thanh toán');
                return res.redirect('/cart');
            }

            const checkoutData = await checkoutService.getCheckoutData(userId, itemIds);
            
            res.render('pages/checkout', {
                title: 'Thanh toán',
                checkoutData,
                itemIds: req.query.items,
                layout: 'layouts/main'
            });
        } catch (error) {
            console.error('Error rendering checkout:', error);
            req.flash('error', 'Có lỗi xảy ra khi tải trang thanh toán');
            res.redirect('/cart');
        }
    }
    
    async renderConfirmation(req, res) {
        try {
            const { orderId } = req.params;
            const order = await checkoutService.getOrderById(orderId);
            
            if (!order || order.user_id !== req.user.id) {
                return res.redirect('/');
            }
            
            res.render('pages/checkout-confirmation', {
                title: 'Xác nhận đơn hàng',
                order,
                layout: 'layouts/main'
            });
        } catch (error) {
            console.error('Error rendering confirmation:', error);
            res.redirect('/');
        }
    }

    async placeOrder(req, res) {
        try {
            const userId = req.user.id;
            const { 
                fullName, email, phone, province_code, ward_code, address, 
                payment_method, items 
            } = req.body;
            
            const itemIds = items ? items.split(',') : [];

            const order = await checkoutService.createOrder(userId, {
                fullName, email, phone, province_code, ward_code, address,
                payment_method,
                shipping_fee: 30000
            }, itemIds);

            // Nếu thanh toán VNPay thì tạo URL
            if (payment_method === 'VNPAY') {
                const paymentUrl = vnpayService.createPaymentUrl(
                    req, 
                    order.order_id, 
                    order.total_amount, 
                    `Thanh toan don hang ${order.order_id}`
                );
                return res.json({ 
                    success: true, 
                    paymentUrl: paymentUrl,
                    orderId: order.order_id 
                });
            }

            res.json({ 
                success: true, 
                message: 'Đặt hàng thành công!', 
                orderId: order.order_id 
            });
        } catch (error) {
            console.error('Error placing order:', error);
            res.status(400).json({ 
                success: false, 
                message: error.message || 'Có lỗi xảy ra khi đặt hàng' 
            });
        }
    }

    async handleVnpayReturn(req, res) {
        try {
            const vnp_Params = req.query;
            const isValid = vnpayService.validateReturn(vnp_Params);
            
            if (!isValid) {
                req.flash('error', 'Chữ ký thanh toán không hợp lệ hoặc đã bị thay đổi.');
                return res.redirect('/');
            }

            const txnRef = vnp_Params['vnp_TxnRef']; // Đây là shortOrderId (8 ký tự UUID + '-' + time)
            const partialUuid = txnRef.split('-')[0]; // Lấy 8 ký tự đầu để tìm trong DB
            
            const responseCode = vnp_Params['vnp_ResponseCode'];
            const order = await checkoutService.getOrderByPartialId(partialUuid);

            if (!order) {
                req.flash('error', 'Không tìm thấy thông tin đơn hàng tương ứng.');
                return res.redirect('/');
            }

            const orderId = order.order_id;

            if (responseCode === '00') {
                // Thanh toán thành công
                await checkoutService.updatePaymentStatus(orderId, 'PAID', vnp_Params['vnp_TransactionNo']);
                res.redirect(`/checkout/confirmation/${orderId}`);
            } else {
                // Thanh toán thất bại hoặc hủy (VD: User bấm nút hủy trên trang VNPay)
                // Cập nhật trạng thái Payment là FAILED để quản lý
                await checkoutService.updatePaymentStatus(orderId, 'FAILED', vnp_Params['vnp_TransactionNo']);
                req.flash('warning', 'Thanh toán không thành công hoặc giao dịch đã bị hủy.');
                res.redirect('/');
            }
        } catch (error) {
            console.error('Error handling VNPay return:', error);
            req.flash('error', 'Có lỗi xảy ra trong quá trình xử lý kết quả thanh toán.');
            res.redirect('/');
        }
    }
}

export default new CheckoutController();
