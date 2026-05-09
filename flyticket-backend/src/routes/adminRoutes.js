const router = require('express').Router();
const { login, register } = require('../controllers/adminController');

router.post('/login',    login);
router.post('/register', register); // İlk kurulumdan sonra kaldır!

module.exports = router;