
import { neon } from "@neondatabase/serverless";

// Raw Neon executor.
// Supports tagged SQL queries and .transaction().
const sqlExecutor = neon(process.env.POSTGRES_URL!);

// Default export — keeps existing imports working.
export default async function sql(
  strings: TemplateStringsArray | any,
  ...values: any[]
) {
  try {
    const result = await sqlExecutor(strings, ...values);
    return result || [];
  } catch (error) {
    console.error("Database query error:", error);
    throw error;
  }
}

// Named export for raw Neon transactions.
export { sqlExecutor as rawSql };

// Backward compatibility.
export { sql as sqlTag };
