import db from '../../core/models/index.js';
const { Order, OrderItem, Payment, User, ProductVariant, Product } = db;
const { Op } = db.Sequelize;

class OrderService {
  /**
   * Lấy danh sách đơn hàng với phân trang và bộ lọc
   */
  async getAllOrders({ page = 1, limit = 10, status, orderCode, customerName, startDate, endDate }) {
    const offset = (page - 1) * limit;
    const where = {};

    if (status) where.status = status;
    if (orderCode) where.order_code = { [Op.like]: `%${orderCode}%` };
    if (customerName) where.customer_name = { [Op.like]: `%${customerName}%` };
    if (startDate && endDate) {
      where.order_date = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    const { count, rows } = await Order.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['order_date', 'DESC']],
      include: [
        { model: User, as: 'user', attributes: ['user_id', 'full_name', 'email'] },
        { model: Payment, as: 'payment' }
      ]
    });

    return {
      orders: rows,
      totalItems: count,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page)
    };
  }

  /**
   * Thống kê đơn hàng trong ngày hôm nay
   */
  async getTodayOrderStats() {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const stats = await Order.findAll({
      attributes: [
        'status',
        [db.Sequelize.fn('COUNT', db.Sequelize.col('order_id')), 'count']
      ],
      where: {
        order_date: {
          [Op.between]: [startOfDay, endOfDay]
        }
      },
      group: ['status'],
      raw: true
    });

    const result = {
      TOTAL: 0,
      PENDING: 0,
      CONFIRMED: 0,
      SHIPPING: 0,
      DELIVERED: 0,
      CANCELLED: 0
    };

    stats.forEach(s => {
      const status = s.status.toUpperCase();
      if (result.hasOwnProperty(status)) {
        result[status] = parseInt(s.count);
        result.TOTAL += parseInt(s.count);
      }
    });

    return result;
  }

  /**
   * Lấy chi tiết một đơn hàng
   */
  async getOrderById(orderId) {
    return await Order.findByPk(orderId, {
      include: [
        { model: User, as: 'user', attributes: ['user_id', 'full_name', 'email'] },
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
        { model: Payment, as: 'payment' }
      ]
    });
  }

  /**
   * Cập nhật trạng thái đơn hàng
   */
  async updateOrderStatus(orderId, status) {
    const t = await db.sequelize.transaction();
    try {
      const order = await Order.findByPk(orderId, { transaction: t });
      if (!order) throw new Error('Không tìm thấy đơn hàng');

      const oldStatus = order.status;
      
      // Nếu trạng thái mới là CANCELLED và trạng thái cũ chưa phải CANCELLED, hoàn lại tồn kho
      if (status === 'CANCELLED' && oldStatus !== 'CANCELLED') {
        const items = await OrderItem.findAll({ where: { order_id: orderId }, transaction: t });
        for (const item of items) {
          await db.Stock.increment('quantity', {
            by: item.quantity,
            where: { variant_id: item.variant_id },
            transaction: t
          });
        }
      }

      await order.update({ status }, { transaction: t });
      
      await t.commit();
      return order;
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  /**
   * Xóa đơn hàng (Thực hiện Soft-delete nhờ thiết lập paranoid: true)
   */
  async deleteOrder(orderId) {
    const t = await db.sequelize.transaction();
    try {
      const order = await Order.findByPk(orderId, { transaction: t });
      if (!order) throw new Error('Không tìm thấy đơn hàng');

      // Nếu đơn chưa hủy, vẫn cần hoàn tồn kho trước khi soft-delete
      if (order.status !== 'CANCELLED') {
        const items = await OrderItem.findAll({ where: { order_id: orderId }, transaction: t });
        for (const item of items) {
          await db.Stock.increment('quantity', {
            by: item.quantity,
            where: { variant_id: item.variant_id },
            transaction: t
          });
        }
      }

      // Xóa đồng bộ (Soft-delete các bản ghi liên quan)
      await OrderItem.destroy({ where: { order_id: orderId }, transaction: t });
      await Payment.destroy({ where: { order_id: orderId }, transaction: t });
      await order.destroy({ transaction: t });

      await t.commit();
      return true;
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }
}

export default new OrderService();
