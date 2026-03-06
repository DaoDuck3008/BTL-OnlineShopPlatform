import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

export default {
  up: async (queryInterface, Sequelize) => {
    const hashedPassword = await bcrypt.hash('123456', 10);
    const adminRoleId = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';

    // Data for Users
    const users = [
      {
        user_id: uuidv4(),
        username: 'nv_an',
        password: hashedPassword,
        full_name: 'Nguyễn Văn An',
        email: 'an.nv@fashion.com',
        role_id: adminRoleId,
        status: 'active',
      },
      {
        user_id: uuidv4(),
        username: 'nv_binh',
        password: hashedPassword,
        full_name: 'Trần Thị Bình',
        email: 'binh.tt@fashion.com',
        role_id: adminRoleId,
        status: 'active',
      },
      {
        user_id: uuidv4(),
        username: 'nv_cuong',
        password: hashedPassword,
        full_name: 'Lê Văn Cường',
        email: 'cuong.lv@fashion.com',
        role_id: adminRoleId,
        status: 'active',
      }
    ];

    await queryInterface.bulkInsert('Users', users);

    // Data for Employees - linking to the users just created
    const employees = [
      {
        employee_id: uuidv4(),
        user_id: users[0].user_id,
        full_name: users[0].full_name,
        date_of_birth: new Date('1990-05-15'),
        phone_number: '0901234567',
        email: users[0].email,
        address: '123 Đường ABC, Quận 1, TP.HCM',
        position: 'Quản lý cửa hàng',
        salary: 20000000,
        hire_date: new Date('2021-01-10'),
        status: 'active',
      },
      {
        employee_id: uuidv4(),
        user_id: users[1].user_id,
        full_name: users[1].full_name,
        date_of_birth: new Date('1995-08-20'),
        phone_number: '0902345678',
        email: users[1].email,
        address: '456 Đường XYZ, Quận 7, TP.HCM',
        position: 'Nhân viên bán hàng',
        salary: 8000000,
        hire_date: new Date('2022-03-15'),
        status: 'active',
      },
      {
        employee_id: uuidv4(),
        user_id: users[2].user_id,
        full_name: users[2].full_name,
        date_of_birth: new Date('1998-12-10'),
        phone_number: '0903456789',
        email: users[2].email,
        address: '789 Đường LMN, Quận Bình Thạnh, TP.HCM',
        position: 'Nhân viên bán hàng',
        salary: 7500000,
        hire_date: new Date('2023-06-01'),
        status: 'active',
      }
    ];

    await queryInterface.bulkInsert('Employees', employees);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Employees', null, {});
    await queryInterface.bulkDelete('Users', {
      username: ['nv_an', 'nv_binh', 'nv_cuong']
    }, {});
  }
};
