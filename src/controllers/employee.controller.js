import employeeService from '../services/employee.service.js';

const renderEmployees = async (req, res) => {
  try {
    const { page, keyword, status } = req.query;

    const result = await employeeService.getAllEmployees({
      page: page || 1,
      limit: 10,
      keyword,
      status,
    });

    res.render('pages/admin/employee-management', {
      title: 'Quản lý nhân viên',
      user: req.user,
      layout: 'layouts/admin',
      employees: result.employees,
      pagination: {
        totalItems: result.totalItems,
        totalPages: result.totalPages,
        currentPage: result.currentPage
      },
      filters: {
        keyword: keyword || '',
        status: status || '',
      }
    });
  } catch (error) {
    console.error('Error rendering employees page:', error);
    req.flash('error', 'Không thể tải danh sách nhân viên');
    res.redirect('/admin/dashboard');
  }
};

const renderCreateEmployee = (req, res) => {
  res.render('pages/admin/employee-create', {
    title: 'Thêm mới nhân viên',
    user: req.user,
    layout: 'layouts/admin',
  });
};

const createEmployee = async (req, res) => {
  try {
    await employeeService.createEmployee(req.body);
    req.flash('success', 'Thêm nhân viên mới thành công');
    res.redirect('/admin/employees');
  } catch (error) {
    console.error('Error creating employee:', error);
    req.flash('error', 'Lỗi khi thêm nhân viên: ' + error.message);
    res.redirect('/admin/employees/create');
  }
};

const renderEmployeeDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const employee = await employeeService.getEmployeeById(id);

    if (!employee) {
      req.flash('error', 'Không tìm thấy nhân viên');
      return res.redirect('/admin/employees');
    }

    res.render('pages/admin/employee-detail', {
      title: `Chi tiết: ${employee.full_name}`,
      user: req.user,
      layout: 'layouts/admin',
      employee
    });
  } catch (error) {
    console.error('Error rendering employee detail page:', error);
    req.flash('error', 'Có lỗi xảy ra khi tải thông tin nhân viên');
    res.redirect('/admin/employees');
  }
};

const renderEditEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const employee = await employeeService.getEmployeeById(id);

    if (!employee) {
      req.flash('error', 'Không tìm thấy nhân viên');
      return res.redirect('/admin/employees');
    }

    res.render('pages/admin/employee-edit', {
      title: `Chỉnh sửa: ${employee.full_name}`,
      user: req.user,
      layout: 'layouts/admin',
      employee
    });
  } catch (error) {
    console.error('Error rendering employee edit page:', error);
    req.flash('error', 'Có lỗi xảy ra khi tải trang chỉnh sửa');
    res.redirect('/admin/employees');
  }
};

const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    await employeeService.updateEmployee(id, req.body);
    req.flash('success', 'Cập nhật thông tin nhân viên thành công');
    res.redirect(`/admin/employees/${id}`);
  } catch (error) {
    console.error('Error updating employee:', error);
    req.flash('error', 'Lỗi khi cập nhật nhân viên: ' + error.message);
    res.redirect(`/admin/employees/edit/${id}`);
  }
};

const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    await employeeService.deleteEmployee(id);
    res.json({ success: true, message: 'Xóa nhân viên thành công' });
  } catch (error) {
    console.error('Error deleting employee:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export default {
  renderEmployees,
  renderCreateEmployee,
  createEmployee,
  renderEmployeeDetail,
  renderEditEmployee,
  updateEmployee,
  deleteEmployee,
};
