const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Board = sequelize.define(
  "Board",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    color: { type: DataTypes.STRING, defaultValue: "#6C5CE7" },
  },
  { tableName: "boards", timestamps: true }
);

module.exports = Board;
