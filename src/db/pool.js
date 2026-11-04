const { Pool, types } = require("pg");
require("dotenv").config();

// Ensure PostgreSQL DATE (OID 1082) is returned as exact 'YYYY-MM-DD' string without timezone shifts
types.setTypeParser(1082, (str) => str);

const isRds = Boolean(
  (process.env.DB_HOST && process.env.DB_HOST.includes("rds.amazonaws.com")) ||
  (process.env.DATABASE_URL && process.env.DATABASE_URL.includes("rds.amazonaws.com"))
);

const useSSL =
  process.env.DB_SSL === "true" ||
  (process.env.DB_SSL !== "false" &&
    (isRds ||
      process.env.NODE_ENV === "production" ||
      Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.includes("sslmode=require"))));

const sslConfig = useSSL ? { rejectUnauthorized: false } : false;

const poolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      ssl: sslConfig,
    }
  : {
      host: process.env.DB_HOST || "localhost",
      port: Number(process.env.DB_PORT || 5432),
      database: process.env.DB_NAME || "maintenance_management",
      user: process.env.DB_USER || "postgres",
      password: process.env.DB_PASSWORD || "postgres",
      ssl: sslConfig,
    };

const pool = new Pool(poolConfig);

pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL pool error:", err);
});

module.exports = pool;
