import { Model } from "sequelize";

export default (sequelize, DataTypes) => {
  class Employee extends Model {
    static associate(models) {
      this.belongsTo(models.User, { foreignKey: "user_id", as: "account" });
    }
  }
  Employee.init(
    {
      employee_id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      user_id: DataTypes.UUID,
      full_name: DataTypes.STRING,
      date_of_birth: DataTypes.DATE,
      phone_number: DataTypes.STRING,
      email: DataTypes.STRING,
      address: DataTypes.STRING,
      position: DataTypes.STRING,
      salary: DataTypes.DECIMAL(12, 2),
      hire_date: DataTypes.DATE,
      status: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "Employee",
      tableName: "Employees",
      underscored: true,
      timestamps: false,
    }
  );
  return Employee;
};
