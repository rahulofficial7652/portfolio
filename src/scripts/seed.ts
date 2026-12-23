import { loadEnvConfig } from '@next/env';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { ensureInitialSeed } from '@/lib/portfolio-service';

async function main() {
  loadEnvConfig(process.cwd());
  await connectDB();
  await ensureInitialSeed();
  console.log('Seed completed (idempotent).');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
