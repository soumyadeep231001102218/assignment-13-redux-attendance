export const DEPARTMENTS = ['CSE', 'ECE', 'IT', 'ME', 'EE'];
export const SEMESTERS = ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6', 'Sem 7', 'Sem 8'];
export const SECTIONS = ['A', 'B', 'C'];

export const ATTENDANCE_STATUSES = [
  { code: 'P', label: 'Present', color: '#10b981' },
  { code: 'A', label: 'Absent', color: '#ef4444' },
  { code: 'L', label: 'Late', color: '#f59e0b' },
  { code: 'PL', label: 'Internship Placed', color: '#3b82f6' },
  { code: 'E', label: 'Official Engagement', color: '#8b5cf6' },
];

export const INITIAL_SUBJECTS = [
  { id: 'CS601', code: 'CS-601', name: 'Full Stack Web Development', semester: 'Sem 6' },
  { id: 'CS602', code: 'CS-602', name: 'Database Management Systems', semester: 'Sem 6' },
  { id: 'CS603', code: 'CS-603', name: 'Operating Systems', semester: 'Sem 6' },
  { id: 'CS501', code: 'CS-501', name: 'Computer Networks', semester: 'Sem 5' },
  { id: 'EC601', code: 'EC-601', name: 'Embedded Systems', semester: 'Sem 6' },
];

export const INITIAL_STUDENTS = [
  { id: 'STU-2301', name: 'Soumyadeep Paul', department: 'CSE', semester: 'Sem 6', section: 'A', email: 'soumyadeep@campus.edu' },
  { id: 'STU-2302', name: 'Ananya Chatterjee', department: 'CSE', semester: 'Sem 6', section: 'A', email: 'ananya.c@campus.edu' },
  { id: 'STU-2303', name: 'Rohan Sen', department: 'CSE', semester: 'Sem 6', section: 'A', email: 'rohan.s@campus.edu' },
  { id: 'STU-2304', name: 'Priya Mukherjee', department: 'CSE', semester: 'Sem 6', section: 'A', email: 'priya.m@campus.edu' },
  { id: 'STU-2305', name: 'Vikramaditya Bose', department: 'CSE', semester: 'Sem 6', section: 'A', email: 'vikram.b@campus.edu' },
  { id: 'STU-2306', name: 'Sneha Roy', department: 'CSE', semester: 'Sem 6', section: 'B', email: 'sneha.r@campus.edu' },
  { id: 'STU-2307', name: 'Arjun Dasgupta', department: 'IT', semester: 'Sem 6', section: 'A', email: 'arjun.d@campus.edu' },
  { id: 'STU-2308', name: 'Meera Iyer', department: 'ECE', semester: 'Sem 6', section: 'A', email: 'meera.i@campus.edu' },
  { id: 'STU-2309', name: 'Kabir Sharma', department: 'CSE', semester: 'Sem 5', section: 'A', email: 'kabir.s@campus.edu' },
  { id: 'STU-2310', name: 'Ishita Banerjee', department: 'CSE', semester: 'Sem 5', section: 'B', email: 'ishita.b@campus.edu' },
];

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

export function buildRecordKey(date, subjectId, studentId) {
  return `${date}__${subjectId}__${studentId}`;
}

export function getSeedAttendanceRecords() {
  const d1 = daysAgo(4);
  const d2 = daysAgo(2);
  const d3 = daysAgo(0);

  const seed = [
    // Day 1 - CS601
    { date: d1, subjectId: 'CS601', studentId: 'STU-2301', status: 'P' },
    { date: d1, subjectId: 'CS601', studentId: 'STU-2302', status: 'P' },
    { date: d1, subjectId: 'CS601', studentId: 'STU-2303', status: 'A' },
    { date: d1, subjectId: 'CS601', studentId: 'STU-2304', status: 'PL' },
    { date: d1, subjectId: 'CS601', studentId: 'STU-2305', status: 'A' },
    // Day 2 - CS601
    { date: d2, subjectId: 'CS601', studentId: 'STU-2301', status: 'P' },
    { date: d2, subjectId: 'CS601', studentId: 'STU-2302', status: 'L' },
    { date: d2, subjectId: 'CS601', studentId: 'STU-2303', status: 'A' },
    { date: d2, subjectId: 'CS601', studentId: 'STU-2304', status: 'PL' },
    { date: d2, subjectId: 'CS601', studentId: 'STU-2305', status: 'E' },
    // Day 2 - CS602
    { date: d2, subjectId: 'CS602', studentId: 'STU-2301', status: 'P' },
    { date: d2, subjectId: 'CS602', studentId: 'STU-2302', status: 'P' },
    { date: d2, subjectId: 'CS602', studentId: 'STU-2303', status: 'A' },
    { date: d2, subjectId: 'CS602', studentId: 'STU-2304', status: 'P' },
    { date: d2, subjectId: 'CS602', studentId: 'STU-2305', status: 'A' },
    // Today - CS601
    { date: d3, subjectId: 'CS601', studentId: 'STU-2301', status: 'P' },
    { date: d3, subjectId: 'CS601', studentId: 'STU-2302', status: 'P' },
    { date: d3, subjectId: 'CS601', studentId: 'STU-2303', status: 'L' },
    { date: d3, subjectId: 'CS601', studentId: 'STU-2304', status: 'PL' },
    { date: d3, subjectId: 'CS601', studentId: 'STU-2305', status: 'A' },
  ];

  const byKey = {};
  for (const r of seed) {
    const key = buildRecordKey(r.date, r.subjectId, r.studentId);
    byKey[key] = { ...r, key, updatedAt: new Date().toISOString() };
  }
  return byKey;
}
