import path from "node:path";
import { fileURLToPath } from "node:url";
import { Sequelize } from "sequelize";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const defaultStorage =
  process.env.NODE_ENV === "test"
    ? ":memory:"
    : path.resolve(__dirname, "../../data/tripwise.sqlite");

const databaseUrl = process.env.DATABASE_URL;

const buildPostgresOptions = () => {
  const shouldUseSsl = process.env.DATABASE_SSL === "true";

  return {
    dialect: "postgres",
    logging: false,
    pool: {
      max: Number(process.env.DATABASE_POOL_MAX || 5),
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    dialectOptions: shouldUseSsl
      ? {
          ssl: {
            require: true,
            rejectUnauthorized: false
          }
        }
      : {}
  };
};

export const sequelize = databaseUrl
  ? new Sequelize(databaseUrl, buildPostgresOptions())
  : new Sequelize({
      dialect: "sqlite",
      storage: process.env.DATABASE_STORAGE || defaultStorage,
      logging: false
    });
