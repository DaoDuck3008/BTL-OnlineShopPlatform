import cartService from '../services/cart.service.js';

const renderCart = async (req, res) => {
  try {
    if (!req.user) {
      req.flash('error', 'Vui lòng đăng nhập để xem giỏ hàng');
      return res.redirect('/auth/login');
    }

    const cart = await cartService.getCartByUserId(req.user.id);
    const cartPlain = cart.get({ plain: true });

    res.render('pages/cart', {
      title: 'Giỏ hàng của bạn',
      cart: cartPlain,
      layout: 'layouts/main'
    });
  } catch (error) {
    console.error('Error rendering cart page:', error);
    req.flash('error', 'Có lỗi xảy ra khi tải giỏ hàng');
    res.redirect('/');
  }
};

const addToCart = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Vui lòng đăng nhập' });
    }

    const { variantId, quantity } = req.body;
    await cartService.addToCart(req.user.id, variantId, quantity);


    res.json({ success: true, message: 'Đã thêm vào giỏ hàng' });
  } catch (error) {
    console.error('Error adding to cart:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateQuantity = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    await cartService.updateQuantity(id, quantity);
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating quantity:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const removeItem = async (req, res) => {
  try {
    const { id } = req.params;
    await cartService.removeItem(id);
    res.json({ success: true });
  } catch (error) {
    console.error('Error removing item:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export default {
  renderCart,
  addToCart,
  updateQuantity,
  removeItem
};
