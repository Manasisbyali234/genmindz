import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import Admin from '../src/models/adminModel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

async function run() {
  try {
    const uri = process.env.MONGO_URI;
    if (!uri) throw new Error('MONGO_URI is not set');
    await mongoose.connect(uri, {});
    const admins = await Admin.find({}, { email: 1, cmobile: 1, name: 1, cid: 1, failedAttempts: 1, lockoutUntil: 1 }).lean();
    if (!admins.length) {
      console.log('No admins found.');
    } else {
      console.log('Admins:');
      admins.forEach(a => {
        console.log(`- name=${a.name} email=${a.email} phone=${a.cmobile} cid=${a.cid} failedAttempts=${a.failedAttempts} lockoutUntil=${a.lockoutUntil || 'null'}`);
      });
    }
    process.exit(0);
  } catch (e) {
    console.error('Error:', e.message);
    process.exit(1);
  }
}
run();