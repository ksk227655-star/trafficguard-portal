import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import { seedTrafficGuardData } from './utils/seedData.js';

dotenv.config();

const runSeed = async () => {
  try {
    await connectDB();
    console.log('Seeding TrafficGuard database...');
    await seedTrafficGuardData({ reset: true });
    console.log('Seed completed successfully!');
    console.log('Demo Accounts (Password: Password123!):');
    console.log('  Admin:           admin@trafficguard.gov');
    console.log('  Officer Central: officer.central@trafficguard.gov');
    console.log('  Officer North:   officer.north@trafficguard.gov');
    console.log('  Citizen 1:       citizen@trafficguard.gov  (Plates: MH12AB4821, MH14XY7710)');
    console.log('  Citizen 2:       citizen2@trafficguard.gov (Plates: KA05MN9012, DL3CAB1920)');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

runSeed();
