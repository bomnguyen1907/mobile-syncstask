import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { SERVER_URL } from "../../config";

const API = `${SERVER_URL}/api/boards`;
const jsonHeaders = { "Content-Type": "application/json" };

export const fetchBoards = createAsyncThunk("boards/fetch", async () => {
  const res = await fetch(API);
  if (!res.ok) throw new Error("Lấy boards thất bại");
  return await res.json();
});

export const addBoard = createAsyncThunk("boards/add", async ({ name, color }, { dispatch }) => {
  await fetch(API, { method: "POST", headers: jsonHeaders, body: JSON.stringify({ name, color }) });
  dispatch(fetchBoards());
});

export const deleteBoard = createAsyncThunk("boards/delete", async (id, { dispatch }) => {
  await fetch(`${API}/${id}`, { method: "DELETE" });
  dispatch(fetchBoards());
});

const boardsSlice = createSlice({
  name: "boards",
  initialState: { items: [] },
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchBoards.fulfilled, (state, action) => {
      state.items = action.payload;
    });
  },
});

export default boardsSlice.reducer;
