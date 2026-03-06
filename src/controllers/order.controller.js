import orderService from '../services/order.service.js';

const renderOrders = async (req, res) => {
  try {
    const { page, status, orderCode, customerName, startDate, endDate } = req.query;
    
    const result = await orderService.getAllOrders({
      page: page || 1,
      limit: 10,
      status,
      orderCode,
      customerName,
      startDate,
      endDate
    });

    const stats = await orderService.getTodayOrderStats();

    res.render('pages/admin/order-manage', {
      title: 'Quản lý đơn hàng',
      user: req.user,
      layout: 'layouts/admin',
      orders: result.orders,
      pagination: {
        totalItems: result.totalItems,
        totalPages: result.totalPages,
        currentPage: result.currentPage
      },
      stats,
      filters: {
        status: status || '',
        orderCode: orderCode || '',
        customerName: customerName || '',
        startDate: startDate || '',
        endDate: endDate || ''
      }
    });
  } catch (error) {
    console.error('Error rendering orders page:', error);
    req.flash('error', 'Không thể tải danh sách đơn hàng');
    res.redirect('/admin/dashboard');
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    await orderService.updateOrderStatus(id, status);
    res.json({ success: true, message: 'Cập nhật trạng thái thành công' });
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;
    await orderService.deleteOrder(id);
    res.json({ success: true, message: 'Xóa đơn hàng thành công' });
  } catch (error) {
    console.error('Error deleting order:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const renderOrderDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await orderService.getOrderById(id);
    
    if (!order) {
      req.flash('error', 'Không tìm thấy đơn hàng');
      return res.redirect('/admin/orders');
    }

    res.render('pages/admin/order-detail', {
      title: `Chi tiết đơn hàng: ${order.order_code}`,
      user: req.user,
      layout: 'layouts/admin',
      order
    });
  } catch (error) {
    console.error('Error rendering order detail:', error);
    req.flash('error', 'Có lỗi xảy ra khi tải chi tiết đơn hàng');
    res.redirect('/admin/orders');
  }
};

export default {
  renderOrders,
  updateOrderStatus,
  deleteOrder,
  renderOrderDetail
};
