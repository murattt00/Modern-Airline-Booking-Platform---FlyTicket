const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Token oluşturucu
const generateToken = (id) => {
  return jwt.sign({ id, role: 'user' }, process.env.JWT_SECRET || 'gizli_anahtar', {
    expiresIn: '30d'
  });
};

// Müşteri Kayıt (Register)
const registerUser = async (req, res) => {
  const { name, surname, email, password } = req.body;
  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'Bu email ile zaten bir hesap var' });
    }

    const user = await User.create({ name, surname, email, password });

    if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      surname: user.surname,
      email: user.email,
        token: generateToken(user._id)
    });
    } else {
      res.status(400).json({ message: 'Geçersiz kullanıcı verisi' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Müşteri Giriş (Login)
const loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        surname: user.surname,
        email: user.email,
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Geçersiz email veya şifre' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Müşteri Profil (Opsiyonel)
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'Kullanıcı bulunamadı' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { registerUser, loginUser, getUserProfile };

// Profili Güncelle
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      if (req.body.name) {
        const parts = req.body.name.split(' ');
        if (parts.length > 1) {
          user.surname = parts.pop();
          user.name = parts.join(' ');
        } else {
          user.name = req.body.name;
        }
      }
      user.email = req.body.email || user.email;

      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name + ' ' + updatedUser.surname,
        email: updatedUser.email,
        role: 'user',
        token: generateToken(updatedUser._id)
      });
    } else {
      res.status(404).json({ message: 'Kullanıcı bulunamadı' });
    }
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Bu e-posta adresi zaten kullanılıyor' });
    }
    res.status(500).json({ message: err.message });
  }
};

module.exports = { registerUser, loginUser, getUserProfile, updateUserProfile };
