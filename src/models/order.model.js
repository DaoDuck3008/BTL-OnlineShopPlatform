import { Model } from "sequelize";

export default (sequelize, DataTypes) => {
  class Order extends Model {
    static associate(models) {
      this.belongsTo(models.User, { foreignKey: "user_id", as: "user" });
      this.hasMany(models.OrderItem, { foreignKey: "order_id", as: "items" });
      this.hasOne(models.Payment, { foreignKey: "order_id", as: "payment" });
    }
  }
  Order.init(
    {
      order_id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      order_code: {
        type: DataTypes.STRING(20),
        unique: true,
        allowNull: false,
      },
      order_type: DataTypes.STRING,
      order_date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      status: DataTypes.STRING,
      total_amount: DataTypes.DECIMAL(12, 2),
      user_id: DataTypes.UUID,
      customer_name: DataTypes.STRING,
      customer_phone_number: DataTypes.STRING,
      customer_email: DataTypes.STRING,
      customer_address: DataTypes.TEXT,
      province_code: DataTypes.INTEGER,
      ward_code: DataTypes.INTEGER,
    },
    {
      sequelize,
      modelName: "Order",
      tableName: "Orders",
      underscored: true,
      timestamps: true,
      paranoid: true,
    }
  );
  return Order;
};
