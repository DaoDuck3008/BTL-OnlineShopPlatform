import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class Cart extends Model {
    static associate(models) {
      this.belongsTo(models.User, { foreignKey: "user_id", as: "user" });
      this.hasMany(models.CartItem, { foreignKey: "cart_id", as: "items" });
    }
  }
  Cart.init(
    {
      cart_id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      user_id: DataTypes.UUID,
    },
    {
      sequelize,
      modelName: "Cart",
      tableName: "Carts",
      underscored: true,
    },
  );
  return Cart;
};
