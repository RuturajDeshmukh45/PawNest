const { Sequelize } = require("sequelize");
const path = require("path");
require("dotenv").config();

const dialect = (process.env.DB_DIALECT || "postgres").toLowerCase();

let sequelize;

if (dialect === "sqlite") {
  const storagePath =
    process.env.SQLITE_STORAGE || path.join(__dirname, "../../data/pawnest.sqlite");
  sequelize = new Sequelize({
    dialect: "sqlite",
    storage: storagePath,
    logging: false,
  });
} else {
  sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT || 5432,
      dialect: "postgres",
      logging: false,
      pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
      dialectOptions:
        process.env.DB_SSL === "true"
          ? { ssl: { require: true, rejectUnauthorized: false } }
          : {},
    }
  );
}

module.exports = sequelize;
