import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import db from '../../core/models/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class ProductService {
  /**
   * Tạo sản phẩm mới kèm theo ảnh và biến thể
   * @param {Object} productData - Dữ liệu cơ bản sản phẩm
   * @param {Array} variants - Dữ liệu các biến thể (màu sắc, kích cỡ)
   * @param {Array} files - Danh sách file buffer từ multer
   */
  async createProduct(productData, variants, files = []) {
    const transaction = await db.sequelize.transaction();
    try {
      const { name, basePrice, categoryId, description, thumbnailIndex } = productData;
      const targetThumbnailIdx = parseInt(thumbnailIndex) || 0;

      // 1. Tạo Product chính
      const product = await db.Product.create({
        product_name: name,
        base_price: basePrice,
        category_id: categoryId,
        description: description,
        status: 'available'
      }, { transaction });

      // 2. Xử lý Ảnh tổng quát (album)
      const albumFiles = files.filter(f => f.fieldname === 'album');
      const productImagesPath = path.join(__dirname, '../../public/uploads/product-images');
      await fs.mkdir(productImagesPath, { recursive: true });

      for (let i = 0; i < albumFiles.length; i++) {
        const file = albumFiles[i];
        const fileName = `prod-${Date.now()}-${i}${path.extname(file.originalname)}`;
        const filePath = path.join(productImagesPath, fileName);
        
        await fs.writeFile(filePath, file.buffer);
        
        await db.ProductImage.create({
          product_id: product.product_id,
          image_url: `/uploads/product-images/${fileName}`,
          is_thumbnail: i === targetThumbnailIdx
        }, { transaction });
      }

      // 3. Xử lý các Biến thể
      const variantList = Array.isArray(variants) ? variants : (variants ? [variants] : []);
      
      if (variantList.length > 0) {
        const variantImagesPath = path.join(__dirname, '../../public/uploads/product-variants');
        await fs.mkdir(variantImagesPath, { recursive: true });

        for (let i = 0; i < variantList.length; i++) {
          const variantData = variantList[i];
          if (!variantData) continue; 


          const colorName = variantData.color;


          
          // Tìm file ảnh ứng với biến thể này
          const variantImageFile = files.find(f => f.fieldname === `variant_images_${i + 1}`);
          let variantImageUrl = null;

          if (variantImageFile) {
            const fileName = `var-${Date.now()}-${i}${path.extname(variantImageFile.originalname)}`;
            const filePath = path.join(variantImagesPath, fileName);
            await fs.writeFile(filePath, variantImageFile.buffer);
            variantImageUrl = `/uploads/product-variants/${fileName}`;
          }

          // Tạo các ProductVariant ứng với mỗi Size
          if (variantData.sizes) {
            const sizesKeys = Object.keys(variantData.sizes);
            for (const sizeKey of sizesKeys) {
              const sizeData = variantData.sizes[sizeKey];
              
              const variant = await db.ProductVariant.create({
                product_id: product.product_id,
                color: colorName,
                color_code: variantData.color_code || '#000000',
                size: sizeData.name,
                image: variantImageUrl,
                unique_price: sizeData.price || variantData.price || basePrice
              }, { transaction });

              // Tạo bản ghi Stock
              await db.Stock.create({
                variant_id: variant.variant_id,
                quantity: sizeData.stock || 0
              }, { transaction });
            }
          }
        }
      }

      await transaction.commit();
      return product;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async updateProduct(productId, productData, variants, files = []) {
    const transaction = await db.sequelize.transaction();
    try {
      const { name, basePrice, categoryId, description } = productData;

      // 1. Cập nhật thông tin cơ bản của Product
      await db.Product.update({
        product_name: name,
        base_price: basePrice,
        category_id: categoryId,
        description: description
      }, { 
        where: { product_id: productId },
        transaction 
      });

      const product = await db.Product.findByPk(productId, { transaction });

    // 2. Xử lý Ảnh album (Hợp nhất ảnh cũ giữ lại và ảnh mới upload)
    const { removedImages, thumbnailUrl, thumbnailIndex } = productData;
    const newAlbumFiles = files.filter(f => f.fieldname === 'album');

    if ((removedImages && removedImages.length > 0) || newAlbumFiles.length > 0 || thumbnailUrl || thumbnailIndex) {
      // Tìm tất cả ảnh hiện tại
      const allOldImages = await db.ProductImage.findAll({ where: { product_id: productId }, transaction });
      
      // Danh sách ảnh được giữ lại
      const keptImages = allOldImages.filter(img => !removedImages || !removedImages.includes(img.image_url));

      // Xóa file vật lý của các ảnh bị loại bỏ
      if (removedImages) {
        for (const url of removedImages) {
          const fullPath = path.join(__dirname, '../../public', url);
          try { await fs.unlink(fullPath); } catch (e) { console.warn('Không thể xóa file album:', fullPath); }
        }
      }

      // Xóa toàn bộ record ảnh cũ trong DB để re-create
      await db.ProductImage.destroy({ where: { product_id: productId }, transaction });

      const finalImages = [];

      // Thêm các ảnh cũ được giữ lại vào danh sách mới
      keptImages.forEach(img => {
        finalImages.push({
          image_url: img.image_url,
          is_thumbnail: img.image_url === thumbnailUrl // Nếu url trùng với thumbnail được chọn
        });
      });

      // Lưu và thêm các ảnh mới upload
      const productImagesPath = path.join(__dirname, '../../public/uploads/product-images');
      await fs.mkdir(productImagesPath, { recursive: true });

      const targetNewThumbIdx = parseInt(thumbnailIndex);

      for (let i = 0; i < newAlbumFiles.length; i++) {
        const file = newAlbumFiles[i];
        const fileName = `prod-${Date.now()}-${i}${path.extname(file.originalname)}`;
        const filePath = path.join(productImagesPath, fileName);
        await fs.writeFile(filePath, file.buffer);
        
        finalImages.push({
          image_url: `/uploads/product-images/${fileName}`,
          is_thumbnail: i === targetNewThumbIdx // Nếu index này được chọn làm thumbnail
        });
      }

      // Nếu KHÔNG có ảnh nào được set làm thumbnail, mặc định lấy cái đầu tiên
      const hasThumbnail = finalImages.some(img => img.is_thumbnail);
      if (!hasThumbnail && finalImages.length > 0) {
        finalImages[0].is_thumbnail = true;
      }

      // Tạo lại các record trong DB
      for (let i = 0; i < finalImages.length; i++) {
        await db.ProductImage.create({
          product_id: productId,
          image_url: finalImages[i].image_url,
          is_thumbnail: finalImages[i].is_thumbnail
        }, { transaction });
      }
    }

      // 3. Xử lý Biến thể (Xóa toàn bộ cũ và tạo mới)
      // USER yêu cầu: "Đối với phần cập nhật ảnh hãy cứ xóa cũ và sau đó thêm ảnh mới lên"
      
      const oldVariants = await db.ProductVariant.findAll({ where: { product_id: productId }, transaction });
      const variantList = Array.isArray(variants) ? variants : (variants ? [variants] : []);
      
      // Thu thập các ảnh biến thể đang được giữ lại (current_image)
      const keptVariantImages = variantList.map(v => v.current_image).filter(Boolean);

      // Xóa file ảnh biến thể cũ (nhưng chỉ xóa nếu nó không nằm trong danh sách keptVariantImages)
      for (const v of oldVariants) {
        if (v.image && !keptVariantImages.includes(v.image)) {
          const fullPath = path.join(__dirname, '../../public', v.image);
          try { await fs.unlink(fullPath); } catch (e) { console.warn('Không thể xóa file biến thể:', fullPath); }
        }
        // Luôn xóa Stock record cũ tương ứng
        await db.Stock.destroy({ where: { variant_id: v.variant_id }, transaction });
      }
      
      // Xóa records Biến thể cũ
      await db.ProductVariant.destroy({ where: { product_id: productId }, transaction });

      // Tạo các Biến thể mới
      if (variantList.length > 0) {
        const variantImagesPath = path.join(__dirname, '../../public/uploads/product-variants');
        await fs.mkdir(variantImagesPath, { recursive: true });

        for (let i = 0; i < variantList.length; i++) {
          const variantData = variantList[i];
          if (!variantData) continue;

          const colorName = variantData.color;
          const colorPrice = variantData.price;

          // Tìm file ảnh mới cho biến thể (nếu có upload)
          const variantImageFile = files.find(f => f.fieldname === `variant_images_${i + 1}`);
          let variantImageUrl = null;

          if (variantImageFile) {
            const fileName = `var-${Date.now()}-${i}${path.extname(variantImageFile.originalname)}`;
            const filePath = path.join(variantImagesPath, fileName);
            await fs.writeFile(filePath, variantImageFile.buffer);
            variantImageUrl = `/uploads/product-variants/${fileName}`;
          } else {
            // Nếu không upload ảnh mới, giữ lại ảnh hiện tại gửi từ view
            variantImageUrl = variantData.current_image || null;
          }

          if (variantData.sizes) {
            const sizesKeys = Object.keys(variantData.sizes);
            for (const sizeKey of sizesKeys) {
              const sizeData = variantData.sizes[sizeKey];
              
              const variant = await db.ProductVariant.create({
                product_id: productId,
                color: colorName,
                color_code: variantData.color_code || '#000000',
                size: sizeData.name,
                image: variantImageUrl,
                unique_price: sizeData.price || colorPrice || basePrice
              }, { transaction });

              await db.Stock.create({
                variant_id: variant.variant_id,
                quantity: sizeData.stock || 0
              }, { transaction });
            }
          }
        }
      }

      await transaction.commit();
      return product;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * Lấy tất cả danh mục
   */
  async getAllCategories() {
    return await db.Category.findAll();
  }

  /**
   * Lấy danh sách sản phẩm có phân trang và bộ lọc
   */
  async getAllProducts(query = {}) {
    const { 
      page = 1, 
      limit = 10, 
      keyword = '', 
      categoryId = '', 
      status = '',
      minPrice = 0, 
      maxPrice = Number.MAX_SAFE_INTEGER 
    } = query;

    const offset = (page - 1) * limit;
    const { Op } = db.Sequelize;

    // Build where clause
    const where = {};
    if (keyword) {
      where.product_name = { [Op.iLike]: `%${keyword}%` };
    }
    if (categoryId) {
      where.category_id = categoryId;
    }
    if (status) {
      where.status = status;
    }
    
    // Filter by price (base_price)
    where.base_price = {
      [Op.between]: [minPrice, maxPrice]
    };

    const { count, rows } = await db.Product.findAndCountAll({
      where,
      include: [
        { model: db.Category, as: 'category' },
        { model: db.ProductImage, as: 'images' },
        { 
          model: db.ProductVariant, 
          as: 'variants',
          include: [
            {
              model: db.Stock,
              as: 'stock'
            }
          ]
        }

      ],
      distinct: true, // Important when using includes
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    return {
      products: rows,
      totalItems: count,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page)
    };
  }
  /**
   * Lấy chi tiết một sản phẩm theo ID
   */
  async getProductById(productId) {
    return await db.Product.findByPk(productId, {
      include: [
        {
          model: db.Category,
          as: 'category'
        },
        {
          model: db.ProductImage,
          as: 'images'
        },
        {
          model: db.ProductVariant,
          as: 'variants',
          include: [
            {
              model: db.Stock,
              as: 'stock'
            }
          ]
        }
      ]
    });
  }

  /**
   * Xóa sản phẩm và các dữ liệu liên quan
   */
  async deleteProduct(productId) {
    const transaction = await db.sequelize.transaction();
    try {
      // 1. Lấy thông tin chi tiết các ảnh để xóa file vật lý
      const images = await db.ProductImage.findAll({ where: { product_id: productId } });
      const variants = await db.ProductVariant.findAll({ where: { product_id: productId } });

      // 2. Xóa file vật lý trong folder uploads
      // Xóa ảnh trong album
      for (const img of images) {
        if (img.image_url) {
          const fullPath = path.join(__dirname, '../../public', img.image_url);
          try { await fs.unlink(fullPath); } catch (e) { console.warn('Không thể xóa file album:', fullPath); }
        }
      }

      // Xóa ảnh của các biến thể
      const variantImages = [...new Set(variants.map(v => v.image).filter(Boolean))];
      for (const imgPath of variantImages) {
        const fullPath = path.join(__dirname, '../../public', imgPath);
        try { await fs.unlink(fullPath); } catch (e) { console.warn('Không thể xóa file biến thể:', fullPath); }
      }

      // 3. Xóa các bản ghi trong database (theo thứ tự để tránh lỗi ràng buộc)
      for (const variant of variants) {
        await db.Stock.destroy({ where: { variant_id: variant.variant_id }, transaction });
      }
      await db.ProductVariant.destroy({ where: { product_id: productId }, transaction });
      await db.ProductImage.destroy({ where: { product_id: productId }, transaction });
      
      const result = await db.Product.destroy({ where: { product_id: productId }, transaction });

      await transaction.commit();
      return result;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * Tìm kiếm sản phẩm theo từ khóa và phân trang
   */
  /**
   * Tìm kiếm sản phẩm theo từ khóa và phân trang
   */
  async searchProducts(query = {}) {
    const { 
      page = 1, 
      limit = 12, 
      keyword = '',
      sort = 'newest',
      categoryId = '',
      minPrice = 0,
      maxPrice = Number.MAX_SAFE_INTEGER,
      colors = [], // Mảng các tên màu
      onlyAvailable = false
    } = query;

    const offset = (page - 1) * limit;
    const { Op } = db.Sequelize;

    const where = {};
    if (keyword) {
      where.product_name = { [Op.iLike]: `%${keyword}%` };
    }
    if (categoryId) {
      where.category_id = Array.isArray(categoryId) ? { [Op.in]: categoryId } : categoryId;
    }
    if (minPrice || maxPrice !== Number.MAX_SAFE_INTEGER) {
      where.base_price = { [Op.between]: [minPrice, maxPrice] };
    }
    if (onlyAvailable) {
      where.status = 'available';
    } else {
      where.status = { [Op.in]: ['available', 'out_of_stock'] };
    }

    const variantWhere = {};
    if (colors && colors.length > 0) {
      // Tìm iLike cho mỗi màu trong mảng
      variantWhere.color = {
        [Op.or]: colors.map(c => ({ [Op.iLike]: `%${c}%` }))
      };
    }

    let order = [['created_at', 'DESC']];
    if (sort === 'price-asc') order = [['base_price', 'ASC']];
    if (sort === 'price-desc') order = [['base_price', 'DESC']];

    const { count, rows } = await db.Product.findAndCountAll({
      where,
      include: [
        { model: db.Category, as: 'category' },
        { model: db.ProductImage, as: 'images' },
        { 
          model: db.ProductVariant, 
          as: 'variants',
          where: Object.keys(variantWhere).length > 0 ? variantWhere : undefined,
          required: Object.keys(variantWhere).length > 0 // Chỉ lấy sản phẩm có ít nhất 1 variant khớp nếu có lọc màu
        }
      ],
      distinct: true,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order
    });

    return {
      products: rows,
      totalItems: count,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page)
    };
  }
}

export default new ProductService();
