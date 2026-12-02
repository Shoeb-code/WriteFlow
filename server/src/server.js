import http from 'http';
import dotenv from 'dotenv';
import app from './app.js';
import connectDB from './config/db.js';
import { ensureSeededAdmin } from './services/auth.service.js';
import { ensureDefaultPricing } from './services/pricing.service.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

async function startServer() {
  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET environment variable is required.');
    process.exit(1);
  }

  try {
    await connectDB();
    await ensureSeededAdmin();
    await ensureDefaultPricing();

    const server = http.createServer(app);

    server.listen(PORT, () => {
      console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
