const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const City = require('./src/models/City');
const Flight = require('./src/models/Flight');
const Ticket = require('./src/models/Ticket');
const User = require('./src/models/User');
const Admin = require('./src/models/Admin');

const citiesData = [
  { name: 'Adana', lat: 37.0000, lng: 35.3213 },
  { name: 'Adıyaman', lat: 37.7648, lng: 38.2786 },
  { name: 'Afyonkarahisar', lat: 38.7507, lng: 30.5567 },
  { name: 'Ağrı', lat: 39.7191, lng: 43.0503 },
  { name: 'Amasya', lat: 40.6499, lng: 35.8353 },
  { name: 'Ankara', lat: 39.9208, lng: 32.8541 },
  { name: 'Antalya', lat: 36.8841, lng: 30.7056 },
  { name: 'Artvin', lat: 41.1828, lng: 41.8153 },
  { name: 'Aydın', lat: 37.8481, lng: 27.8453 },
  { name: 'Balıkesir', lat: 39.6484, lng: 27.8826 },
  { name: 'Bilecik', lat: 40.1451, lng: 29.9798 },
  { name: 'Bingöl', lat: 38.8853, lng: 40.4983 },
  { name: 'Bitlis', lat: 38.3938, lng: 42.1226 },
  { name: 'Bolu', lat: 40.7359, lng: 31.6061 },
  { name: 'Burdur', lat: 37.7204, lng: 30.2908 },
  { name: 'Bursa', lat: 40.1824, lng: 29.0669 },
  { name: 'Çanakkale', lat: 40.1553, lng: 26.4142 },
  { name: 'Çankırı', lat: 40.6013, lng: 33.6134 },
  { name: 'Çorum', lat: 40.5506, lng: 34.9556 },
  { name: 'Denizli', lat: 37.7765, lng: 29.0864 },
  { name: 'Diyarbakır', lat: 37.9144, lng: 40.2306 },
  { name: 'Edirne', lat: 41.6744, lng: 26.5557 },
  { name: 'Elazığ', lat: 38.6810, lng: 39.2264 },
  { name: 'Erzincan', lat: 39.7500, lng: 39.5000 },
  { name: 'Erzurum', lat: 39.9000, lng: 41.2700 },
  { name: 'Eskişehir', lat: 39.7767, lng: 30.5206 },
  { name: 'Gaziantep', lat: 37.0662, lng: 37.3833 },
  { name: 'Giresun', lat: 40.9128, lng: 38.3895 },
  { name: 'Gümüşhane', lat: 40.4600, lng: 39.4816 },
  { name: 'Hakkari', lat: 37.5744, lng: 43.7408 },
  { name: 'Hatay', lat: 36.2000, lng: 36.1569 },
  { name: 'Isparta', lat: 37.7648, lng: 30.5566 },
  { name: 'Mersin', lat: 36.8000, lng: 34.6333 },
  { name: 'İstanbul', lat: 41.0082, lng: 28.9784 },
  { name: 'İzmir', lat: 38.4192, lng: 27.1287 },
  { name: 'Kars', lat: 40.6013, lng: 43.0975 },
  { name: 'Kastamonu', lat: 41.3781, lng: 33.7753 },
  { name: 'Kayseri', lat: 38.7205, lng: 35.4826 },
  { name: 'Kırklareli', lat: 41.7333, lng: 27.2167 },
  { name: 'Kırşehir', lat: 39.1425, lng: 34.1709 },
  { name: 'Kocaeli', lat: 40.7654, lng: 29.9890 },
  { name: 'Konya', lat: 37.8667, lng: 32.4833 },
  { name: 'Kütahya', lat: 39.4167, lng: 29.9833 },
  { name: 'Malatya', lat: 38.3552, lng: 38.3095 },
  { name: 'Manisa', lat: 38.6191, lng: 27.4289 },
  { name: 'Kahramanmaraş', lat: 37.5858, lng: 36.9371 },
  { name: 'Mardin', lat: 37.3212, lng: 40.7245 },
  { name: 'Muğla', lat: 37.2153, lng: 28.3636 },
  { name: 'Muş', lat: 38.7432, lng: 41.4910 },
  { name: 'Nevşehir', lat: 38.6244, lng: 34.7144 },
  { name: 'Niğde', lat: 37.9667, lng: 34.6833 },
  { name: 'Ordu', lat: 40.9839, lng: 37.8764 },
  { name: 'Rize', lat: 41.0201, lng: 40.5234 },
  { name: 'Sakarya', lat: 40.7569, lng: 30.3783 },
  { name: 'Samsun', lat: 41.2867, lng: 36.3300 },
  { name: 'Siirt', lat: 37.9333, lng: 41.9500 },
  { name: 'Sinop', lat: 42.0231, lng: 35.1531 },
  { name: 'Sivas', lat: 39.7477, lng: 37.0179 },
  { name: 'Tekirdağ', lat: 40.9833, lng: 27.5167 },
  { name: 'Tokat', lat: 40.3167, lng: 36.5500 },
  { name: 'Trabzon', lat: 41.0015, lng: 39.7178 },
  { name: 'Tunceli', lat: 39.1061, lng: 39.5481 },
  { name: 'Şanlıurfa', lat: 37.1500, lng: 38.8000 },
  { name: 'Uşak', lat: 38.6823, lng: 29.4082 },
  { name: 'Van', lat: 38.4891, lng: 43.3811 },
  { name: 'Yozgat', lat: 39.8181, lng: 34.8147 },
  { name: 'Zonguldak', lat: 41.4564, lng: 31.7762 },
  { name: 'Aksaray', lat: 38.3687, lng: 34.0370 },
  { name: 'Bayburt', lat: 40.2552, lng: 40.2249 },
  { name: 'Karaman', lat: 37.1759, lng: 33.2287 },
  { name: 'Kırıkkale', lat: 39.8468, lng: 33.5153 },
  { name: 'Batman', lat: 37.8812, lng: 41.1351 },
  { name: 'Şırnak', lat: 37.5228, lng: 42.4594 },
  { name: 'Bartın', lat: 41.6344, lng: 32.3375 },
  { name: 'Ardahan', lat: 41.1105, lng: 42.7022 },
  { name: 'Iğdır', lat: 39.9237, lng: 44.0450 },
  { name: 'Yalova', lat: 40.6556, lng: 29.2769 },
  { name: 'Karabük', lat: 41.2061, lng: 32.6140 },
  { name: 'Kilis', lat: 36.7184, lng: 37.1147 },
  { name: 'Osmaniye', lat: 37.0742, lng: 36.2475 },
  { name: 'Düzce', lat: 40.8438, lng: 31.1565 }
];

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/flyticket';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB.');

    console.log('1. Cleaning existing data...');
    await City.deleteMany();
    await Flight.deleteMany();
    await Ticket.deleteMany();
    await User.deleteMany();
    await Admin.deleteMany();
    console.log('--- Cleanup complete.');

    console.log('2. Inserting 81 Cities...');
    const cityDocs = citiesData.map((city, i) => ({
      city_id: (i + 1).toString().padStart(2, '0'),
      city_name: city.name,
      lat: city.lat,
      lng: city.lng
    }));
    const insertedCities = await City.insertMany(cityDocs);
    console.log(`--- ${insertedCities.length} Cities inserted.`);

    console.log('3. Creating Admin account (admin@gmail.com / admin)...');
    await Admin.create({
      username: 'admin@gmail.com',
      password: 'admin' // Pre-save hook will hash this securely
    });
    console.log('--- Admin account created.');

    console.log('4. Generating Flights for June 2026...');
    const flightsToInsert = [];
    
    // Major Hubs for realistic distribution
    const majorHubs = ['İstanbul', 'Ankara', 'İzmir', 'Antalya'];
    
    // Day loop: 1st of June to 30th of June
    for (let day = 1; day <= 30; day++) {
        // Run 15 flights per day
        for (let i = 0; i < 15; i++) {
            // Randomly select one Major Hub to either depart from or arrive at
            let fromCityIndex, toCityIndex;
            
            const isDepartingFromHub = Math.random() > 0.5;
            if (isDepartingFromHub) {
                const hubName = majorHubs[Math.floor(Math.random() * majorHubs.length)];
                fromCityIndex = insertedCities.findIndex(c => c.city_name === hubName);
                
                // Pick a random destination that isn't the origin
                do {
                    toCityIndex = Math.floor(Math.random() * insertedCities.length);
                } while (toCityIndex === fromCityIndex);
            } else {
                const hubName = majorHubs[Math.floor(Math.random() * majorHubs.length)];
                toCityIndex = insertedCities.findIndex(c => c.city_name === hubName);
                
                // Pick a random origin that isn't the destination
                do {
                    fromCityIndex = Math.floor(Math.random() * insertedCities.length);
                } while (fromCityIndex === toCityIndex);
            }

            const fromCity = insertedCities[fromCityIndex];
            const toCity = insertedCities[toCityIndex];

            // Generate Random Hour between 06:00 and 23:00
            const hour = Math.floor(Math.random() * 18) + 6;
            const minute = Math.floor(Math.random() * 60);
            
            // Format Strings for Date parsing
            // e.g., "2026-06-05T14:30:00Z"
            const dayFormatted = day.toString().padStart(2, '0');
            const hourFormatted = hour.toString().padStart(2, '0');
            const minuteFormatted = minute.toString().padStart(2, '0');
            
            const departureDate = new Date(`2026-06-${dayFormatted}T${hourFormatted}:${minuteFormatted}:00+03:00`); // Turkey Time

            // Flight duration random between 50 mins and 120 mins
            const durationMins = Math.floor(Math.random() * 70) + 50; 
            const arrivalDate = new Date(departureDate.getTime() + durationMins * 60000);

            // Generate Flight Code TK-XXXX
            const flightCode = `TK-${Math.floor(1000 + Math.random() * 9000)}`;
            
            // Base Price calculation (1500 to 4500)
            const randomPrice = Math.floor(Math.random() * 30) * 100 + 1500;

            flightsToInsert.push({
                flight_id: flightCode,
                from_city: fromCity._id,
                to_city: toCity._id,
                departure_time: departureDate,
                arrival_time: arrivalDate,
                price: randomPrice,
                seats_total: 180,
                seats_available: 180,
                booked_seats: []
            });
        }
    }

    const insertedFlights = await Flight.insertMany(flightsToInsert);
    console.log(`--- ${insertedFlights.length} Flights generated for June 2026.`);

    console.log('=================================');
    console.log('✅ DATABASE SUCCESSFULLY SEEDED! ✅');
    console.log('Admin login: admin@gmail.com / admin');
    console.log(`Run 'npm start' to test.`);
    process.exit(0);

  } catch (error) {
    console.error('❌ SEEDING FAILED: ', error);
    process.exit(1);
  }
};

seedDB();
