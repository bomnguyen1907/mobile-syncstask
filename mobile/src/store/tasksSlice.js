// ============================================================
// tasksSlice - Redux Toolkit + Thunk
//   Tất cả thunk đều nhận boardId để fetch đúng tasks của board.
// ============================================================

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { SERVER_URL } from "../../config";

const API = `${SERVER_URL}/api/tasks`;
const jsonHeaders = { "Content-Type": "application/json" };

// LẤY danh sách theo board
export const fetchTasks = createAsyncThunk("tasks/fetch", async (boardId) => {
  const url = boardId != null ? `${API}?boardId=${boardId}` : API;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Lấy dữ liệu thất bại");
  return await res.json();
});

// THÊM
export const addTask = createAsyncThunk("tasks/add", async ({ title, boardId }, { dispatch }) => {
  await fetch(API, { method: "POST", headers: jsonHeaders, body: JSON.stringify({ title, boardId }) });
  dispatch(fetchTasks(boardId));
});

// TÍCH hoàn thành / bỏ tích
export const toggleTask = createAsyncThunk("tasks/toggle", async ({ id, done, boardId }, { dispatch }) => {
  await fetch(`${API}/${id}`, { method: "PUT", headers: jsonHeaders, body: JSON.stringify({ done: !done }) });
  dispatch(fetchTasks(boardId));
});

// SỬA tiêu đề
export const editTask = createAsyncThunk("tasks/edit", async ({ id, title, boardId }, { dispatch }) => {
  await fetch(`${API}/${id}`, { method: "PUT", headers: jsonHeaders, body: JSON.stringify({ title }) });
  dispatch(fetchTasks(boardId));
});

// XOÁ
export const deleteTask = createAsyncThunk("tasks/delete", async ({ id, boardId }, { dispatch }) => {
  await fetch(`${API}/${id}`, { method: "DELETE" });
  dispatch(fetchTasks(boardId));
});

const tasksSlice = createSlice({
  name: "tasks",
  initialState: {
    items: [],
    connected: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.items = action.payload;
        state.connected = true;
      })
      .addCase(fetchTasks.rejected, (state) => {
        state.connected = false;
      });
  },
});

export default tasksSlice.reducer;
