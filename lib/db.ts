import { neon } from '@neondatabase/serverless';
import type { Query } from './contracts';
export const query: Query = async (statement, params = []) => {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not configured');
  return neon(process.env.DATABASE_URL).query(statement,params);
};
