import { v4 as uuidv4 } from 'uuid';

export default {
  up: async (queryInterface, Sequelize) => {
    // Thêm Roles
    await queryInterface.bulkInsert('Roles', [
      {
        role_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', // UUID cố định cho Admin
        role_name: 'Administrator',
        role_code: 'ADMIN'
      },
      {
        role_id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', // UUID cố định cho Customer
        role_name: 'Customer',
        role_code: 'CUSTOMER'
      }
    ]);

    // Thêm Categories
    await queryInterface.bulkInsert('Categories', [
      {
        category_id: 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33',
        category_name: 'Áo Nam',
        category_code: 'AO_NAM'
      },
      {
        category_id: 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
        category_name: 'Quần Nam',
        category_code: 'QUAN_NAM'
      },
      {
        category_id: 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380a55',
        category_name: 'Phụ kiện',
        category_code: 'PHU_KIEN'
      }
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Categories', null, {});
    await queryInterface.bulkDelete('Roles', null, {});
  }
};
