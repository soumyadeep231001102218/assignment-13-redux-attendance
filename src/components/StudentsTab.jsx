import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Edit3, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { DEPARTMENTS, SECTIONS, SEMESTERS } from '../data/seedData';
import { selectFilteredStudents, selectFilters } from '../store/selectors';
import { deleteAttendanceByStudent } from '../store/slices/attendanceSlice';
import {
  setStudentDepartment,
  setStudentSearch,
  setStudentSection,
  setStudentSemester,
} from '../store/slices/filtersSlice';
import {
  addStudent,
  deleteStudent,
  fetchStudentsAsync,
  updateStudent,
} from '../store/slices/studentsSlice';

const EMPTY_FORM = {
  id: '',
  name: '',
  department: 'CSE',
  semester: 'Sem 6',
  section: 'A',
  email: '',
};

export default function StudentsTab() {
  const dispatch = useDispatch();
  const students = useSelector(selectFilteredStudents);
  const filters = useSelector(selectFilters);
  const { status, error } = useSelector((state) => state.students);

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.id.trim() || !form.name.trim() || !form.email.trim()) {
      setFormError('Student ID, Name, and Email are required.');
      return;
    }
    setFormError('');

    if (editingId) {
      dispatch(updateStudent({ ...form, id: editingId }));
      setEditingId(null);
    } else {
      dispatch(addStudent(form));
    }
    setForm(EMPTY_FORM);
  };

  const handleEdit = (student) => {
    setEditingId(student.id);
    setForm(student);
  };

  const handleDelete = (id) => {
    dispatch(deleteStudent(id));
    dispatch(deleteAttendanceByStudent(id));
  };

  return (
    <div>
      <section className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
            {editingId ? `Edit Student (${editingId})` : 'Register New Student'}
          </h2>
          <button
            type="button"
            className="btn"
            onClick={() => dispatch(fetchStudentsAsync())}
            disabled={status === 'loading'}
          >
            <RefreshCw size={14} /> {status === 'loading' ? 'Syncing...' : 'Sync Roster API'}
          </button>
        </div>

        {error && <div className="alert-banner alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="controls-grid">
            <input
              className="input"
              placeholder="Student ID (e.g. STU-2311)"
              value={form.id}
              disabled={Boolean(editingId)}
              onChange={(e) => setForm({ ...form, id: e.target.value })}
            />
            <input
              className="input"
              placeholder="Full Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <input
              className="input"
              type="email"
              placeholder="Email Address"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <select
              className="select"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <select
              className="select"
              value={form.semester}
              onChange={(e) => setForm({ ...form, semester: e.target.value })}
            >
              {SEMESTERS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              className="select"
              value={form.section}
              onChange={(e) => setForm({ ...form, section: e.target.value })}
            >
              {SECTIONS.map((sec) => (
                <option key={sec} value={sec}>
                  Section {sec}
                </option>
              ))}
            </select>
          </div>

          {formError && (
            <div style={{ color: 'var(--absent)', fontSize: '0.84rem', marginBottom: 10 }}>
              {formError}
            </div>
          )}

          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="btn btn-primary">
              <Plus size={15} /> {editingId ? 'Save Student Changes' : 'Add Student'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <h2 style={{ margin: '0 0 14px', fontSize: '1.1rem' }}>
          Student Records ({students.length})
        </h2>

        <div className="controls-grid">
          <input
            className="input"
            placeholder="Search by Student ID or Name..."
            value={filters.studentSearch}
            onChange={(e) => dispatch(setStudentSearch(e.target.value))}
          />
          <select
            className="select"
            value={filters.studentDepartment}
            onChange={(e) => dispatch(setStudentDepartment(e.target.value))}
          >
            <option value="All">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <select
            className="select"
            value={filters.studentSemester}
            onChange={(e) => dispatch(setStudentSemester(e.target.value))}
          >
            <option value="All">All Semesters</option>
            {SEMESTERS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            className="select"
            value={filters.studentSection}
            onChange={(e) => dispatch(setStudentSection(e.target.value))}
          >
            <option value="All">All Sections</option>
            {SECTIONS.map((sec) => (
              <option key={sec} value={sec}>
                Section {sec}
              </option>
            ))}
          </select>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Department</th>
                <th>Semester</th>
                <th>Section</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    No student records match the selected filters.
                  </td>
                </tr>
              ) : (
                students.map((st) => (
                  <tr key={st.id}>
                    <td>
                      <strong>{st.id}</strong>
                    </td>
                    <td>{st.name}</td>
                    <td>{st.department}</td>
                    <td>{st.semester}</td>
                    <td>{st.section}</td>
                    <td>{st.email}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          className="btn"
                          style={{ padding: '6px 10px' }}
                          onClick={() => handleEdit(st)}
                          aria-label={`Edit ${st.name}`}
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger"
                          style={{ padding: '6px 10px' }}
                          onClick={() => handleDelete(st.id)}
                          aria-label={`Delete ${st.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
