import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      this.belongsTo(models.Role, { foreignKey: "role_id", as: "role" });
      this.hasOne(models.Cart, { foreignKey: "user_id", as: "cart" });
      this.hasMany(models.Order, { foreignKey: "user_id", as: "orders" });
      this.hasOne(models.Employee, {
        foreignKey: "user_id",
        as: "employee_profile",
      });
    }
  }
  User.init(
    {
      user_id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      username: { type: DataTypes.TEXT, unique: true },
      password: { type: DataTypes.STRING, allowNull: false },
      full_name: DataTypes.STRING,
      role_id: DataTypes.UUID,
      status: DataTypes.STRING,
      email: { type: DataTypes.STRING, unique: true },
    },
    {
      sequelize,
      modelName: "User",
      tableName: "Users",
      timestamps: false,
      underscored: true,
      updatedAt: false,
    },
  );
  return User;
};
