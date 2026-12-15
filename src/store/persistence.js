const STORAGE_KEY = 'attendx_redux_state_v1';

export function loadPersistedAttendanceState() {
  if (typeof localStorage === 'undefined') return undefined;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

export function savePersistedAttendanceState(state) {
  if (typeof localStorage === 'undefined') return;
  try {
    const snapshot = {
      students: {
        items: state.students.items,
        status: 'idle',
        error: null,
      },
      subjects: state.subjects,
      attendance: {
        recordsByKey: state.attendance.recordsByKey,
        saveStatus: 'idle',
        saveError: null,
        lastSavedAt: state.attendance.lastSavedAt,
        duplicateWarning: '',
      },
      thresholdPercent: state.filters.thresholdPercent,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // ignore storage quota errors
  }
}
