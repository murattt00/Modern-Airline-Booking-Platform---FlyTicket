const Flight = require('../models/Flight');
const City = require('../models/City');

// Uçuş kodu üreticisi (Örn: TK-5821)
const generateFlightId = () => {
  const code = Math.floor(1000 + Math.random() * 9000); // 4 haneli sayı
  return `TK-${code}`;
};

// Haversine formula to calculate distance in km
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // radius of earth in km
  const p1 = lat1 * Math.PI / 180;
  const p2 = lat2 * Math.PI / 180;
  const dp = (lat2 - lat1) * Math.PI / 180;
  const dl = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(dp / 2) * Math.sin(dp / 2) +
            Math.cos(p1) * Math.cos(p2) *
            Math.sin(dl / 2) * Math.sin(dl / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

// Tüm uçuşları getir
const getFlights = async (req, res) => {
  try {
    const { from_city, to_city, date } = req.query;
    let filter = {};

    if (from_city) filter.from_city = from_city;
    if (to_city)   filter.to_city   = to_city;
    if (date) {
      const start = new Date(date);
      const end   = new Date(date);
      end.setDate(end.getDate() + 1);
      filter.departure_time = { $gte: start, $lt: end };
    }

    const flights = await Flight.find(filter)
      .populate('from_city', 'city_name city_id')
      .populate('to_city',   'city_name city_id')
      .sort({ departure_time: 1 });

    res.json(flights);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Tek uçuş getir
const getFlightById = async (req, res) => {
  try {
    const flight = await Flight.findById(req.params.id)
      .populate('from_city', 'city_name')
      .populate('to_city',   'city_name');
    if (!flight) return res.status(404).json({ message: 'Uçuş bulunamadı' });
    res.json(flight);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Uçuş oluştur (Admin)
const createFlight = async (req, res) => {
  const { from_city, to_city, departure_time, arrival_time, price, seats_total } = req.body;
  try {
    if (from_city === to_city) {
      return res.status(400).json({ message: 'Kalkış ve varış şehirleri aynı olamaz.' });
    }

    const dep = new Date(departure_time);
    const arr = new Date(arrival_time);

    // Koordinat ve mesafe kontrolü
    const fromCityDoc = await City.findById(from_city);
    const toCityDoc = await City.findById(to_city);

    if (fromCityDoc && toCityDoc && fromCityDoc.lat && toCityDoc.lat) {
      const distanceKm = calculateDistance(fromCityDoc.lat, fromCityDoc.lng, toCityDoc.lat, toCityDoc.lng);
      // Ortalama hız 600 km/s hesabı (km / 10 = dakika) + 30dk (kalkış ve yaklaşma manevra payı)
      const idealDurationMins = Math.round(distanceKm / 10) + 30;

      // Yönetici girişli süre
      const actualDurationMins = Math.round((arr - dep) / 60000);

      // Tolerans payı (+/- 45 dk)
      const minAllowed = Math.max(30, idealDurationMins - 45); // Alt limit hiçbir koşulda 30dk altına düşemez
      const maxAllowed = Math.min(240, idealDurationMins + 45); // Üst limit hiçbir koşulda 4 saati geçemez

      if (actualDurationMins < minAllowed || actualDurationMins > maxAllowed) {
        return res.status(400).json({
           message: `Hata: '${fromCityDoc.city_name}' ile '${toCityDoc.city_name}' arası uçuş süresi ortalama ${idealDurationMins} dakika olmalıdır. Girdiğiniz zamanlama mantıksız!`
        });
      }
    }

    // Kural 1: Kalkış Havalimanının (Pistin) meşgul olmaması
    // Bu şehirden kalkan VEYA bu şehre inen uçak olamaz (-5 ve +5 dk aralığında - tam 5. dk.lar hariç)
    const depHourStart = new Date(dep.getTime() - 5 * 60000);
    const depHourEnd   = new Date(dep.getTime() + 5 * 60000);
    
    const conflictDep  = await Flight.findOne({
      $or: [
        { from_city: from_city, departure_time: { $gt: depHourStart, $lt: depHourEnd } },
        { to_city: from_city,   arrival_time:   { $gt: depHourStart, $lt: depHourEnd } }
      ]
    });
    if (conflictDep) return res.status(400).json({
      message: 'Kalkış pisti meşgul! Bu havalimanında (kalkış) +5/-5 dakika içinde havada trafik var.'
    });

    // Kural 2: Varış Havalimanının (Pistin) meşgul olmaması
    // Bu şehre inen VEYA bu şehirden kalkan uçak olamaz (-5 ve +5 dk aralığında)
    const arrHourStart = new Date(arr.getTime() - 5 * 60000);
    const arrHourEnd   = new Date(arr.getTime() + 5 * 60000);
    
    const conflictArr  = await Flight.findOne({
      $or: [
        { to_city: to_city,   arrival_time:   { $gt: arrHourStart, $lt: arrHourEnd } },
        { from_city: to_city, departure_time: { $gt: arrHourStart, $lt: arrHourEnd } }
      ]
    });
    if (conflictArr) return res.status(400).json({
      message: 'İniş pisti meşgul! Bu havalimanında (varış) +5/-5 dakika içinde havada trafik var.'
    });

    // Uçuş oluştur
    const flight = await Flight.create({
      flight_id:       generateFlightId(), // uuid yerine okunaklı kod üret (Örn: TK-8472)
      from_city, to_city,
      departure_time:  dep,
      arrival_time:    arr,
      price,
      seats_total,
      seats_available: seats_total
    });

    res.status(201).json(flight);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Uçuş güncelle (Admin)
const updateFlight = async (req, res) => {
  try {
    const flightToUpdate = await Flight.findById(req.params.id);
    if (!flightToUpdate) return res.status(404).json({ message: 'Uçuş bulunamadı' });

    const newFromCity = req.body.from_city || flightToUpdate.from_city.toString();
    const newToCity = req.body.to_city || flightToUpdate.to_city.toString();

    if (newFromCity === newToCity) {
      return res.status(400).json({ message: 'Kalkış ve varış şehirleri aynı olamaz.' });
    }

    const dep = req.body.departure_time ? new Date(req.body.departure_time) : flightToUpdate.departure_time;
    const arr = req.body.arrival_time ? new Date(req.body.arrival_time) : flightToUpdate.arrival_time;

    // Koordinat ve mesafe kontrolü
    const fromCityDoc = await City.findById(newFromCity);
    const toCityDoc = await City.findById(newToCity);

    if (fromCityDoc && toCityDoc && fromCityDoc.lat && toCityDoc.lat) {
      // 600km/s hız
      // ...
      const distanceKm = calculateDistance(fromCityDoc.lat, fromCityDoc.lng, toCityDoc.lat, toCityDoc.lng);
      const idealDurationMins = Math.round(distanceKm / 10) + 30; // dakikada 10km

      const actualDurationMins = Math.round((arr - dep) / 60000);

      const minAllowed = Math.max(30, idealDurationMins - 45); 
      const maxAllowed = Math.min(240, idealDurationMins + 45);

      if (actualDurationMins < minAllowed || actualDurationMins > maxAllowed) {
        return res.status(400).json({
           message: `Hata: '${fromCityDoc.city_name}' ile '${toCityDoc.city_name}' arası uçuş süresi ortalama ${idealDurationMins} dakika olmalıdır. Girdiğiniz zamanlama mantıksız!`
        });
      }
    }

    // Kural 1: Kalkış Havalimanının (Pistin) meşgul olmaması
    const depHourStart = new Date(dep.getTime() - 5 * 60000);
    const depHourEnd   = new Date(dep.getTime() + 5 * 60000);
    const conflictDep  = await Flight.findOne({
      _id: { $ne: req.params.id },
      $or: [
        { from_city: newFromCity, departure_time: { $gt: depHourStart, $lt: depHourEnd } },
        { to_city: newFromCity,   arrival_time:   { $gt: depHourStart, $lt: depHourEnd } }
      ]
    });
    if (conflictDep) return res.status(400).json({
      message: 'Kalkış pisti meşgul! Bu havalimanında (kalkış) +5/-5 dakika içinde havada trafik var.'
    });

    // Kural 2: Varış Havalimanının (Pistin) meşgul olmaması
    const arrHourStart = new Date(arr.getTime() - 5 * 60000);
    const arrHourEnd   = new Date(arr.getTime() + 5 * 60000);
    const conflictArr  = await Flight.findOne({
      _id: { $ne: req.params.id },
      $or: [
        { to_city: newToCity,   arrival_time:   { $gt: arrHourStart, $lt: arrHourEnd } },
        { from_city: newToCity, departure_time: { $gt: arrHourStart, $lt: arrHourEnd } }
      ]
    });
    if (conflictArr) return res.status(400).json({
      message: 'İniş pisti meşgul! Bu havalimanında (varış) +5/-5 dakika içinde havada trafik var.'
    });

    const flight = await Flight.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after' });
    res.json(flight);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Uçuş sil (Admin)
const deleteFlight = async (req, res) => {
  try {
    const flight = await Flight.findByIdAndDelete(req.params.id);
    if (!flight) return res.status(404).json({ message: 'Uçuş bulunamadı' });
    res.json({ message: 'Uçuş silindi' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getFlights, getFlightById, createFlight, updateFlight, deleteFlight };