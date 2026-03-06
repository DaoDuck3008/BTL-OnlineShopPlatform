export default {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Roles', {
      role_id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey: true,
        allowNull: false
      },
      role_name: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      role_code: {
        type: Sequelize.STRING(20),
        allowNull: false,
        unique: true
      }
    });

    await queryInterface.createTable('Categories', {
      category_id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey: true,
        allowNull: false
      },
      category_name: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      category_code: {
        type: Sequelize.STRING(20),
        allowNull: false,
        unique: true
      }
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('Categories');
    await queryInterface.dropTable('Roles');
  }
};
