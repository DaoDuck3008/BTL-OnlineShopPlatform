import { Model } from "sequelize";

export default (sequelize, DataTypes) => {
  class Payment extends Model {
    static associate(models) {
      this.belongsTo(models.Order, { foreignKey: "order_id", as: "order" });
    }
  }
  Payment.init(
    {
      payment_id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      order_id: DataTypes.UUID,
      payment_method: DataTypes.STRING,
      payment_status: DataTypes.STRING,
      payment_amount: DataTypes.DECIMAL(12, 2),
      transcation_code: DataTypes.TEXT,
      payment_time: DataTypes.DATE,
    },
    {
      sequelize,
      modelName: "Payment",
      tableName: "Payments",
      underscored: true,
      timestamps: true,
      paranoid: true,
    }
  );
  return Payment;
};
