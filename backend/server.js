require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const seedWarden = require('./config/seedWarden');
const authRoutes = require('./routes/authRoutes');
const wardenRoutes = require('./routes/wardenRoutes');
const leaveRoutes = require('./routes/leaveRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

connectDB().then(() => {
  seedWarden().catch((err) => console.error('[Seed] Warden seed error:', err.message));
});

const app = express();

const allowedOrigins = [
  process.env.CLIENT_URL,
  'https://galgotiaspass.vercel.app',
  'http://localhost:5173',
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        /^https:\/\/galgotiaspass.*\.vercel\.app$/.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', portal: 'Galgotias Hostel Leave & Outpass' });
});

app.use('/api/auth', authRoutes);
app.use('/api/warden', wardenRoutes);
app.use('/api/leaves', leaveRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});