class LocationController {
  async getProvinces(req, res) {
    try {
      const response = await fetch('https://provinces.open-api.vn/api/v2/p/');
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error('Error fetching provinces proxy:', error);
      res.status(500).json({ error: 'Không thể lấy dữ liệu tỉnh thành' });
    }
  }

  async getProvinceDetail(req, res) {
    try {
      const { code } = req.params;
      const { depth } = req.query;
      const response = await fetch(`https://provinces.open-api.vn/api/v2/p/${code}?depth=${depth || 1}`);
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error('Error fetching province detail proxy:', error);
      res.status(500).json({ error: 'Không thể lấy dữ liệu chi tiết tỉnh thành' });
    }
  }

  async getWards(req, res) {
    try {
      const { provinceCode } = req.params;
      const response = await fetch(`https://provinces.open-api.vn/api/v2/w/?province=${provinceCode}`);
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error('Error fetching wards proxy:', error);
      res.status(500).json({ error: 'Không thể lấy dữ liệu phường xã' });
    }
  }

  async getWardDetail(req, res) {
    try {
      const { code } = req.params;
      const response = await fetch(`https://provinces.open-api.vn/api/v2/w/${code}`);
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error('Error fetching ward detail proxy:', error);
      res.status(500).json({ error: 'Không thể lấy dữ liệu chi tiết phường xã' });
    }
  }
}

export default new LocationController();
