const { Sequelize } = require("sequelize");
const pg = require("pg");
const path = require("path");
require("dotenv").config();

const dialect = (process.env.DB_DIALECT || "postgres").toLowerCase();
const databaseUrl = process.env.DATABASE_URL?.trim();

function shouldUseSsl() {
  const target = `${databaseUrl || ""} ${process.env.DB_HOST || ""}`.toLowerCase();
  if (target.includes("supabase.co") || target.includes("supabase.com")) return true;
  return process.env.DB_SSL === "true";
}

const commonPostgresOptions = {
  dialect: "postgres",
  dialectModule: pg,
  logging: false,
  pool: {
    max: process.env.VERCEL ? 3 : 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
  dialectOptions: shouldUseSsl()
    ? { ssl: { require: true, rejectUnauthorized: false } }
    : {},
};

let sequelize;

if (dialect === "sqlite" && !databaseUrl) {
  const storagePath =
    process.env.SQLITE_STORAGE || path.join(__dirname, "../../data/pawnest.sqlite");
  sequelize = new Sequelize({
    dialect: "sqlite",
    storage: storagePath,
    logging: false,
  });
} else if (databaseUrl) {
  sequelize = new Sequelize(databaseUrl, commonPostgresOptions);
} else {
  sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
      ...commonPostgresOptions,
      host: process.env.DB_HOST,
      port: process.env.DB_PORT || 5432,
    }
  );
}

module.exports = sequelize;
