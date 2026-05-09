const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

// POST /api/admin/login
const login = async (req, res) => {
  const { username, password } = req.body;
  try {
    const admin = await Admin.findOne({ username });
    if (!admin) return res.status(401).json({ message: 'Kullanıcı bulunamadı' });

    const match = await admin.comparePassword(password);
    if (!match) return res.status(401).json({ message: 'Şifre hatalı' });

    const token = jwt.sign({ id: admin._id, username: admin.username }, process.env.JWT_SECRET, {
      expiresIn: '8h'
    });

    res.json({ token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/admin/register  (sadece ilk kurulumda kullan, sonra kaldır)
const register = async (req, res) => {
  const { username, password } = req.body;
  try {
    const admin = await Admin.create({ username, password });
    res.status(201).json({ message: 'Admin oluşturuldu', username: admin.username });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { login, register };