export default {
  up: async (queryInterface, Sequelize) => {
    // 1. OrderItems
    await queryInterface.createTable('OrderItems', {
      order_item_id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey: true,
        allowNull: false
      },
      order_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'Orders', key: 'order_id' },
        onUpdate: 'CASCADE', onDelete: 'CASCADE'
      },
      variant_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'ProductVariants', key: 'variant_id' },
        onUpdate: 'CASCADE', onDelete: 'RESTRICT'
      },
      quantity: { type: Sequelize.INTEGER, allowNull: false },
      price_at_order: { type: Sequelize.DECIMAL(12, 2), allowNull: false }
    });

    // 2. Payments
    await queryInterface.createTable('Payments', {
      payment_id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey: true,
        allowNull: false
      },
      order_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'Orders', key: 'order_id' },
        onUpdate: 'CASCADE', onDelete: 'CASCADE'
      },
      payment_method: { type: Sequelize.STRING(20) },
      payment_status: { type: Sequelize.STRING(20) },
      payment_amount: { type: Sequelize.DECIMAL(12, 2) },
      transcation_code: { type: Sequelize.TEXT },
      payment_time: { type: Sequelize.DATE },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') }
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('Payments');
    await queryInterface.dropTable('OrderItems');
  }
};
