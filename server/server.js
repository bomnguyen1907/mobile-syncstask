// ============================================================
// SyncTask - Server (Express + Sequelize + MySQL)
//   /api/boards  - CRUD boards
//   /api/tasks   - CRUD tasks (lọc theo boardId)
// ============================================================

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const sequelize = require("./config/db");
const Board = require("./models/Board");
const Task = require("./models/Task");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.send("SyncTask server (MySQL) đang chạy ✅"));

// ── BOARDS ────────────────────────────────────────────────

app.get("/api/boards", async (req, res) => {
  const boards = await Board.findAll({ order: [["id", "ASC"]] });
  res.json(boards);
});

app.post("/api/boards", async (req, res) => {
  const { name, color } = req.body;
  if (!name || !name.trim())
    return res.status(400).json({ error: "Thiếu tên bảng" });
  const board = await Board.create({ name: name.trim(), color: color || "#6C5CE7" });
  res.json(board);
});

app.delete("/api/boards/:id", async (req, res) => {
  await Task.destroy({ where: { boardId: req.params.id } });
  await Board.destroy({ where: { id: req.params.id } });
  res.json({ ok: true });
});

// ── TASKS ─────────────────────────────────────────────────

app.get("/api/tasks", async (req, res) => {
  const where = req.query.boardId ? { boardId: req.query.boardId } : {};
  const tasks = await Task.findAll({ where, order: [["id", "ASC"]] });
  res.json(tasks);
});

app.post("/api/tasks", async (req, res) => {
  const { title, boardId } = req.body;
  if (!title || !title.trim())
    return res.status(400).json({ error: "Thiếu tiêu đề" });
  const task = await Task.create({ title: title.trim(), boardId: boardId || null });
  res.json(task);
});

app.put("/api/tasks/:id", async (req, res) => {
  const task = await Task.findByPk(req.params.id);
  if (!task) return res.status(404).json({ error: "Không tìm thấy" });
  const { title, done } = req.body;
  if (title !== undefined) task.title = title;
  if (done !== undefined) task.done = done;
  await task.save();
  res.json(task);
});

app.delete("/api/tasks/:id", async (req, res) => {
  await Task.destroy({ where: { id: req.params.id } });
  res.json({ ok: true });
});

// ── KHỞI ĐỘNG ─────────────────────────────────────────────

const PORT = process.env.PORT || 3000;

async function connectWithRetry(retries = 10) {
  for (let i = 1; i <= retries; i++) {
    try {
      await sequelize.authenticate();
      console.log("✅ Đã kết nối MySQL");
      return;
    } catch (e) {
      console.log(`⏳ Chờ MySQL khởi động... (${i}/${retries})`);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  throw new Error("Không kết nối được MySQL. Docker đã chạy chưa?");
}

async function start() {
  try {
    await connectWithRetry();
    await sequelize.sync({ alter: true }); // thêm cột boardId nếu chưa có

    if ((await Board.count()) === 0) {
      const [b1, b2] = await Board.bulkCreate([
        { name: "Đồ án môn học", color: "#6C5CE7" },
        { name: "Công việc cá nhân", color: "#00B894" },
      ]);
      await Task.bulkCreate([
        { title: "Họp nhóm đồ án 8h tối", done: false, boardId: b1.id },
        { title: "Cài đặt MySQL bằng Docker", done: true, boardId: b1.id },
        { title: "Demo cho cô xem", done: false, boardId: b1.id },
        { title: "Mua đồ ăn", done: false, boardId: b2.id },
        { title: "Tập thể dục", done: true, boardId: b2.id },
      ]);
      console.log("🌱 Đã thêm dữ liệu mẫu");
    }

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 SyncTask server chạy ở cổng ${PORT}`);
      console.log(`   App kết nối qua: http://<IP-LAN-may-nay>:${PORT}`);
    });
  } catch (e) {
    console.error("❌", e.message);
    console.error("   Chạy:  docker compose up -d   rồi thử lại.");
    process.exit(1);
  }
}

start();
