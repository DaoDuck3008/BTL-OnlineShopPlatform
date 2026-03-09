import db from '../../core/models/index.js';
import { Op } from 'sequelize';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcrypt';

const { Employee, User } = db;

const createEmployee = async (data) => {
  const transaction = await db.sequelize.transaction();
  try {
    const { username, password, email, full_name } = data;

    // Check if user already exists
    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) throw new Error('Tên đăng nhập đã tồn tại');

    // Check if email already exists
    const existingEmail = await User.findOne({ where: { email } });
    if (existingEmail) throw new Error('Email này đã được sử dụng');

    // Check if phone number already exists
    const existingPhone = await Employee.findOne({ where: { phone_number: data.phone_number } });
    if (existingPhone) throw new Error('Số điện thoại này đã được sử dụng');

    // Hash password (default: 123456)
    const hashedPassword = await bcrypt.hash(password || '123456', 10);

    // 1. Create User
    const userRole = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'; // Admin role ID for employee by default
    const user = await User.create({
      user_id: uuidv4(),
      username,
      password: hashedPassword,
      full_name,
      email,
      role_id: userRole,
      status: 'active'
    }, { transaction });

    // 2. Create Employee
    const employee = await Employee.create({
      employee_id: uuidv4(),
      user_id: user.user_id,
      full_name,
      email,
      phone_number: data.phone_number,
      date_of_birth: data.date_of_birth,
      address: data.address,
      position: data.position,
      salary: data.salary,
      hire_date: new Date(),
      status: 'active'
    }, { transaction });

    await transaction.commit();
    return employee;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const getAllEmployees = async ({ page = 1, limit = 10, keyword = '', status = '' }) => {
  try {
    const offset = (page - 1) * limit;
    const where = {};

    if (keyword) {
      where[Op.or] = [
        { full_name: { [Op.like]: `%${keyword}%` } },
        { email: { [Op.like]: `%${keyword}%` } },
        { phone_number: { [Op.like]: `%${keyword}%` } },
      ];
    }

    if (status) {
      where.status = status;
    }

    const { count, rows } = await Employee.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['hire_date', 'DESC']],
      include: [
        {
          model: User,
          as: 'account',
          attributes: ['username', 'role_id']
        }
      ]
    });

    return {
      employees: rows,
      totalItems: count,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
    };
  } catch (error) {
    throw error;
  }
};

const getEmployeeById = async (id) => {
  try {
    return await Employee.findByPk(id, {
      include: [
        {
          model: User,
          as: 'account',
          attributes: ['user_id', 'username', 'role_id']
        }
      ]
    });
  } catch (error) {
    throw error;
  }
};

const updateEmployee = async (id, data) => {
  const transaction = await db.sequelize.transaction();
  try {
    const employee = await Employee.findByPk(id);
    if (!employee) throw new Error('Không tìm thấy nhân viên');

    // Check if new email is taken by others
    if (data.email && data.email !== employee.email) {
      const emailExists = await User.findOne({ where: { email: data.email, user_id: { [Op.ne]: employee.user_id } } });
      if (emailExists) throw new Error('Email này đã được sử dụng bởi người khác');
    }

    // Check if new phone is taken by others
    if (data.phone_number && data.phone_number !== employee.phone_number) {
      const phoneExists = await Employee.findOne({ where: { phone_number: data.phone_number, employee_id: { [Op.ne]: id } } });
      if (phoneExists) throw new Error('Số điện thoại này đã được sử dụng bởi người khác');
    }

    // Check if new username is taken by others
    if (data.username) {
      const usernameExists = await User.findOne({ where: { username: data.username, user_id: { [Op.ne]: employee.user_id } } });
      if (usernameExists) throw new Error('Tên đăng nhập này đã được sử dụng bởi người khác');
    }

    // Update Employee details
    await employee.update(data, { transaction });

    // Update associated User details if provided
    if (data.username || data.role_id) {
      const user = await User.findByPk(employee.user_id);
      if (user) {
        await user.update({
          username: data.username || user.username,
          role_id: data.role_id || user.role_id,
          full_name: data.full_name || user.full_name,
          email: data.email || user.email,
        }, { transaction });
      }
    }

    await transaction.commit();
    return employee;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const deleteEmployee = async (id) => {
  const transaction = await db.sequelize.transaction();
  try {
    const employee = await Employee.findByPk(id);
    if (!employee) throw new Error('Không tìm thấy nhân viên');

    const userId = employee.user_id;

    // Hard delete Employee
    await employee.destroy({ transaction });

    // Hard delete associated User account if exists
    if (userId) {
      await User.destroy({ where: { user_id: userId }, transaction });
    }

    await transaction.commit();
    return true;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

export default {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
};
