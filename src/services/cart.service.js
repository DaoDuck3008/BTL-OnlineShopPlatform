import db from '../models/index.js';

class CartService {
  /**
   * Lấy giỏ hàng của người dùng kèm theo các item và thông tin sản phẩm
   */
  async getCartByUserId(userId) {
    let cart = await db.Cart.findOne({
      where: { user_id: userId },
      include: [
        {
          model: db.CartItem,
          as: 'items',
          include: [
            {
              model: db.ProductVariant,
              as: 'variant',
              include: [
                {
                  model: db.Product,
                  as: 'product',
                  include: [{ model: db.ProductImage, as: 'images' }]
                },
                {
                  model: db.Stock,
                  as: 'stock'
                }
              ]
            }
          ]
        }
      ],
      order: [[{ model: db.CartItem, as: 'items' }, 'created_at', 'DESC']]
    });

    // Nếu người dùng chưa có giỏ hàng, tạo mới
    if (!cart) {
      cart = await db.Cart.create({ user_id: userId });
      cart = await db.Cart.findByPk(cart.cart_id, {
        include: [{ model: db.CartItem, as: 'items' }]
      });
    }

    return cart;
  }

  /**
   * Thêm sản phẩm vào giỏ hàng
   */
  async addToCart(userId, variantId, quantity = 1) {
    let cart = await db.Cart.findOne({ where: { user_id: userId } });
    if (!cart) {
      cart = await db.Cart.create({ user_id: userId });
    }

    // Kiểm tra xem item đã tồn tại trong giỏ hàng chưa
    let cartItem = await db.CartItem.findOne({
      where: { cart_id: cart.cart_id, variant_id: variantId }
    });

    const variant = await db.ProductVariant.findByPk(variantId);
    if (!variant) throw new Error('Biến thể sản phẩm không tồn tại');

    if (cartItem) {
      // Cập nhật số lượng
      cartItem.quantity += parseInt(quantity);
      await cartItem.save();
    } else {
      // Tạo mới
      cartItem = await db.CartItem.create({
        cart_id: cart.cart_id,
        variant_id: variantId,
        quantity: quantity,
        price_at_added: variant.unique_price
      });
    }

    return cartItem;
  }

  /**
   * Cập nhật số lượng item trong giỏ hàng
   */
  async updateQuantity(cartItemId, quantity) {
    const cartItem = await db.CartItem.findByPk(cartItemId, {
      include: [
        {
          model: db.ProductVariant,
          as: 'variant',
          include: [{ model: db.Stock, as: 'stock' }]
        }
      ]
    });

    if (!cartItem) throw new Error('Không tìm thấy item trong giỏ hàng');

    // Kiểm tra tồn kho
    const stock = cartItem.variant.stock ? cartItem.variant.stock.quantity : 0;
    if (quantity > stock) {
      throw new Error(`Sản phẩm chỉ còn ${stock} món trong kho`);
    }

    cartItem.quantity = quantity;
    await cartItem.save();
    return cartItem;
  }

  /**
   * Xóa item khỏi giỏ hàng
   */
  async removeItem(cartItemId) {
    return await db.CartItem.destroy({ where: { cart_item_id: cartItemId } });
  }

  /**
   * Xóa toàn bộ giỏ hàng (sau khi thanh toán)
   */
  async clearCart(userId) {
    const cart = await db.Cart.findOne({ where: { user_id: userId } });
    if (cart) {
      await db.CartItem.destroy({ where: { cart_id: cart.cart_id } });
    }
  }
}

export default new CartService();
