import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import { ensureSeededAdmin } from '../services/auth.service.js';

dotenv.config();

async function runSeed() {
  try {
    await connectDB();
    const admin = await ensureSeededAdmin();
    if (!admin) {
      console.log('ADMIN_EMAIL or ADMIN_PASSWORD not set in .env; nothing seeded.');
    }
    process.exit(0);
  } catch (error) {
    console.error('Failed to seed admin:', error);
    process.exit(1);
  }
}

runSeed();
