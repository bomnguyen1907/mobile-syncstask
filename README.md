# 📱 SyncTask — App di động + MySQL (Docker)

App di động (React Native / Expo) đồng bộ dữ liệu giữa nhiều máy bằng **polling**
qua REST API. Backend dùng **Express + Sequelize + MySQL** (chạy bằng Docker).

Một app, 2 chế độ:
- **🛠️ Quản lý** — chỉnh bảng (thêm / tích / xoá). Máy "backend" dùng.
- **📺 Hiển thị** — chỉ xem, tự cập nhật. Các máy "frontend" dùng.

> Đồ án môn Phát triển ứng dụng trên thiết bị di động
> Tech: **React Native / Expo** · **Redux Toolkit (Thunk)** · **Express + Sequelize + MySQL** · **Docker**

---

## 🗺️ Kiến trúc

```
  📱 App "Quản lý"  ──POST/PUT/DELETE──►  Node (Express + Sequelize)  ──►  MySQL (Docker)
  📱 App "Hiển thị" ──GET mỗi 2 giây─────►        :3000                       :3306
                                                                          phpMyAdmin :8080
```

---

## 🧱 Cấu trúc

```
synctask/
├── server/                     → backend (1 máy: cần Node + Docker)
│   ├── docker-compose.yml      → MySQL + phpMyAdmin
│   ├── .env                    → cấu hình kết nối DB
│   ├── server.js               → 4 API CRUD
│   ├── config/db.js            → Sequelize (dialect: mysql)
│   ├── models/Task.js          → bảng tasks
│   └── package.json
└── mobile/                     → app di động (cài cho cả 3 máy)
    ├── App.js
    ├── config.js               → ⚠️ Đổi IP server ở đây
    └── src/store/              → Redux (tasksSlice, store)
```

---

## 🚀 Cách chạy (MÁY BACKEND — của bạn)

Cần cài sẵn: **Docker Desktop** + **Node.js**.

### 1. Bật MySQL bằng Docker
```bash
cd server
docker compose up -d
```
Đợi ~15 giây cho MySQL khởi động lần đầu. Kiểm tra: `docker ps` thấy 2 container.

### 2. Chạy server Node
```bash
npm install
npm start
```
Thấy `✅ Đã kết nối MySQL` và `🚀 ... chạy ở cổng 3000` là ổn.
(Server có cơ chế tự thử lại nếu MySQL chưa kịp sẵn sàng.)

### 3. Xem / sửa bảng bằng giao diện
Mở **http://localhost:8080** (phpMyAdmin) → đăng nhập:
- User: `synctask`  ·  Password: `synctask123`
→ vào database `synctask` → bảng `tasks`. Sửa tay ở đây cũng được; app sẽ
thấy ở lần polling kế tiếp.

---

## 📲 Cách chạy (CÁC MÁY MOBILE — cả 3 máy)

1. Lấy IP LAN của máy backend (`ipconfig` / `ifconfig`, vd `192.168.1.10`).
2. Sửa `mobile/config.js`:
   ```js
   export const SERVER_URL = "http://192.168.1.10:3000";
   ```
3. Chạy:
   ```bash
   cd mobile
   npm install
   npx expo start
   ```
4. Mở bằng **Expo Go** (cùng Wi-Fi). Máy bạn chọn **Quản lý**, 2 máy kia chọn **Hiển thị**.

> Mẹo: 2 máy bạn bè chỉ cần Expo Go rồi quét **cùng QR** của máy bạn → khỏi cài gì.

---

## 🎬 Demo cho cô
1. Bật Docker + server, mở app trên 3 máy.
2. Máy Quản lý thêm / tích / xoá một việc.
3. Trong ~2 giây, 2 máy Hiển thị cập nhật theo.
4. (Điểm cộng) Mở phpMyAdmin sửa thẳng bảng `tasks` → app vẫn cập nhật.

---

## 🧠 Giải thích (trả lời khi cô hỏi)
- **MySQL** chạy trong Docker (cổng 3306), quản lý bằng **phpMyAdmin** (8080).
- **Sequelize** là ORM: `models/Task.js` ánh xạ tới bảng `tasks`; server gọi
  `Task.findAll / create / save / destroy` thay cho viết SQL tay.
- **Redux Toolkit + Thunk**: `createAsyncThunk` gọi 4 API; dữ liệu về lưu vào
  store; `useSelector` render lại giao diện.
- **Polling**: app tự gọi `GET /api/tasks` mỗi 2 giây nên nhiều máy luôn đồng bộ.

## 🔧 Lệnh Docker hay dùng
```bash
docker compose up -d        # bật MySQL + phpMyAdmin
docker compose down         # tắt (giữ dữ liệu)
docker compose down -v      # tắt và xoá sạch dữ liệu
docker compose logs mysql   # xem log MySQL
```

## ✅ Đổi sang SQLite (nếu cần demo không có Docker)
Chỉ sửa `config/db.js`: đổi `dialect: "mysql"` thành SQLite —
`new Sequelize({ dialect: "sqlite", storage: "database.sqlite" })`. Model giữ nguyên.
