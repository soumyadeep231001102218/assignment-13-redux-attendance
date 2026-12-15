import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { INITIAL_STUDENTS } from '../../data/seedData';

export const fetchStudentsAsync = createAsyncThunk(
  'students/fetchStudentsAsync',
  async ({ simulateError = false } = {}, { getState, rejectWithValue }) => {
    await new Promise((r) => setTimeout(r, 260));
    if (simulateError) {
      return rejectWithValue('Failed to sync student roster from API (503).');
    }
    const existing = getState().students.items;
    return existing.length > 0 ? existing : INITIAL_STUDENTS;
  }
);

const initialState = {
  items: INITIAL_STUDENTS,
  status: 'idle',
  error: null,
};

const studentsSlice = createSlice({
  name: 'students',
  initialState,
  reducers: {
    addStudent(state, action) {
      const exists = state.items.some(
        (s) => s.id.toLowerCase() === action.payload.id.trim().toLowerCase()
      );
      if (!exists) {
        state.items.unshift({
          ...action.payload,
          id: action.payload.id.trim().toUpperCase(),
        });
      }
    },
    updateStudent(state, action) {
      const idx = state.items.findIndex((s) => s.id === action.payload.id);
      if (idx !== -1) {
        state.items[idx] = { ...state.items[idx], ...action.payload };
      }
    },
    deleteStudent(state, action) {
      state.items = state.items.filter((s) => s.id !== action.payload);
    },
    resetStudents(state) {
      state.items = INITIAL_STUDENTS;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudentsAsync.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchStudentsAsync.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchStudentsAsync.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Student sync error';
      });
  },
});

export const { addStudent, updateStudent, deleteStudent, resetStudents } =
  studentsSlice.actions;
export default studentsSlice.reducer;
