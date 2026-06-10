// ============================================================
// Kết nối database bằng Sequelize (dialect: mysql)
// Muốn đổi sang SQLite chỉ cần đổi dialect + storage ở đây,
// model bên dưới không phải sửa gì.
// ============================================================

const { Sequelize } = require("sequelize");
require("dotenv").config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: "mysql",
    logging: false, // tắt log SQL cho gọn (bật true nếu muốn xem câu lệnh)
  }
);

module.exports = sequelize;
