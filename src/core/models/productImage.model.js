import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class ProductImage extends Model {
    static associate(models) {
      this.belongsTo(models.Product, {
        foreignKey: "product_id",
        as: "product",
      });
    }
  }
  ProductImage.init(
    {
      image_id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      product_id: DataTypes.UUID,
      image_url: DataTypes.STRING,
      is_thumbnail: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
    },
    {
      sequelize,
      modelName: "ProductImage",
      tableName: "ProductImages",
      underscored: true,
    },
  );
  return ProductImage;
};
