// Usage: node scripts/unlockAdmin.js <identifier>
// identifier can be admin email or phone (cmobile)
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import Admin from '../src/models/adminModel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Load Backend/.env reliably on Windows
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const identifier = process.argv[2];
if (!identifier) {
  console.error('Provide identifier (email or phone). Example: node scripts/unlockAdmin.js admin@acme.com');
  process.exit(1);
}

async function run() {
  try {
    const uri = process.env.MONGO_URI;
    if (!uri) {
      throw new Error('MONGO_URI is not set');
    }
    await mongoose.connect(uri, {});

    const filter = {
      $or: [{ email: identifier }, { cmobile: identifier }],
    };

    const admin = await Admin.findOne(filter);
    if (!admin) {
      console.error('Admin not found for identifier:', identifier);
      process.exit(2);
    }

    admin.failedAttempts = 0;
    admin.lockoutUntil = null;
    await admin.save();

    console.log('Unlocked admin:', { id: admin._id.toString(), email: admin.email, cmobile: admin.cmobile });
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(3);
  }
}

run();