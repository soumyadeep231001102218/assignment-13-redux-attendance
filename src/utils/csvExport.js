function escapeCsv(val) {
  const s = String(val ?? '');
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function exportReportCsv(rows, mode = 'daily') {
  if (!rows.length) return;

  const headers =
    mode === 'monthly'
      ? ['Month', 'Subject', 'Total Records', 'Present', 'Absent', 'Late', 'Internship (PL)', 'Official (E)', 'Attendance %']
      : ['Date', 'Student ID', 'Student Name', 'Semester', 'Subject', 'Status'];

  const dataRows = rows.map((r) =>
    mode === 'monthly'
      ? [r.period, r.subject, r.total, r.P, r.A, r.L, r.PL, r.E, `${r.rate}%`]
      : [r.date, r.studentId, r.studentName, r.semester, r.subject, r.status]
  );

  const csv = [
    headers.map(escapeCsv).join(','),
    ...dataRows.map((row) => row.map(escapeCsv).join(',')),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `attendance-${mode}-report.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
