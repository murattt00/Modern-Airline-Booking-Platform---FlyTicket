const mongoose = require('mongoose');

const flightSchema = new mongoose.Schema({
  flight_id:       { type: String, required: true, unique: true },
  from_city:       { type: mongoose.Schema.Types.ObjectId, ref: 'City', required: true },
  to_city:         { type: mongoose.Schema.Types.ObjectId, ref: 'City', required: true },
  departure_time:  { type: Date, required: true },
  arrival_time:    { type: Date, required: true },
  price:           { type: Number, required: true },
  seats_total:     { type: Number, required: true },
  seats_available: { type: Number, required: true },
  booked_seats:    [{ type: String }] // Seçilen ve rezerve edilen koltuklar (Örn: '1A', '12C')
}, { timestamps: true });

module.exports = mongoose.model('Flight', flightSchema);