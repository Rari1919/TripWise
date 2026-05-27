import path from "node:path";
import { fileURLToPath } from "node:url";
import { Sequelize } from "sequelize";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const defaultStorage =
  process.env.NODE_ENV === "test"
    ? ":memory:"
    : path.resolve(__dirname, "../../data/tripwise.sqlite");

export const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: process.env.DATABASE_STORAGE || defaultStorage,
  logging: false
});
