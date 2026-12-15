import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AlertTriangle, CheckCircle2, Lock, Save, Unlock } from 'lucide-react';
import {
  ATTENDANCE_STATUSES,
  SECTIONS,
  SEMESTERS,
} from '../data/seedData';
import { selectClassRoster, selectFilters, selectSubjects } from '../store/selectors';
import {
  clearDuplicateWarning,
  markAttendance,
  markClassBulk,
  saveAttendanceAsync,
} from '../store/slices/attendanceSlice';
import {
  setSessionDate,
  setSessionSection,
  setSessionSemester,
  setSessionSubjectId,
} from '../store/slices/filtersSlice';

export default function AttendanceMarkerTab() {
  const dispatch = useDispatch();
  const filters = useSelector(selectFilters);
  const subjects = useSelector(selectSubjects);
  const roster = useSelector(selectClassRoster);
  const { duplicateWarning, saveStatus, saveError, lastSavedAt } = useSelector(
    (state) => state.attendance
  );

  const [lockDuplicates, setLockDuplicates] = useState(false);

  const handleMark = (studentId, status) => {
    dispatch(
      markAttendance({
        date: filters.sessionDate,
        subjectId: filters.sessionSubjectId,
        studentId,
        status,
        allowUpdate: !lockDuplicates,
      })
    );
  };

  const handleMarkAllPresent = () => {
    dispatch(
      markClassBulk({
        date: filters.sessionDate,
        subjectId: filters.sessionSubjectId,
        studentIds: roster.map((s) => s.id),
        status: 'P',
      })
    );
  };

  return (
    <div>
      <section className="card">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Class Attendance Session</h2>
            <small style={{ color: 'var(--text-muted)' }}>
              Select date, subject, semester &amp; section. Duplicate entries per (student, subject, date) are prevented automatically.
            </small>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setLockDuplicates((v) => !v);
                dispatch(clearDuplicateWarning());
              }}
              title="Toggle strict duplicate lock vs update mode"
            >
              {lockDuplicates ? <Lock size={15} /> : <Unlock size={15} />}
              {lockDuplicates ? 'Strict Duplicate Lock: ON' : 'Update Existing: ON'}
            </button>

            <button
              type="button"
              className="btn"
              onClick={handleMarkAllPresent}
              disabled={roster.length === 0}
            >
              Mark Class Present (P)
            </button>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => dispatch(saveAttendanceAsync())}
              disabled={saveStatus === 'loading'}
            >
              <Save size={15} />
              {saveStatus === 'loading' ? 'Saving Batch...' : 'Save Centrally'}
            </button>
          </div>
        </div>

        <div className="controls-grid">
          <label style={{ display: 'grid', gap: 5, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Date
            <input
              type="date"
              className="input"
              value={filters.sessionDate}
              onChange={(e) => dispatch(setSessionDate(e.target.value))}
            />
          </label>

          <label style={{ display: 'grid', gap: 5, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Subject
            <select
              className="select"
              value={filters.sessionSubjectId}
              onChange={(e) => dispatch(setSessionSubjectId(e.target.value))}
            >
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.code} — {sub.name}
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: 'grid', gap: 5, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Semester
            <select
              className="select"
              value={filters.sessionSemester}
              onChange={(e) => dispatch(setSessionSemester(e.target.value))}
            >
              {SEMESTERS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: 'grid', gap: 5, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Section
            <select
              className="select"
              value={filters.sessionSection}
              onChange={(e) => dispatch(setSessionSection(e.target.value))}
            >
              {SECTIONS.map((sec) => (
                <option key={sec} value={sec}>
                  Section {sec}
                </option>
              ))}
            </select>
          </label>
        </div>

        {duplicateWarning && (
          <div className="alert-banner alert-warning">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={16} /> {duplicateWarning}
            </span>
            <button
              type="button"
              className="btn"
              style={{ padding: '4px 10px', fontSize: '0.76rem' }}
              onClick={() => dispatch(clearDuplicateWarning())}
            >
              Dismiss
            </button>
          </div>
        )}

        {saveError && (
          <div className="alert-banner alert-danger">{saveError}</div>
        )}

        {saveStatus === 'succeeded' && lastSavedAt && (
          <div className="alert-banner alert-success">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={16} /> Central Redux attendance store synced at{' '}
              {new Date(lastSavedAt).toLocaleTimeString()}
            </span>
          </div>
        )}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Name</th>
                <th>Dept</th>
                <th>Current Mark</th>
                <th>Mark Status (P / A / L / PL / E)</th>
              </tr>
            </thead>
            <tbody>
              {roster.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
                    No students registered for {filters.sessionSemester} Section {filters.sessionSection}.
                  </td>
                </tr>
              ) : (
                roster.map((student) => {
                  const statusMeta = ATTENDANCE_STATUSES.find(
                    (s) => s.code === student.markedStatus
                  );
                  return (
                    <tr key={student.id}>
                      <td>
                        <strong>{student.id}</strong>
                      </td>
                      <td>
                        <div>{student.name}</div>
                        <small style={{ color: 'var(--text-muted)' }}>{student.email}</small>
                      </td>
                      <td>{student.department}</td>
                      <td>
                        {statusMeta ? (
                          <span
                            className="status-pill"
                            style={{ backgroundColor: statusMeta.color }}
                          >
                            {statusMeta.code} • {statusMeta.label}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>Unmarked</span>
                        )}
                      </td>
                      <td>
                        <div className="mark-group">
                          {ATTENDANCE_STATUSES.map((st) => {
                            const isActive = student.markedStatus === st.code;
                            return (
                              <button
                                key={st.code}
                                type="button"
                                className={`mark-btn ${isActive ? 'active' : ''}`}
                                style={isActive ? { backgroundColor: st.color } : undefined}
                                onClick={() => handleMark(student.id, st.code)}
                                title={st.label}
                              >
                                {st.code}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
