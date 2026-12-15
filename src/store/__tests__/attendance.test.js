import { describe, expect, it } from 'vitest';
import { createAttendanceStore } from '../index';
import {
  selectGlobalKpis,
  selectStudentSummaries,
  selectThresholdAlerts,
} from '../selectors';
import { markAttendance, saveAttendanceAsync } from '../slices/attendanceSlice';
import { setThresholdPercent } from '../slices/filtersSlice';
import {
  addStudent,
  deleteStudent,
  fetchStudentsAsync,
  updateStudent,
} from '../slices/studentsSlice';

describe('AttendX Redux Toolkit Store', () => {
  it('supports adding, updating, and deleting student records', () => {
    const store = createAttendanceStore({});
    const initialCount = store.getState().students.items.length;

    store.dispatch(
      addStudent({
        id: 'STU-9999',
        name: 'Test Student',
        department: 'CSE',
        semester: 'Sem 6',
        section: 'A',
        email: 'test@campus.edu',
      })
    );
    expect(store.getState().students.items.length).toBe(initialCount + 1);

    store.dispatch(
      updateStudent({
        id: 'STU-9999',
        name: 'Updated Student',
      })
    );
    const found = store.getState().students.items.find((s) => s.id === 'STU-9999');
    expect(found.name).toBe('Updated Student');

    store.dispatch(deleteStudent('STU-9999'));
    expect(store.getState().students.items.length).toBe(initialCount);
  });

  it('prevents duplicate attendance entries and updates percentages + threshold alerts', () => {
    const store = createAttendanceStore({});

    store.dispatch(
      addStudent({
        id: 'STU-5001',
        name: 'Low Attendance Student',
        department: 'CSE',
        semester: 'Sem 6',
        section: 'A',
        email: 'low@campus.edu',
      })
    );

    // Mark same student/subject/date twice with allowUpdate: false -> duplicate blocked
    store.dispatch(
      markAttendance({
        date: '2026-12-10',
        subjectId: 'CS601',
        studentId: 'STU-5001',
        status: 'A',
        allowUpdate: false,
      })
    );
    store.dispatch(
      markAttendance({
        date: '2026-12-10',
        subjectId: 'CS601',
        studentId: 'STU-5001',
        status: 'P',
        allowUpdate: false,
      })
    );

    expect(store.getState().attendance.duplicateWarning).toContain('Duplicate prevented');

    // Add second session absent -> 0% attendance -> triggers default 45% alert
    store.dispatch(
      markAttendance({
        date: '2026-12-11',
        subjectId: 'CS601',
        studentId: 'STU-5001',
        status: 'A',
      })
    );

    store.dispatch(setThresholdPercent(45));
    const alerts = selectThresholdAlerts(store.getState());
    expect(alerts.some((s) => s.id === 'STU-5001' && s.percentage === 0)).toBe(true);

    const summaries = selectStudentSummaries(store.getState());
    const studentSummary = summaries.find((s) => s.id === 'STU-5001');
    expect(studentSummary.totalSessions).toBe(2);
    expect(studentSummary.absent).toBe(2);
  });

  it('handles async thunks, KPI totals, and middleware action logging', async () => {
    const store = createAttendanceStore({});
    await store.dispatch(fetchStudentsAsync({ simulateError: true }));
    expect(store.getState().students.status).toBe('failed');

    await store.dispatch(fetchStudentsAsync({ simulateError: false }));
    expect(store.getState().students.status).toBe('succeeded');

    await store.dispatch(saveAttendanceAsync({ simulateError: false }));
    expect(store.getState().attendance.saveStatus).toBe('succeeded');

    const kpis = selectGlobalKpis(store.getState());
    expect(kpis.totalStudents).toBeGreaterThan(0);
    expect(store.getState().monitor.logs.length).toBeGreaterThan(0);
  });
});
