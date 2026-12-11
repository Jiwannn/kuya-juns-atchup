import { neon } from '@neondatabase/serverless';

// Create SQL executor
const sqlExecutor = neon(process.env.POSTGRES_URL!);

// For tagged template literals - this is the default export
export default async function sql(strings: any, ...values: any[]) {
  try {
    const result = await sqlExecutor(strings, ...values);
    return result || [];
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

// Raw Neon executor — has .transaction(), .unsafe(), etc.
export { sqlExecutor as rawSql };

// Named export for backward compatibility
export { sql as sqlTag };