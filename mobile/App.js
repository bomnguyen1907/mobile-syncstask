// ============================================================
// SyncTask - App di động dùng REDUX TOOLKIT + Polling (REST)
//
//  Luồng:
//    1. Chọn vai trò  (Admin / Viewer)
//    2. Chọn board    (danh sách boards từ server)
//    3. Xem / sửa tasks của board đó
// ============================================================

import React, { useEffect, useState } from "react";
import {
  StyleSheet, Text, View, TextInput, TouchableOpacity,
  FlatList, SafeAreaView, KeyboardAvoidingView, Platform,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { Provider, useSelector, useDispatch } from "react-redux";
import { store } from "./src/store/store";
import { fetchTasks, addTask, toggleTask, deleteTask, editTask } from "./src/store/tasksSlice";
import { fetchBoards, addBoard, deleteBoard } from "./src/store/boardsSlice";

const POLL_TASKS_MS = 2000;
const POLL_BOARDS_MS = 5000;
const PRIMARY = "#6C5CE7";
const BOARD_COLORS = ["#6C5CE7", "#00B894", "#E17055", "#0984E3", "#FDCB6E", "#E84393"];

export default function App() {
  return (
    <Provider store={store}>
      <Main />
    </Provider>
  );
}

function Main() {
  const dispatch = useDispatch();
  const tasks    = useSelector((s) => s.tasks.items);
  const connected = useSelector((s) => s.tasks.connected);
  const boards   = useSelector((s) => s.boards.items);

  const [role, setRole]               = useState(null);   // null | "admin" | "viewer"
  const [selectedBoard, setSelectedBoard] = useState(null);
  const [text, setText]               = useState("");
  const [boardName, setBoardName]     = useState("");
  const [filter, setFilter]           = useState("all");  // "all" | "todo" | "done"
  const [editingId, setEditingId]     = useState(null);
  const [editText, setEditText]       = useState("");

  // Poll boards sau khi chọn role
  useEffect(() => {
    if (!role) return;
    dispatch(fetchBoards());
    const id = setInterval(() => dispatch(fetchBoards()), POLL_BOARDS_MS);
    return () => clearInterval(id);
  }, [dispatch, role]);

  // Poll tasks sau khi chọn board
  useEffect(() => {
    if (!selectedBoard) return;
    dispatch(fetchTasks(selectedBoard.id));
    const id = setInterval(() => dispatch(fetchTasks(selectedBoard.id)), POLL_TASKS_MS);
    return () => clearInterval(id);
  }, [dispatch, selectedBoard]);

  // Nếu board bị xóa từ thiết bị khác -> tự quay về màn boards
  useEffect(() => {
    if (selectedBoard && boards.length > 0) {
      if (!boards.find((b) => b.id === selectedBoard.id)) setSelectedBoard(null);
    }
  }, [boards]);

  const isAdmin = role === "admin";

  const filteredTasks = tasks.filter((t) =>
    filter === "all" ? true : filter === "done" ? t.done : !t.done
  );

  const handleAdd = () => {
    if (!text.trim()) return;
    dispatch(addTask({ title: text.trim(), boardId: selectedBoard.id }));
    setText("");
  };

  const confirmEdit = () => {
    if (editText.trim()) {
      dispatch(editTask({ id: editingId, title: editText.trim(), boardId: selectedBoard.id }));
    }
    setEditingId(null);
  };

  const handleFilterChange = (f) => {
    setFilter(f);
    setEditingId(null);
  };

  const handleAddBoard = () => {
    if (!boardName.trim()) return;
    const color = BOARD_COLORS[boards.length % BOARD_COLORS.length];
    dispatch(addBoard({ name: boardName.trim(), color }));
    setBoardName("");
  };

  const handleSelectBoard = (board) => {
    setSelectedBoard(board);
    setFilter("all");
    setEditingId(null);
  };

  // ─── Màn hình 1: Chọn vai trò ────────────────────────────
  if (!role) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar style="light" />
        <View style={styles.chooseWrap}>
          <Text style={styles.brand}>SyncTask</Text>
          <Text style={styles.chooseSub}>Chọn chế độ cho máy này</Text>

          <TouchableOpacity style={styles.roleBtn} onPress={() => setRole("admin")}>
            <Text style={styles.roleIcon}>🛠️</Text>
            <View>
              <Text style={styles.roleTitle}>Quản lý</Text>
              <Text style={styles.roleDesc}>Được chỉnh bảng dữ liệu (backend)</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.roleBtn, styles.roleBtnAlt]} onPress={() => setRole("viewer")}>
            <Text style={styles.roleIcon}>📺</Text>
            <View>
              <Text style={styles.roleTitle}>Hiển thị</Text>
              <Text style={styles.roleDesc}>Chỉ xem, tự cập nhật (frontend)</Text>
            </View>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ─── Màn hình 2: Chọn board ──────────────────────────────
  if (!selectedBoard) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar style="light" />
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>SyncTask</Text>
            <Text style={styles.subtitle}>
              {isAdmin ? "Chế độ Quản lý" : "Chế độ Hiển thị"}
            </Text>
          </View>
          <TouchableOpacity style={styles.statusBox} onPress={() => setRole(null)}>
            <Text style={styles.statusText}>↺ Đổi vai trò</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.boardScreenTitle}>Chọn bảng công việc</Text>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <FlatList
            data={boards}
            keyExtractor={(b) => String(b.id)}
            contentContainerStyle={styles.boardList}
            renderItem={({ item: board }) => (
              <TouchableOpacity
                style={[styles.boardCard, { borderLeftColor: board.color }]}
                onPress={() => handleSelectBoard(board)}
              >
                <View style={[styles.boardDot, { backgroundColor: board.color }]} />
                <Text style={styles.boardName}>{board.name}</Text>
                {isAdmin && (
                  <TouchableOpacity
                    onPress={() => dispatch(deleteBoard(board.id))}
                    hitSlop={10}
                  >
                    <Text style={styles.boardDelete}>✕</Text>
                  </TouchableOpacity>
                )}
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <Text style={styles.empty}>
                {isAdmin
                  ? "Chưa có bảng nào.\nHãy tạo bảng đầu tiên!"
                  : "Chưa có bảng nào.\nChờ máy Quản lý tạo bảng..."}
              </Text>
            }
          />

          {isAdmin && (
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                placeholder="Tên bảng mới..."
                placeholderTextColor="#9AA0B5"
                value={boardName}
                onChangeText={setBoardName}
                onSubmitEditing={handleAddBoard}
                returnKeyType="done"
              />
              <TouchableOpacity style={styles.addBtn} onPress={handleAddBoard}>
                <Text style={styles.addBtnText}>Tạo</Text>
              </TouchableOpacity>
            </View>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // ─── Màn hình 3: Tasks của board ─────────────────────────
  const renderItem = ({ item }) => {
    const isEditing = editingId === item.id;
    return (
      <View style={styles.card}>
        {isEditing ? (
          <TextInput
            style={styles.editInput}
            value={editText}
            onChangeText={setEditText}
            onSubmitEditing={confirmEdit}
            autoFocus
            returnKeyType="done"
          />
        ) : (
          <TouchableOpacity
            style={styles.left}
            disabled={!isAdmin}
            onPress={() => dispatch(toggleTask({ id: item.id, done: item.done, boardId: selectedBoard.id }))}
            onLongPress={isAdmin ? () => { setEditingId(item.id); setEditText(item.title); } : undefined}
          >
            <View style={[styles.circle, item.done && styles.circleDone]}>
              {item.done && <Text style={styles.checkMark}>✓</Text>}
            </View>
            <Text style={[styles.taskText, item.done && styles.taskTextDone]}>
              {item.title}
            </Text>
          </TouchableOpacity>
        )}

        {isEditing ? (
          <View style={styles.editActions}>
            <TouchableOpacity onPress={confirmEdit} hitSlop={10}>
              <Text style={styles.confirmEdit}>✓</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setEditingId(null)} hitSlop={10} style={{ marginLeft: 10 }}>
              <Text style={styles.cancelEdit}>✕</Text>
            </TouchableOpacity>
          </View>
        ) : isAdmin ? (
          <TouchableOpacity
            onPress={() => dispatch(deleteTask({ id: item.id, boardId: selectedBoard.id }))}
            hitSlop={10}
          >
            <Text style={styles.delete}>✕</Text>
          </TouchableOpacity>
        ) : (
          <View style={[styles.badge, item.done ? styles.badgeDone : styles.badgeTodo]}>
            <Text style={item.done ? styles.badgeTextDone : styles.badgeTextTodo}>
              {item.done ? "Xong" : "Chưa"}
            </Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <View style={[styles.header, { backgroundColor: selectedBoard.color }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{selectedBoard.name}</Text>
          <Text style={styles.subtitle}>
            {isAdmin ? "Chế độ Quản lý" : "Chế độ Hiển thị"}
          </Text>
        </View>
        <View style={styles.statusBox}>
          <View style={[styles.dot, { backgroundColor: connected ? "#2ECC71" : "#E74C3C" }]} />
          <Text style={styles.statusText}>{connected ? "Live" : "Mất kết nối"}</Text>
        </View>
      </View>

      <View style={styles.filterRow}>
        {[
          { key: "all", label: "Tất cả" },
          { key: "todo", label: "Chưa xong" },
          { key: "done", label: "Đã xong" },
        ].map(({ key, label }) => (
          <TouchableOpacity
            key={key}
            style={[styles.filterBtn, filter === key && styles.filterBtnActive]}
            onPress={() => handleFilterChange(key)}
          >
            <Text style={[styles.filterText, filter === key && styles.filterTextActive]}>
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {isAdmin && (
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Nhập việc cần làm..."
              placeholderTextColor="#9AA0B5"
              value={text}
              onChangeText={setText}
              onSubmitEditing={handleAdd}
              returnKeyType="done"
            />
            <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
              <Text style={styles.addBtnText}>Thêm</Text>
            </TouchableOpacity>
          </View>
        )}

        {!isAdmin && (
          <View style={styles.summary}>
            <Text style={styles.summaryText}>
              {tasks.length} công việc · {tasks.filter((t) => t.done).length} hoàn thành
            </Text>
          </View>
        )}

        <FlatList
          data={filteredTasks}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.empty}>
              {isAdmin
                ? "Bảng trống. Thêm việc đầu tiên!"
                : "Bảng đang trống.\nChờ máy Quản lý thêm dữ liệu..."}
            </Text>
          }
        />

        <TouchableOpacity style={styles.switchRole} onPress={() => setSelectedBoard(null)}>
          <Text style={styles.switchText}>← Quay lại danh sách bảng</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F4F5FB" },

  // ── Role screen ──────────────────────────────────────────
  chooseWrap: { flex: 1, justifyContent: "center", paddingHorizontal: 28 },
  brand: { fontSize: 40, fontWeight: "800", color: PRIMARY, textAlign: "center" },
  chooseSub: { textAlign: "center", color: "#8A8FA3", marginBottom: 36, marginTop: 6, fontSize: 15 },
  roleBtn: {
    backgroundColor: "#fff", borderRadius: 18, padding: 20, marginBottom: 16,
    flexDirection: "row", alignItems: "center", gap: 16,
    borderWidth: 2, borderColor: PRIMARY,
    shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 2,
  },
  roleBtnAlt: { borderColor: "#E2E4F0" },
  roleIcon: { fontSize: 34 },
  roleTitle: { fontSize: 19, fontWeight: "700", color: "#2D2D44" },
  roleDesc: { fontSize: 13, color: "#8A8FA3", marginTop: 2 },

  // ── Header ───────────────────────────────────────────────
  header: {
    backgroundColor: PRIMARY, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 22,
    borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
  },
  title: { color: "#fff", fontSize: 26, fontWeight: "800", letterSpacing: 0.5 },
  subtitle: { color: "rgba(255,255,255,0.75)", fontSize: 13, marginTop: 2 },
  statusBox: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.18)", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20,
  },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  statusText: { color: "#fff", fontSize: 12, fontWeight: "600" },

  // ── Boards screen ────────────────────────────────────────
  boardScreenTitle: {
    fontSize: 15, fontWeight: "700", color: "#8A8FA3",
    paddingHorizontal: 20, paddingTop: 18, paddingBottom: 6,
  },
  boardList: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 16 },
  boardCard: {
    backgroundColor: "#fff", borderRadius: 14, paddingVertical: 16, paddingHorizontal: 16,
    marginBottom: 10, flexDirection: "row", alignItems: "center",
    borderLeftWidth: 5,
    shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 5, shadowOffset: { width: 0, height: 2 }, elevation: 1,
  },
  boardDot: { width: 12, height: 12, borderRadius: 6, marginRight: 12 },
  boardName: { flex: 1, fontSize: 16, fontWeight: "700", color: "#2D2D44" },
  boardDelete: { color: "#E74C3C", fontSize: 16, fontWeight: "700", paddingLeft: 8 },

  // ── Shared input row ─────────────────────────────────────
  inputRow: { flexDirection: "row", padding: 16, gap: 10 },
  input: {
    flex: 1, backgroundColor: "#fff", borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12,
    fontSize: 15, color: "#2D2D44",
    shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  addBtn: { backgroundColor: PRIMARY, borderRadius: 14, paddingHorizontal: 20, justifyContent: "center" },
  addBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },

  // ── Filter tabs ──────────────────────────────────────────
  filterRow: {
    flexDirection: "row", paddingHorizontal: 16, paddingTop: 14, paddingBottom: 2, gap: 8,
  },
  filterBtn: {
    flex: 1, paddingVertical: 8, borderRadius: 10, backgroundColor: "#fff",
    alignItems: "center", borderWidth: 1.5, borderColor: "#E2E4F0",
  },
  filterBtnActive: { backgroundColor: PRIMARY, borderColor: PRIMARY },
  filterText: { fontSize: 13, fontWeight: "600", color: "#8A8FA3" },
  filterTextActive: { color: "#fff" },

  // ── Task list ────────────────────────────────────────────
  summary: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4 },
  summaryText: { color: "#8A8FA3", fontSize: 13, fontWeight: "600" },

  list: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 },
  card: {
    backgroundColor: "#fff", borderRadius: 14, paddingVertical: 14, paddingHorizontal: 16,
    marginBottom: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 5, shadowOffset: { width: 0, height: 2 }, elevation: 1,
  },
  left: { flexDirection: "row", alignItems: "center", flex: 1 },
  circle: {
    width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: PRIMARY,
    marginRight: 12, justifyContent: "center", alignItems: "center",
  },
  circleDone: { backgroundColor: PRIMARY },
  checkMark: { color: "#fff", fontSize: 14, fontWeight: "800" },
  taskText: { fontSize: 15, color: "#2D2D44", flex: 1 },
  taskTextDone: { textDecorationLine: "line-through", color: "#A0A4B8" },
  delete: { color: "#E74C3C", fontSize: 18, fontWeight: "700", paddingLeft: 8 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeDone: { backgroundColor: "#E6F9EE" },
  badgeTodo: { backgroundColor: "#FFF1E6" },
  badgeTextDone: { color: "#1E9E5A", fontSize: 12, fontWeight: "700" },
  badgeTextTodo: { color: "#E08B2E", fontSize: 12, fontWeight: "700" },

  // ── Edit mode ────────────────────────────────────────────
  editInput: {
    flex: 1, backgroundColor: "#F4F5FB", borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 8, fontSize: 15, color: "#2D2D44",
    borderWidth: 1.5, borderColor: PRIMARY,
  },
  editActions: { flexDirection: "row", alignItems: "center", marginLeft: 8 },
  confirmEdit: { color: "#1E9E5A", fontSize: 18, fontWeight: "800" },
  cancelEdit: { color: "#E74C3C", fontSize: 16, fontWeight: "700" },

  // ── Footer ───────────────────────────────────────────────
  empty: { textAlign: "center", color: "#9AA0B5", marginTop: 60, fontSize: 15, lineHeight: 22 },
  switchRole: { alignItems: "center", paddingVertical: 12 },
  switchText: { color: "#8A8FA3", fontSize: 13, fontWeight: "600" },
});
