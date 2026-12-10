import { neon } from '@neondatabase/serverless';

// Check karein ke DATABASE_URL mojood hai ya nahi
if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not defined in .env.local');
}

// Neon SQL driver initialize karein
export const sql = neon(process.env.DATABASE_URL);