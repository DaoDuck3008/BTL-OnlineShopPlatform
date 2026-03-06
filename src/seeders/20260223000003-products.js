export default {
  up: async (queryInterface, Sequelize) => {
    // 1. Products
    await queryInterface.bulkInsert('Products', [
      {
        product_id: '111ebc99-9c0b-4ef8-bb6d-6bb9bd380a01',
        category_id: 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33', // Áo Nam
        product_name: 'Áo thun Cotton Basic',
        base_price: 250000,
        description: 'Chất liệu vải cotton thoáng mát, bền đẹp.',
        status: 'available',
        created_at: new Date(),
        updated_at: new Date()
      }
    ]);

    // 2. Variants (ví dụ Size M và L)
    await queryInterface.bulkInsert('ProductVariants', [
      {
        variant_id: '222ebc99-9c0b-4ef8-bb6d-6bb9bd380a01',
        product_id: '111ebc99-9c0b-4ef8-bb6d-6bb9bd380a01',
        quantity: 100,
        unique_price: 250000,
        updated_at: new Date()
      },
      {
        variant_id: '222ebc99-9c0b-4ef8-bb6d-6bb9bd380a02',
        product_id: '111ebc99-9c0b-4ef8-bb6d-6bb9bd380a01',
        quantity: 50,
        unique_price: 270000, // Size L đắt hơn chút
        updated_at: new Date()
      }
    ]);

    // 3. Stocks
    await queryInterface.bulkInsert('Stocks', [
      {
        stock_id: '333ebc99-9c0b-4ef8-bb6d-6bb9bd380a01',
        variant_id: '222ebc99-9c0b-4ef8-bb6d-6bb9bd380a01',
        quantity: 100,
        updated_at: new Date()
      },
      {
        stock_id: '333ebc99-9c0b-4ef8-bb6d-6bb9bd380a02',
        variant_id: '222ebc99-9c0b-4ef8-bb6d-6bb9bd380a02',
        quantity: 50,
        updated_at: new Date()
      }
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Stocks', null, {});
    await queryInterface.bulkDelete('ProductVariants', null, {});
    await queryInterface.bulkDelete('Products', null, {});
  }
};
