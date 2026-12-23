import { loadEnvConfig } from '@next/env';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { ensureSiteConfigInitialized } from '@/lib/portfolio-service';

async function main() {
  loadEnvConfig(process.cwd());
  await connectDB();
  await ensureSiteConfigInitialized();
  console.log('SiteConfig initialized (no dummy projects/posts created).');
}

main()
  .catch((error) => {
    console.error('Initialization failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
