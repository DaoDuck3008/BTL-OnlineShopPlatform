import bcrypt from 'bcrypt';

export default {
  up: async (queryInterface, Sequelize) => {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    await queryInterface.bulkInsert('Users', [
      {
        user_id: 'f0eebc99-9c0b-4ef8-bb6d-6bb9bd380a66',
        username: 'admin',
        password: hashedPassword,
        full_name: 'Hệ thống Quản trị',
        email: 'admin@clothingshop.com',
        role_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', // Link to ADMIN Role
        status: 'active',
        created_at: new Date()
      }
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Users', { username: 'admin' }, {});
  }
};
