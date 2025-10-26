import createConnectionPool, { sql } from '@databases/pg';
import { config } from '../config';

console.log('🔌 Connecting to database:', config.DATABASE_URL.replace(/:[^:]*@/, ':****@')); // Hide password

export const db = createConnectionPool({
  connectionString: config.DATABASE_URL,
  bigIntMode: 'number',
});

export { sql };

export async function testConnection(retries = 5, delay = 2000): Promise<boolean> {
  for (let i = 0; i < retries; i++) {
    try {
      const result = await db.query(sql`SELECT current_user::text, current_database()::text`);
      console.log('✅ Database connected:', result[0]);
      return true;
    } catch (error: any) {
      console.error(`❌ Attempt ${i + 1}/${retries} failed:`, error.message);
      console.error('Full error:', error);
      if (i < retries - 1) {
        console.log(`⏳ Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  return false;
}