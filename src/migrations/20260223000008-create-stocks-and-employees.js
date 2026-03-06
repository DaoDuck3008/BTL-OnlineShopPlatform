export default {
  up: async (queryInterface, Sequelize) => {
    // 1. Stocks
    await queryInterface.createTable('Stocks', {
      stock_id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey: true,
        allowNull: false
      },
      variant_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'ProductVariants', key: 'variant_id' },
        onUpdate: 'CASCADE', onDelete: 'CASCADE'
      },
      quantity: { type: Sequelize.INTEGER, defaultValue: 0 },
      updated_at: { type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') }
    });

    // 2. Employees
    await queryInterface.createTable('Employees', {
      employee_id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey: true,
        allowNull: false
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'Users', key: 'user_id' },
        onUpdate: 'CASCADE', onDelete: 'CASCADE'
      },
      full_name: { type: Sequelize.STRING(255), allowNull: false },
      date_of_birth: { type: Sequelize.DATE },
      phone_number: { type: Sequelize.STRING(11) },
      email: { type: Sequelize.STRING(255) },
      address: { type: Sequelize.STRING(255) },
      position: { type: Sequelize.STRING(255) },
      salary: { type: Sequelize.DECIMAL(12, 2) },
      hire_date: { type: Sequelize.DATE },
      status: { type: Sequelize.STRING(20), defaultValue: 'active' }
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('Employees');
    await queryInterface.dropTable('Stocks');
  }
};
