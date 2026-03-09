import { Model } from "sequelize";

export default (sequelize, DataTypes) => {
  class CartItem extends Model {
    static associate(models) {
      this.belongsTo(models.Cart, { foreignKey: "cart_id", as: "cart" });
      this.belongsTo(models.ProductVariant, {
        foreignKey: "variant_id",
        as: "variant",
      });
    }
  }
  CartItem.init(
    {
      cart_item_id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      cart_id: DataTypes.UUID,
      variant_id: DataTypes.UUID,
      quantity: DataTypes.INTEGER,
      price_at_added: DataTypes.DECIMAL(12, 2),
    },
    {
      sequelize,
      modelName: "CartItem",
      tableName: "CartItems",
      underscored: true,
    }
  );
  return CartItem;
};
