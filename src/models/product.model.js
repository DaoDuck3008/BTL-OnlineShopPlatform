import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class Product extends Model {
    static associate(models) {
      this.belongsTo(models.Category, {
        foreignKey: "category_id",
        as: "category",
      });
      this.hasMany(models.ProductVariant, {
        foreignKey: "product_id",
        as: "variants",
      });
      this.hasMany(models.ProductImage, {
        foreignKey: "product_id",
        as: "images",
      });
    }
  }
  Product.init(
    {
      product_id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      category_id: DataTypes.UUID,
      product_name: DataTypes.STRING,
      base_price: DataTypes.DECIMAL(12, 2),
      description: DataTypes.TEXT,
      status: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "Product",
      tableName: "Products",
      underscored: true,
    },
  );
  return Product;
};
