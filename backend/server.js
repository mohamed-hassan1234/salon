const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const serviceRoutes = require('./routes/serviceRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const locationRoutes = require('./routes/locationRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const ensureDefaults = require('./seedDefaults');
const { startBookingReminderWorker } = require('./services/bookingReminderService');

const app = express();
const PORT = process.env.PORT || 5111;
const PUBLIC_URL = process.env.PUBLIC_API_URL || process.env.WEBSITE_URL || 'https://salon.elivateict.com';
const isDevScript = process.env.npm_lifecycle_event === 'dev';
const allowedOrigins = (process.env.CORS_ORIGINS || process.env.WEBSITE_URL || 'https://salon.elivateict.com')
  .split(',')
  .map(origin => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);

// ── Middleware ─────────────────────────────────────────────────────────────
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = origin.replace(/\/$/, '');
    if (allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
}));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Routes ─────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/upload', uploadRoutes);

app.get('/', (req, res) => {
  res.json({ message: '🌸 Nuur Beauty Salon API is running' });
});

// ── Database + Server Start ────────────────────────────────────────────────
const startServer = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing. Set it in backend/.env before starting the server.');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected');
    await ensureDefaults();
    startBookingReminderWorker();

    const listen = (port, attemptsLeft = 10) => {
      const server = app.listen(port, () => {
        console.log(`🚀 Server running on ${PUBLIC_URL} port ${port}`);
      });

      server.on('error', (error) => {
        if (error.code === 'EADDRINUSE') {
          if (isDevScript && attemptsLeft > 0) {
            const nextPort = Number(port) + 1;
            console.warn(`⚠️  Port ${port} is already in use. Trying ${nextPort} for dev...`);
            return listen(nextPort, attemptsLeft - 1);
          }

          console.error(`❌ Port ${port} is already in use. Stop the existing PM2/node process or set a different PORT.`);
          process.exit(1);
        }

        console.error('❌ Server failed:', error.message);
        process.exit(1);
      });

      return server;
    };

    listen(PORT);
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  }
};

startServer();
