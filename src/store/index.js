import { configureStore } from '@reduxjs/toolkit';
import { monitorMiddleware } from './middleware/monitorMiddleware';
import {
  loadPersistedAttendanceState,
  savePersistedAttendanceState,
} from './persistence';
import attendanceReducer from './slices/attendanceSlice';
import filtersReducer, { setThresholdPercent } from './slices/filtersSlice';
import monitorReducer from './slices/monitorSlice';
import studentsReducer from './slices/studentsSlice';
import subjectsReducer from './slices/subjectsSlice';

export function createAttendanceStore(preloaded) {
  const persisted = preloaded ?? loadPersistedAttendanceState();

  const store = configureStore({
    reducer: {
      students: studentsReducer,
      subjects: subjectsReducer,
      attendance: attendanceReducer,
      filters: filtersReducer,
      monitor: monitorReducer,
    },
    preloadedState: persisted?.students
      ? {
          students: persisted.students,
          subjects: persisted.subjects,
          attendance: persisted.attendance,
        }
      : undefined,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(monitorMiddleware),
  });

  if (typeof persisted?.thresholdPercent === 'number') {
    store.dispatch(setThresholdPercent(persisted.thresholdPercent));
  }

  return store;
}

export const store = createAttendanceStore();

store.subscribe(() => {
  savePersistedAttendanceState(store.getState());
});
