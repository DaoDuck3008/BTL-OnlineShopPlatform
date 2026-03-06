import { Model } from "sequelize";

export default (sequelize, DataTypes) => {
  class OrderItem extends Model {
    static associate(models) {
      this.belongsTo(models.Order, { foreignKey: "order_id", as: "order" });
      this.belongsTo(models.ProductVariant, {
        foreignKey: "variant_id",
        as: "variant",
      });
    }
  }
  OrderItem.init(
    {
      order_item_id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      order_id: DataTypes.UUID,
      variant_id: DataTypes.UUID,
      quantity: DataTypes.INTEGER,
      price_at_order: DataTypes.DECIMAL(12, 2),
    },
    {
      sequelize,
      modelName: "OrderItem",
      tableName: "OrderItems",
      underscored: true,
      timestamps: true,
      paranoid: true,
    }
  );
  return OrderItem;
};
