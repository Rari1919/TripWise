import { DataTypes } from "sequelize";
import { sequelize } from "../database/sequelize.js";

export const Permission = sequelize.define(
  "Permission",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    label: {
      type: DataTypes.STRING,
      allowNull: false
    }
  },
  {
    tableName: "permissions"
  }
);
