import mongoose from 'mongoose';
import os from 'os';
import path from 'path';
import { seedTrafficGuardData } from '../utils/seedData.js';
import { ensureSampleEvidenceFiles } from '../utils/sampleEvidence.js';

let memoryServer = null;

const connectDB = async () => {
  ensureSampleEvidenceFiles();
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/trafficguard';

  const isRemote = uri.startsWith('mongodb+srv://') || (!uri.includes('localhost') && !uri.includes('127.0.0.1'));

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: isRemote ? 10000 : 2500
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    const result = await seedTrafficGuardData({ reset: false });
    if (result.seeded) {
      console.log('MongoDB auto-seeded with TrafficGuard sample data.');
    }
    return conn;
  } catch (primaryError) {
    if (process.env.NODE_ENV === 'production') {
      console.error(`Error connecting to MongoDB: ${primaryError.message}`);
      process.exit(1);
    }

    console.warn(`Local MongoDB unavailable (${primaryError.message}). Starting embedded MongoDB memory server...`);
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({
      binary: {
        downloadDir: path.join(os.tmpdir(), 'trafficguard-mongo-bin'),
        version: '7.0.14'
      }
    });
    const memUri = memoryServer.getUri();
    const conn = await mongoose.connect(memUri);
    console.log(`Embedded MongoDB Connected: ${memUri}`);
    const result = await seedTrafficGuardData({ reset: false });
    if (result.seeded) {
      console.log('Embedded MongoDB auto-seeded with TrafficGuard sample data.');
    }
    return conn;
  }
};

export default connectDB;
