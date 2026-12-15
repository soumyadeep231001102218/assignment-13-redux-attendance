import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { buildRecordKey, getSeedAttendanceRecords } from '../../data/seedData';

export const saveAttendanceAsync = createAsyncThunk(
  'attendance/saveAttendanceAsync',
  async ({ simulateError = false } = {}, { getState, rejectWithValue }) => {
    await new Promise((r) => setTimeout(r, 280));
    if (simulateError) {
      return rejectWithValue('Central server failed to commit attendance batch.');
    }
    const count = Object.keys(getState().attendance.recordsByKey).length;
    return { savedAt: new Date().toISOString(), count };
  }
);

const initialState = {
  // Keyed by `${date}__${subjectId}__${studentId}` to strictly prevent duplicate entries
  recordsByKey: getSeedAttendanceRecords(),
  saveStatus: 'idle',
  saveError: null,
  lastSavedAt: null,
  duplicateWarning: '',
};

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState,
  reducers: {
    markAttendance(state, action) {
      const { date, subjectId, studentId, status, allowUpdate = true } = action.payload;
      const key = buildRecordKey(date, subjectId, studentId);
      const alreadyExists = Boolean(state.recordsByKey[key]);

      if (alreadyExists && !allowUpdate) {
        state.duplicateWarning = `Duplicate prevented: ${studentId} already marked for ${subjectId} on ${date}.`;
        return;
      }

      state.duplicateWarning = '';
      state.recordsByKey[key] = {
        key,
        date,
        subjectId,
        studentId,
        status,
        updatedAt: new Date().toISOString(),
      };
    },
    markClassBulk(state, action) {
      const { date, subjectId, studentIds, status } = action.payload;
      state.duplicateWarning = '';
      for (const studentId of studentIds) {
        const key = buildRecordKey(date, subjectId, studentId);
        state.recordsByKey[key] = {
          key,
          date,
          subjectId,
          studentId,
          status,
          updatedAt: new Date().toISOString(),
        };
      }
    },
    deleteAttendanceByStudent(state, action) {
      const studentId = action.payload;
      for (const key of Object.keys(state.recordsByKey)) {
        if (state.recordsByKey[key].studentId === studentId) {
          delete state.recordsByKey[key];
        }
      }
    },
    clearDuplicateWarning(state) {
      state.duplicateWarning = '';
    },
    resetAttendance(state) {
      state.recordsByKey = getSeedAttendanceRecords();
      state.duplicateWarning = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(saveAttendanceAsync.pending, (state) => {
        state.saveStatus = 'loading';
        state.saveError = null;
      })
      .addCase(saveAttendanceAsync.fulfilled, (state, action) => {
        state.saveStatus = 'succeeded';
        state.lastSavedAt = action.payload.savedAt;
      })
      .addCase(saveAttendanceAsync.rejected, (state, action) => {
        state.saveStatus = 'failed';
        state.saveError = action.payload || 'Save failed';
      });
  },
});

export const {
  markAttendance,
  markClassBulk,
  deleteAttendanceByStudent,
  clearDuplicateWarning,
  resetAttendance,
} = attendanceSlice.actions;

export default attendanceSlice.reducer;
