import { configureStore } from "@reduxjs/toolkit";
import tasksReducer from "./tasksSlice";
import boardsReducer from "./boardsSlice";

export const store = configureStore({
  reducer: {
    tasks: tasksReducer,
    boards: boardsReducer,
  },
});
