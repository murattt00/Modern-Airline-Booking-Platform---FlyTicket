const City = require('../models/City');

const getCities = async (req, res) => {
  try {
    const cities = await City.find().sort({ city_name: 1 });
    res.json(cities);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getCities };