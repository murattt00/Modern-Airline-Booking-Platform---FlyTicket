const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./src/config/db');

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/cities',   require('./src/routes/cityRoutes'));
app.use('/api/flights',  require('./src/routes/flightRoutes'));
app.use('/api/tickets',  require('./src/routes/ticketRoutes'));
app.use('/api/admin',    require('./src/routes/adminRoutes'));
app.use('/api/users',    require('./src/routes/userRoutes'));
app.use('/api/auth',     require('./src/routes/authRoutes'));

app.get('/', (req, res) => res.send('FlyTicket API çalışıyor ✈️'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server ${PORT} portunda çalışıyor`));
