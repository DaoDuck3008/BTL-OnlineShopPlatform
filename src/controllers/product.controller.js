import productService from "../services/product.service.js";

const listProducts = async (req, res) => {
  try {
    const {
      search,
      sort,
      page,
      category,
      minPrice,
      maxPrice,
      colors,
      available,
    } = req.query;

    // Xử lý colors: có thể là string hoặc array từ query
    const colorArray = Array.isArray(colors) ? colors : colors ? [colors] : [];

    const result = await productService.searchProducts({
      page: page || 1,
      limit: 12,
      keyword: search,
      sort: sort || "newest",
      categoryId: category,
      minPrice: minPrice ? parseFloat(minPrice) : 0,
      maxPrice: maxPrice ? parseFloat(maxPrice) : Number.MAX_SAFE_INTEGER,
      colors: colorArray,
      onlyAvailable:
        available === "true" || available === "on" || available === "1",
    });

    const categories = await productService.getAllCategories();

    const transformedProducts = result.products.map((p) => ({
      id: p.product_id,
      name: p.product_name,
      price: p.base_price,
      salePrice: p.sale_price || null,
      thumbnail:
        p.images?.find((img) => img.is_thumbnail)?.image_url ||
        p.images?.[0]?.image_url,
      isNew: new Date() - new Date(p.created_at) < 7 * 24 * 60 * 60 * 1000,
      categoryId: p.category_id,
      status: p.status,
    }));

    res.render("pages/product-listing", {
      title: "Tất cả sản phẩm",
      products: transformedProducts,
      categories: categories,
      totalPages: result.totalPages,
      currentPage: result.currentPage,
      query: {
        ...req.query,
        colors: colorArray,
      },
    });
  } catch (error) {
    console.error("Error in listProducts:", error);
    res
      .status(500)
      .render("pages/error", { message: "Có lỗi xảy ra khi tải sản phẩm" });
  }
};

const getProductDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await productService.getProductById(id);

    if (!product) {
      return res
        .status(404)
        .render("pages/error", { message: "Sản phẩm không tồn tại" });
    }

    // Format tiền tệ VNĐ
    const formatVND = (amount) => {
      return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
      }).format(amount);
    };

    // Chuẩn bị dữ liệu cho View
    const productPlain = product.get({ plain: true });

    // Gom nhóm các màu và size từ variants
    const colors = productPlain.variants.reduce((acc, v) => {
      if (!acc.find(c => c.name === v.color)) {
        acc.push({ name: v.color, code: v.color_code || '#000000' });
      }
      return acc;
    }, []);
    
    const sizes = [...new Set(productPlain.variants.map(v => v.size))];


    // Thumbnail chính
    const mainThumbnail =
      productPlain.images?.find((img) => img.is_thumbnail)?.image_url ||
      productPlain.images?.[0]?.image_url;

    res.render("pages/product-detail", {
      title: productPlain.product_name,
      product: productPlain,

      colors,
      sizes,
      mainThumbnail,
      formatVND,
      // Hard-coded reviews
      reviews: {
        average: 4.5,
        total: 42,
      },
    });
  } catch (error) {
    console.error("Error in getProductDetail:", error);
    res
      .status(500)
      .render("pages/error", {
        message: "Có lỗi xảy ra khi tải chi tiết sản phẩm",
      });
  }
};

export default {
  listProducts,
  getProductDetail,
};
