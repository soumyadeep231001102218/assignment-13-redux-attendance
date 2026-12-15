import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Activity,
  BarChart3,
  CheckSquare,
  FileSpreadsheet,
  GraduationCap,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import AnalyticsTab from './components/AnalyticsTab';
import AttendanceMarkerTab from './components/AttendanceMarkerTab';
import ReportsTab from './components/ReportsTab';
import StudentsTab from './components/StudentsTab';
import { selectGlobalKpis } from './store/selectors';
import { clearLogs } from './store/slices/monitorSlice';

export default function App() {
  const dispatch = useDispatch();
  const kpis = useSelector(selectGlobalKpis);
  const logs = useSelector((state) => state.monitor.logs);

  const [activeTab, setActiveTab] = useState('attendance');
  const [monitorOpen, setMonitorOpen] = useState(false);

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-badge">
            <GraduationCap size={22} />
          </div>
          <div>
            <h1>AttendX — Student Attendance Management</h1>
            <p>
              Redux Toolkit Multi-Slice Store • Memoized Selectors • Threshold Alerts &amp; CSV Reports
            </p>
          </div>
        </div>

        <button type="button" className="btn" onClick={() => setMonitorOpen(true)}>
          <Activity size={16} /> Redux Action Monitor ({logs.length})
        </button>
      </header>

      <section className="kpi-grid" aria-label="Attendance Summary Metrics">
        <article className="kpi-card">
          <small>Total Students</small>
          <strong>{kpis.totalStudents}</strong>
        </article>
        <article className="kpi-card">
          <small>Present (P)</small>
          <strong style={{ color: 'var(--present)' }}>{kpis.presentCount}</strong>
        </article>
        <article className="kpi-card">
          <small>Absent (A)</small>
          <strong style={{ color: 'var(--absent)' }}>{kpis.absentCount}</strong>
        </article>
        <article className="kpi-card">
          <small>Late (L)</small>
          <strong style={{ color: 'var(--late)' }}>{kpis.lateCount}</strong>
        </article>
        <article className="kpi-card">
          <small>Internship / Official (PL/E)</small>
          <strong style={{ color: 'var(--pl)' }}>{kpis.specialCount}</strong>
        </article>
      </section>

      <nav className="tabs" aria-label="Workspace Sections">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'attendance' ? 'active' : ''}`}
          onClick={() => setActiveTab('attendance')}
        >
          <CheckSquare size={16} /> Mark Attendance
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'students' ? 'active' : ''}`}
          onClick={() => setActiveTab('students')}
        >
          <Users size={16} /> Student Directory
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          <BarChart3 size={16} /> Analytics &amp; Alerts
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'reports' ? 'active' : ''}`}
          onClick={() => setActiveTab('reports')}
        >
          <FileSpreadsheet size={16} /> Reports &amp; CSV
        </button>
      </nav>

      <main>
        {activeTab === 'attendance' && <AttendanceMarkerTab />}
        {activeTab === 'students' && <StudentsTab />}
        {activeTab === 'analytics' && <AnalyticsTab />}
        {activeTab === 'reports' && <ReportsTab />}
      </main>

      {monitorOpen && (
        <div className="drawer-backdrop" onClick={() => setMonitorOpen(false)}>
          <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>Redux Middleware Action Log</strong>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn"
                  style={{ padding: 6 }}
                  onClick={() => dispatch(clearLogs())}
                >
                  <Trash2 size={14} />
                </button>
                <button
                  type="button"
                  className="btn"
                  style={{ padding: 6 }}
                  onClick={() => setMonitorOpen(false)}
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {logs.map((log) => (
              <div
                key={log.id}
                style={{
                  background: 'var(--bg)',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: '9px 11px',
                  fontSize: '0.8rem',
                }}
              >
                <div style={{ fontWeight: 700, color: log.isError ? 'var(--absent)' : '#38bdf8' }}>
                  {log.type}
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem', marginTop: 2 }}>
                  {log.timestamp}
                </div>
              </div>
            ))}
          </aside>
        </div>
      )}
    </div>
  );
}
