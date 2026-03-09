import db from '../../core/models/index.js';
import { generateOrderCode } from '../../core/utils/order.util.js';
const { Product, ProductVariant, Stock, ProductImage, Category, Order, OrderItem, Payment } = db;

class POSService {
  /**
   * Search products for POS with stock information
   */
  async searchProducts(query = {}) {
    const { 
      keyword = '', 
      categoryId = '', 
      color = '' 
    } = query;

    const { Op } = db.Sequelize;
    const where = {};
    const variantWhere = {};

    // 1. Keyword search (Name OR Color)
    if (keyword) {
      where[Op.or] = [
        { product_name: { [Op.iLike]: `%${keyword}%` } },
        { '$variants.color$': { [Op.iLike]: `%${keyword}%` } }
      ];
    }

    // 2. Category filter
    if (categoryId && categoryId !== 'all') {
      const categoryIds = Array.isArray(categoryId) ? categoryId : categoryId.split(',');
      where.category_id = { [Op.in]: categoryIds };
    }

    // 3. Specific Color filter (if separate from keyword)
    if (color) {
      variantWhere.color = { [Op.iLike]: `%${color}%` };
    }

    const products = await Product.findAll({
      where,
      include: [
        { model: Category, as: 'category' },
        { 
          model: ProductImage, 
          as: 'images',
          where: { is_thumbnail: true },
          required: false
        },
        { 
          model: ProductVariant, 
          as: 'variants',
          where: Object.keys(variantWhere).length > 0 ? variantWhere : undefined,
          include: [
            { model: Stock, as: 'stock' }
          ]
        }
      ],
      // If keyword is provided, we MUST force an INNER JOIN on variants 
      // so we can access variants.color in the root WHERE.
      // But only if we are searching color.
      subQuery: false, 
      order: [['created_at', 'DESC']]
    });

    return products;
  }

  /**
   * Create a POS order (Offline)
   */
  async createPOSOrder(adminId, orderData) {
    const t = await db.sequelize.transaction();
    try {
      const { items, paymentMethod, totalAmount, customerInfo } = orderData;

      if (!items || items.length === 0) {
        throw new Error('Giỏ hàng trống');
      }

      // 1. Check stock again before processing
      for (const item of items) {
        const variant = await ProductVariant.findByPk(item.variantId, {
          lock: t.LOCK.UPDATE, 
          include: [{ model: Stock, as: 'stock', required: true }],
          transaction: t
        });

        if (!variant || !variant.stock || variant.stock.quantity < item.quantity) {
          throw new Error(`Sản phẩm ${item.productName} size ${item.size} không đủ hàng. Tồn kho: ${variant?.stock?.quantity || 0}`);
        }
      }

      // 2. Create Order
      const order = await Order.create({
        order_code: generateOrderCode('POS'), // Mã bắt đầu bằng POS cho đơn tại quầy
        user_id: adminId, // Admin who created the order
        order_type: 'OFFLINE',
        status: 'COMPLETED', // POS orders are typically paid immediately
        total_amount: totalAmount,
        customer_name: customerInfo.name || 'Khách lẻ',
        customer_phone_number: customerInfo.phone || null,
        order_date: new Date()
      }, { transaction: t });

      // 3. Create Order Items & Update Stock
      for (const item of items) {
        await OrderItem.create({
          order_id: order.order_id,
          variant_id: item.variantId,
          quantity: item.quantity,
          price_at_order: item.price
        }, { transaction: t });

        // Update Stock
        await Stock.decrement('quantity', {
          by: item.quantity,
          where: { variant_id: item.variantId },
          transaction: t
        });
      }

      // 4. Create Payment
      await Payment.create({
        order_id: order.order_id,
        payment_method: paymentMethod || 'CASH',
        payment_status: 'PAID',
        payment_amount: totalAmount,
        payment_time: new Date()
      }, { transaction: t });

      await t.commit();
      return order;
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }
}

export default new POSService();
