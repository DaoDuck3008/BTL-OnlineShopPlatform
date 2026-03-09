import { Model } from "sequelize";

export default (sequelize, DataTypes) => {
  class Stock extends Model {
    static associate(models) {
      this.belongsTo(models.ProductVariant, {
        foreignKey: "variant_id",
        as: "variant",
      });
    }
  }
  Stock.init(
    {
      stock_id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      variant_id: DataTypes.UUID,
      quantity: DataTypes.INTEGER,
    },
    {
      sequelize,
      modelName: "Stock",
      tableName: "Stocks",
      underscored: true,
      createdAt: false,
    }
  );
  return Stock;
};
