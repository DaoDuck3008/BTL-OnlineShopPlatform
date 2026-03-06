import productService from '../services/product.service.js';
import posService from '../services/pos.service.js';
import categoryService from '../services/category.service.js';

const renderDashboard = (req, res) => {
  res.render('pages/admin/dashboard', { 
    title: 'Bảng điều khiển Quản trị',
    user: req.user,
    layout: 'layouts/admin'
  });
};

const renderPOS = async (req, res) => {
  try {
    const categories = await productService.getAllCategories();
    res.render('pages/admin/pos', {
      title: 'Máy POS Bán hàng',
      user: req.user,
      layout: 'layouts/admin',
      categories: categories || []
    });
  } catch (error) {
    console.error('Error rendering POS page:', error);
    req.flash('error', 'Không thể tải trang POS');
    res.redirect('/admin/dashboard');
  }
};

const searchPOSProducts = async (req, res) => {
  try {
    const { keyword, categoryId, color } = req.query;
    const products = await posService.searchProducts({ keyword, categoryId, color });
    res.json({ success: true, products });
  } catch (error) {
    console.error('[POS Controller] Error searching POS products:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const checkoutPOS = async (req, res) => {
  try {
    const orderData = req.body;
    const order = await posService.createPOSOrder(req.user.user_id, orderData);
    res.json({ success: true, order, message: 'Thanh toán thành công!' });
  } catch (error) {
    console.error('Error POS checkout:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const renderProducts = async (req, res) => {
  try {
    const { page, keyword, categoryId, status, minPrice, maxPrice } = req.query;
    
    const result = await productService.getAllProducts({
      page: page || 1,
      limit: 10,
      keyword,
      categoryId,
      status,
      minPrice: minPrice || 0,
      maxPrice: maxPrice || Number.MAX_SAFE_INTEGER
    });

    const categories = await productService.getAllCategories();

    res.render('pages/admin/product-manage', {
      title: 'Quản lý sản phẩm',
      user: req.user,
      layout: 'layouts/admin',
      products: result.products,
      pagination: {
        totalItems: result.totalItems,
        totalPages: result.totalPages,
        currentPage: result.currentPage
      },
      categories: categories || [],
      filters: {
        keyword: keyword || '',
        categoryId: categoryId || '',
        status: status || '',
        minPrice: minPrice || '',
        maxPrice: maxPrice || ''
      }
    });
  } catch (error) {
    console.error('Error rendering products page:', error);
    req.flash('error', 'Không thể tải danh sách sản phẩm');
    res.redirect('back');
  }
};

const renderCategories = async (req, res) => {
  try {
    const { keyword } = req.query;
    const categories = await categoryService.getAllCategories(keyword);
    res.render('pages/admin/categories', {
      title: 'Quản lý danh mục',
      user: req.user,
      layout: 'layouts/admin',
      categories: categories || [],
      keyword: keyword || ''
    });
  } catch (error) {
    console.error('Error rendering categories page:', error);
    req.flash('error', 'Không thể tải danh sách danh mục');
    res.redirect('/admin/dashboard');
  }
};

const renderCreateCategory = (req, res) => {
  res.render('pages/admin/category-create', {
    title: 'Thêm mới danh mục',
    user: req.user,
    layout: 'layouts/admin'
  });
};

const createCategory = async (req, res) => {
  try {
    const { name, code } = req.body;
    await categoryService.createCategory({ name, code });
    req.flash('success', 'Thêm danh mục thành công!');
    res.redirect('/admin/products/categories');
  } catch (error) {
    console.error('Error creating category:', error);
    req.flash('error', 'Lỗi khi thêm danh mục: ' + error.message);
    res.redirect('back');
  }
};

const renderEditCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await categoryService.getCategoryById(id);
    if (!category) {
      req.flash('error', 'Không tìm thấy danh mục');
      return res.redirect('/admin/products/categories');
    }
    res.render('pages/admin/category-edit', {
      title: 'Chỉnh sửa danh mục',
      user: req.user,
      layout: 'layouts/admin',
      category
    });
  } catch (error) {
    console.error('Error rendering edit category page:', error);
    res.redirect('/admin/products/categories');
  }
};

const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, code } = req.body;
    await categoryService.updateCategory(id, { name, code });
    req.flash('success', 'Cập nhật danh mục thành công!');
    res.redirect('/admin/products/categories');
  } catch (error) {
    console.error('Error updating category:', error);
    req.flash('error', 'Lỗi khi cập nhật danh mục: ' + error.message);
    res.redirect('back');
  }
};

const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    await categoryService.deleteCategory(id);
    res.json({ success: true, message: 'Xóa danh mục thành công!' });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

const renderVariants = (req, res) => {
  res.render('pages/admin/variants', {
    title: 'Quản lý biến thể',
    user: req.user,
    layout: 'layouts/admin'
  });
};



const renderUsers = (req, res) => {
  res.render('pages/admin/user-manage', {
    title: 'Quản lý người dùng',
    user: req.user,
    layout: 'layouts/admin',
    users: [] // Placeholder
  });
};

const renderCreateProduct = async (req, res) => {
  try {
    const categories = await productService.getAllCategories();
    res.render('pages/admin/product-create', {
      title: 'Thêm mới sản phẩm',
      layout: 'layouts/admin',
      categories: categories || []
    });
  } catch (error) {
    console.error('Error rendering create product page:', error);
    req.flash('error', 'Không thể tải danh sách danh mục');
    res.redirect('back');
  }
};

const createProduct = async (req, res) => {
  try {
    const { name, basePrice, categoryId, description, variants, thumbnailIndex } = req.body;
    const files = req.files || [];

    await productService.createProduct(
      { name, basePrice, categoryId, description, thumbnailIndex },
      variants,
      files
    );

    req.flash('success', 'Sản phẩm và các biến thể đã được thêm thành công!');
    res.redirect('/admin/products');
  } catch (error) {
    console.error('Error creating product:', error);
    req.flash('error', 'Có lỗi xảy ra khi tạo sản phẩm: ' + error.message);
    res.redirect('back');
  }
};

const renderProductDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await productService.getProductById(id);

    if (!product) {
      req.flash('error', 'Không tìm thấy sản phẩm');
      return res.redirect('/admin/products');
    }

    res.render('pages/admin/product-detail', {
      title: `Chi tiết: ${product.product_name}`,
      user: req.user,
      layout: 'layouts/admin',
      product
    });
  } catch (error) {
    console.error('Error rendering product detail page:', error);
    req.flash('error', 'Có lỗi xảy ra khi tải thông tin sản phẩm');
    res.redirect('/admin/products');
  }
};

const renderEditProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await productService.getProductById(id);
    const categories = await productService.getAllCategories();

    if (!product) {
      req.flash('error', 'Không tìm thấy sản phẩm');
      return res.redirect('/admin/products');
    }

    res.render('pages/admin/product-edit', {
      title: 'Chỉnh sửa sản phẩm',
      layout: 'layouts/admin',
      product,
      categories: categories || []
    });
  } catch (error) {
    console.error('Error rendering edit product page:', error);
    req.flash('error', 'Có lỗi xảy ra khi tải trang chỉnh sửa');
    res.redirect('/admin/products');
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, basePrice, categoryId, description, variants, removedImages, thumbnailUrl, thumbnailIndex } = req.body;
    const files = req.files || [];

    await productService.updateProduct(
      id,
      { name, basePrice, categoryId, description, removedImages, thumbnailUrl, thumbnailIndex },
      variants,
      files
    );

    req.flash('success', 'Cập nhật sản phẩm thành công!');
    res.redirect('/admin/products');
  } catch (error) {
    console.error('Error updating product:', error);
    req.flash('error', 'Lỗi khi cập nhật sản phẩm: ' + error.message);
    res.redirect('back');
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    await productService.deleteProduct(id);
    res.json({ success: true, message: 'Xóa sản phẩm thành công' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};



export default {
  renderDashboard,
  renderPOS,
  renderProducts,
  renderProductDetail,
  renderCreateProduct,
  renderEditProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  renderCategories,
  renderVariants,
  renderUsers,
  searchPOSProducts,
  checkoutPOS,
  renderCreateCategory,
  createCategory,
  renderEditCategory,
  updateCategory,
  deleteCategory
};


