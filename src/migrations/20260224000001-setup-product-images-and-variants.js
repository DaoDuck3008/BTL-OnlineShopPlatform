export default {
  up: async (queryInterface, Sequelize) => {
    // 1. Kiểm tra và tạo bảng ProductImages
    try {
      await queryInterface.describeTable('ProductImages');
      console.log('Table ProductImages already exists');
    } catch (e) {
      await queryInterface.createTable('ProductImages', {
        image_id: {
          type: Sequelize.UUID,
          defaultValue: Sequelize.literal('gen_random_uuid()'),
          primaryKey: true,
          allowNull: false
        },
        product_id: {
          type: Sequelize.UUID,
          allowNull: false,
          references: {
            model: 'Products',
            key: 'product_id'
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE'
        },
        image_url: {
          type: Sequelize.STRING,
          allowNull: false
        },
        is_thumbnail: {
          type: Sequelize.BOOLEAN,
          defaultValue: false
        },
        created_at: {
          allowNull: false,
          type: Sequelize.DATE,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
        },
        updated_at: {
          allowNull: false,
          type: Sequelize.DATE,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
        }
      });
      console.log('Table ProductImages created');
    }

    // 2. Thêm cột vào bảng ProductVariants
    const tableInfo = await queryInterface.describeTable('ProductVariants');
    if (!tableInfo.image) {
      await queryInterface.addColumn('ProductVariants', 'image', {
        type: Sequelize.STRING,
        allowNull: true
      });
      console.log('Column image added to ProductVariants');
    }
    if (!tableInfo.color) {
      await queryInterface.addColumn('ProductVariants', 'color', {
        type: Sequelize.STRING,
        allowNull: true
      });
      console.log('Column color added to ProductVariants');
    }
    if (!tableInfo.size) {
      await queryInterface.addColumn('ProductVariants', 'size', {
        type: Sequelize.STRING,
        allowNull: true
      });
      console.log('Column size added to ProductVariants');
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Không làm gì để tránh xóa vầm dữ liệu nếu migrate lỗi
  }
};
