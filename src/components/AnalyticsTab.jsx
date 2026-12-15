import { useDispatch, useSelector } from 'react-redux';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle } from 'lucide-react';
import {
  selectDateSummaries,
  selectFilters,
  selectStudentSummaries,
  selectSubjectSummaries,
  selectThresholdAlerts,
} from '../store/selectors';
import { setThresholdPercent } from '../store/slices/filtersSlice';

export default function AnalyticsTab() {
  const dispatch = useDispatch();
  const filters = useSelector(selectFilters);
  const studentSummaries = useSelector(selectStudentSummaries);
  const thresholdAlerts = useSelector(selectThresholdAlerts);
  const subjectSummaries = useSelector(selectSubjectSummaries);
  const dateSummaries = useSelector(selectDateSummaries);

  const chartStudents = studentSummaries
    .filter((s) => s.totalSessions > 0)
    .map((s) => ({
      name: s.name.split(' ')[0],
      fullName: s.name,
      percentage: s.percentage,
    }));

  const chartSubjects = subjectSummaries
    .filter((s) => s.total > 0)
    .map((s) => ({
      name: s.code,
      value: s.percentage,
    }));

  return (
    <div>
      {/* Threshold Defaulters Card */}
      <section className="card">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            marginBottom: 14,
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={18} color="#f59e0b" />
              Low Attendance Threshold Monitor (&lt; {filters.thresholdPercent}%)
            </h2>
            <small style={{ color: 'var(--text-muted)' }}>
              Adjust threshold to flag students requiring attendance intervention
            </small>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input
              aria-label="Attendance threshold percentage"
              type="range"
              min={20}
              max={90}
              step={5}
              value={filters.thresholdPercent}
              onChange={(e) => dispatch(setThresholdPercent(e.target.value))}
            />
            <strong>{filters.thresholdPercent}%</strong>
          </div>
        </div>

        {thresholdAlerts.length === 0 ? (
          <div style={{ color: 'var(--present)', fontSize: '0.9rem' }}>
            All tracked students meet or exceed the {filters.thresholdPercent}% attendance threshold.
          </div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {thresholdAlerts.map((st) => (
              <div
                key={st.id}
                className="alert-banner alert-danger"
                style={{ margin: 0, flex: '1 1 250px' }}
              >
                <div>
                  <strong>{st.name}</strong> ({st.id})
                  <div style={{ fontSize: '0.78rem' }}>
                    {st.attended}/{st.totalSessions} sessions attended
                  </div>
                </div>
                <strong style={{ fontSize: '1.15rem' }}>{st.percentage}%</strong>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Charts */}
      <div className="charts-2">
        <section className="card">
          <h2 style={{ margin: '0 0 12px', fontSize: '1.1rem' }}>
            Student Attendance Percentages
          </h2>
          <div style={{ width: '100%', height: 290 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartStudents}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={12} unit="%" />
                <Tooltip formatter={(v) => `${v}%`} />
                <Bar dataKey="percentage" name="Attendance %" radius={[6, 6, 0, 0]}>
                  {chartStudents.map((entry) => (
                    <Cell
                      key={entry.fullName}
                      fill={
                        entry.percentage < filters.thresholdPercent
                          ? '#ef4444'
                          : '#10b981'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card">
          <h2 style={{ margin: '0 0 12px', fontSize: '1.1rem' }}>
            Subject Attendance Rates
          </h2>
          <div style={{ width: '100%', height: 290 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartSubjects}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={88}
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {chartSubjects.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={['#0ea5e9', '#10b981', '#8b5cf6', '#f59e0b'][idx % 4]}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `${v}%`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Summaries by Subject & Date */}
      <div className="charts-2">
        <section className="card">
          <h2 style={{ margin: '0 0 12px', fontSize: '1.05rem' }}>Summary by Subject</h2>
          <div className="table-wrap">
            <table style={{ minWidth: 420 }}>
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Attended</th>
                  <th>Absent</th>
                  <th>Rate</th>
                </tr>
              </thead>
              <tbody>
                {subjectSummaries.map((sub) => (
                  <tr key={sub.id}>
                    <td>
                      <strong>{sub.code}</strong> — {sub.name}
                    </td>
                    <td>{sub.attended}</td>
                    <td>{sub.absent}</td>
                    <td>
                      <strong>{sub.percentage}%</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <h2 style={{ margin: '0 0 12px', fontSize: '1.05rem' }}>Summary by Date</h2>
          <div className="table-wrap">
            <table style={{ minWidth: 420 }}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>P</th>
                  <th>A</th>
                  <th>L</th>
                  <th>PL/E</th>
                </tr>
              </thead>
              <tbody>
                {dateSummaries.map((d) => (
                  <tr key={d.date}>
                    <td>
                      <strong>{d.date}</strong>
                    </td>
                    <td>{d.present}</td>
                    <td>{d.absent}</td>
                    <td>{d.late}</td>
                    <td>{d.special}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
