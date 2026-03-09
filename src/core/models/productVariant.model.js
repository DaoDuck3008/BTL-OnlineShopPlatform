import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class ProductVariant extends Model {
    static associate(models) {
      this.belongsTo(models.Product, {
        foreignKey: "product_id",
        as: "product",
      });
      this.hasOne(models.Stock, { foreignKey: "variant_id", as: "stock" });
      this.hasMany(models.CartItem, {
        foreignKey: "variant_id",
        as: "cart_items",
      });
      this.hasMany(models.OrderItem, {
        foreignKey: "variant_id",
        as: "order_items",
      });
    }
  }
  ProductVariant.init(
    {
      variant_id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      product_id: DataTypes.UUID,
      color: DataTypes.STRING,
      color_code: DataTypes.STRING,
      size: DataTypes.STRING,

      image: DataTypes.STRING,
      unique_price: DataTypes.DECIMAL(12, 2),

    },
    {
      sequelize,
      modelName: "ProductVariant",
      tableName: "ProductVariants",
      underscored: true,
      createdAt: false,
    },
  );
  return ProductVariant;
};
