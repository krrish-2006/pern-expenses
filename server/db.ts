import "dotenv/config";
import pg from "pg";

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
pg.types.setTypeParser(1082, (v) => v);
export default pool;
