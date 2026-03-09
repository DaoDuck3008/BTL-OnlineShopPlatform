import db from '../models/index.js';
import { generateOrderCode } from '../utils/order.util.js';
const { Order, OrderItem, Payment, ProductVariant, Stock, CartItem, Cart, Product } = db;

class CheckoutService {
  async getCheckoutData(userId, itemIds) {
    if (!itemIds || itemIds.length === 0) return { items: [], total: 0 };

    const items = await CartItem.findAll({
      where: {
        cart_item_id: itemIds
      },
      include: [
        {
          model: ProductVariant,
          as: 'variant',
          include: [
            { model: Product, as: 'product' },
            { model: Stock, as: 'stock' }
          ]
        },
        {
          model: Cart,
          as: 'cart',
          where: { user_id: userId }
        }
      ]
    });

    const total = items.reduce((sum, item) => sum + (item.variant.unique_price * item.quantity), 0);
    
    return { 
      items: items.map(item => ({
        cart_item_id: item.cart_item_id,
        variant_id: item.variant_id,
        product_name: item.variant.product.product_name,
        color: item.variant.color,
        size: item.variant.size,
        image: item.variant.image || (item.variant.product.images && item.variant.product.images.length > 0 ? item.variant.product.images[0].image_url : null),
        quantity: item.quantity,
        price: parseFloat(item.variant.unique_price),
        subtotal: item.variant.unique_price * item.quantity,
        stock_qty: item.variant.stock ? item.variant.stock.quantity : 0
      })),
      total
    };
  }

  async getOrderById(orderId) {
    return await Order.findByPk(orderId, {
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [
            {
              model: ProductVariant,
              as: 'variant',
              include: [{ model: Product, as: 'product' }]
            }
          ]
        },
        {
          model: Payment,
          as: 'payment'
        }
      ]
    });
  }

  async getOrderByPartialId(partialId) {
    // Tìm đơn hàng có UUID bắt đầu bằng partialId (dành cho VNPay TxnRef rút gọn)
    const { Op } = db.Sequelize;
    return await Order.findOne({
      where: db.sequelize.where(
        db.sequelize.cast(db.sequelize.col('Order.order_id'), 'TEXT'),
        { [Op.like]: `${partialId}%` }
      ),
      include: [{ model: Payment, as: 'payment' }]
    });
  }

  async updatePaymentStatus(orderId, status, transactionNo = null) {
    const t = await db.sequelize.transaction();
    try {
      // Cập cập Payment
      await Payment.update({
        payment_status: status,
        transcation_code: transactionNo,
        payment_time: new Date()
      }, {
        where: { order_id: orderId },
        transaction: t
      });

      // Cập nhật Order nếu thanh toán thành công
      if (status === 'PAID') {
        await Order.update({
          status: 'PAID' // Hoặc status phù hợp
        }, {
          where: { order_id: orderId },
          transaction: t
        });
      }

      await t.commit();
      return true;
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  async createOrder(userId, orderData, itemIds) {
    const t = await db.sequelize.transaction();
    try {
      // 1. Get and Lock items to check stock
      const itemsToOrder = [];
      for (const cartItemId of itemIds) {
        const cartItem = await CartItem.findOne({
          where: { cart_item_id: cartItemId },
          include: [
            {
              model: ProductVariant,
              as: 'variant',
              lock: t.LOCK.UPDATE, 
              required: true,
              include: [
                { model: Product, as: 'product', required: true },
                { model: Stock, as: 'stock', required: true }
              ]
            }
          ],
          transaction: t
        });

        if (!cartItem) {
          throw new Error('Sản phẩm trong giỏ hàng không tồn tại');
        }

        if (cartItem.variant.stock.quantity < cartItem.quantity) {
          throw new Error(`Sản phẩm ${cartItem.variant.product.product_name} (${cartItem.variant.color}, ${cartItem.variant.size}) không đủ hàng trong kho`);
        }

        itemsToOrder.push(cartItem);
      }

      // 2. Create Order
      const subtotal = itemsToOrder.reduce((sum, item) => sum + (item.variant.unique_price * item.quantity), 0);
      const totalAmount = subtotal + (orderData.shipping_fee || 30000);
      const order = await Order.create({
        order_code: generateOrderCode('ORD'),
        user_id: userId,
        order_type: 'ONLINE',
        status: 'PENDING',
        total_amount: totalAmount,
        customer_name: orderData.fullName,
        customer_phone_number: orderData.phone,
        customer_email: orderData.email,
        customer_address: orderData.address,
        province_code: orderData.province_code,
        ward_code: orderData.ward_code
      }, { transaction: t });

      // 3. Create Order Items & Update Stock
      for (const item of itemsToOrder) {
        await OrderItem.create({
          order_id: order.order_id,
          variant_id: item.variant_id,
          quantity: item.quantity,
          price_at_order: item.variant.unique_price
        }, { transaction: t });

        // Update Stock
        await Stock.decrement('quantity', {
          by: item.quantity,
          where: { variant_id: item.variant_id },
          transaction: t
        });
      }

      // 4. Create Payment
      await Payment.create({
        order_id: order.order_id,
        payment_method: orderData.payment_method || 'COD',
        payment_status: 'PENDING',
        payment_amount: totalAmount,
        payment_time: new Date()
      }, { transaction: t });

      // 5. Clear Cart Items
      await CartItem.destroy({
        where: { cart_item_id: itemIds },
        transaction: t
      });

      await t.commit();
      return order;
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }
}

export default new CheckoutService();
