const User = require('../models/User');
const Admin = require('../models/Admin');
const jwt = require('jsonwebtoken');

// POST /api/auth/login
const login = async (req, res) => {
  const { identifier, password } = req.body;
  if (!identifier || !password) {
    return res.status(400).json({ message: 'E-posta/Kullanıcı adı ve şifre zorunludur' });
  }

  try {
    const user = await User.findOne({ email: identifier });
    if (user && (await user.matchPassword(password))) {
      const token = jwt.sign({ id: user._id, role: 'user' }, process.env.JWT_SECRET || 'gizli_anahtar', { expiresIn: '30d' });
      return res.json({
        _id: user._id,
        name: user.name,
        surname: user.surname,
        email: user.email,
        role: 'user',
        token
      });
    }

    const admin = await Admin.findOne({ username: identifier });
    if (admin && (await admin.comparePassword(password))) {
      const token = jwt.sign({ id: admin._id, role: 'admin' }, process.env.JWT_SECRET || 'gizli_anahtar', { expiresIn: '30d' });
      return res.json({
        _id: admin._id,
        name: 'Admin',
        username: admin.username,
        role: 'admin',
        token
      });
    }

    return res.status(401).json({ message: 'Geçersiz giriş bilgileri' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { login };
