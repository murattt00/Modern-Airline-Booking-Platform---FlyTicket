const mongoose = require('mongoose');

const citySchema = new mongoose.Schema({
  city_id:   { type: String, required: true, unique: true },
  city_name: { type: String, required: true },
  lat:       { type: Number, required: true, default: 39.0 },
  lng:       { type: Number, required: true, default: 35.0 }
});

module.exports = mongoose.model('City', citySchema);