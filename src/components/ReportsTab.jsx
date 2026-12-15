import { useDispatch, useSelector } from 'react-redux';
import { Download } from 'lucide-react';
import { SEMESTERS } from '../data/seedData';
import {
  selectFilteredReportRows,
  selectFilters,
  selectStudents,
  selectSubjects,
} from '../store/selectors';
import { setReportFilters } from '../store/slices/filtersSlice';
import { exportReportCsv } from '../utils/csvExport';

export default function ReportsTab() {
  const dispatch = useDispatch();
  const filters = useSelector(selectFilters);
  const students = useSelector(selectStudents);
  const subjects = useSelector(selectSubjects);
  const rows = useSelector(selectFilteredReportRows);

  return (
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
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
            Daily &amp; Monthly Attendance Reports
          </h2>
          <small style={{ color: 'var(--text-muted)' }}>
            Filter by student, subject, semester, or date range and export to CSV
          </small>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className={`btn ${filters.reportMode === 'daily' ? 'btn-primary' : ''}`}
            onClick={() => dispatch(setReportFilters({ reportMode: 'daily' }))}
          >
            Daily Report
          </button>
          <button
            type="button"
            className={`btn ${filters.reportMode === 'monthly' ? 'btn-primary' : ''}`}
            onClick={() => dispatch(setReportFilters({ reportMode: 'monthly' }))}
          >
            Monthly Report
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => exportReportCsv(rows, filters.reportMode)}
            disabled={rows.length === 0}
          >
            <Download size={15} /> Export CSV
          </button>
        </div>
      </div>

      <div className="controls-grid">
        <select
          className="select"
          value={filters.reportStudentId}
          onChange={(e) =>
            dispatch(setReportFilters({ reportStudentId: e.target.value }))
          }
        >
          <option value="All">All Students</option>
          {students.map((s) => (
            <option key={s.id} value={s.id}>
              {s.id} — {s.name}
            </option>
          ))}
        </select>

        <select
          className="select"
          value={filters.reportSubjectId}
          onChange={(e) =>
            dispatch(setReportFilters({ reportSubjectId: e.target.value }))
          }
        >
          <option value="All">All Subjects</option>
          {subjects.map((sub) => (
            <option key={sub.id} value={sub.id}>
              {sub.code} — {sub.name}
            </option>
          ))}
        </select>

        <select
          className="select"
          value={filters.reportSemester}
          onChange={(e) =>
            dispatch(setReportFilters({ reportSemester: e.target.value }))
          }
        >
          <option value="All">All Semesters</option>
          {SEMESTERS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <input
          type="date"
          className="input"
          aria-label="Report start date"
          value={filters.reportDateFrom}
          onChange={(e) =>
            dispatch(setReportFilters({ reportDateFrom: e.target.value }))
          }
        />

        <input
          type="date"
          className="input"
          aria-label="Report end date"
          value={filters.reportDateTo}
          onChange={(e) =>
            dispatch(setReportFilters({ reportDateTo: e.target.value }))
          }
        />
      </div>

      <div className="table-wrap">
        {filters.reportMode === 'daily' ? (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Student ID</th>
                <th>Name</th>
                <th>Semester</th>
                <th>Subject</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    No daily records match these report filters.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id}>
                    <td>{r.date}</td>
                    <td>
                      <strong>{r.studentId}</strong>
                    </td>
                    <td>{r.studentName}</td>
                    <td>{r.semester}</td>
                    <td>{r.subject}</td>
                    <td>
                      <strong>{r.status}</strong>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th>Subject</th>
                <th>Total</th>
                <th>P</th>
                <th>A</th>
                <th>L</th>
                <th>PL</th>
                <th>E</th>
                <th>Attendance %</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    No monthly records match these report filters.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <strong>{r.period}</strong>
                    </td>
                    <td>{r.subject}</td>
                    <td>{r.total}</td>
                    <td>{r.P}</td>
                    <td>{r.A}</td>
                    <td>{r.L}</td>
                    <td>{r.PL}</td>
                    <td>{r.E}</td>
                    <td>
                      <strong>{r.rate}%</strong>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
