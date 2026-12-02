import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import { ensureSeededAdmin } from '../services/auth.service.js';

dotenv.config();

async function runSeed() {
  try {
    await connectDB();
    const result = await ensureSeededAdmin();
    if (!result) {
      console.log('ADMIN_EMAIL or ADMIN_PASSWORD not set in .env; nothing seeded.');
    } else {
      console.log(
        `Admin seed completed (${result.action}): ${result.user.email} [role=${result.user.role}]`
      );
    }
    process.exit(0);
  } catch (error) {
    console.error('Failed to seed admin:', error);
    process.exit(1);
  }
}

runSeed();
