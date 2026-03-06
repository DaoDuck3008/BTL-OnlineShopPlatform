import db from '../models/index.js';

class CategoryService {
  async getAllCategories(keyword = '') {
    const { Op } = db.Sequelize;
    let where = {};
    
    if (keyword) {
      where = {
        [Op.or]: [
          { category_name: { [Op.iLike]: `%${keyword}%` } },
          { category_code: { [Op.iLike]: `%${keyword}%` } }
        ]
      };
    }

    return await db.Category.findAll({
      where,
      order: [['category_name', 'ASC']]
    });
  }

  async getCategoryById(id) {
    return await db.Category.findByPk(id);
  }

  async createCategory(data) {
    const { name, code } = data;
    return await db.Category.create({
      category_name: name,
      category_code: code
    });
  }

  async updateCategory(id, data) {
    const { name, code } = data;
    return await db.Category.update(
      {
        category_name: name,
        category_code: code
      },
      {
        where: { category_id: id }
      }
    );
  }

  async deleteCategory(id) {
    const productCount = await db.Product.count({
      where: { category_id: id }
    });

    if (productCount > 0) {
      throw new Error('Không thể xóa danh mục đang có sản phẩm');
    }

    return await db.Category.destroy({
      where: { category_id: id }
    });
  }
}

export default new CategoryService();
