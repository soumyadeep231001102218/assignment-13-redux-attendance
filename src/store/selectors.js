import { createSelector } from '@reduxjs/toolkit';
import { buildRecordKey } from '../data/seedData';

const ATTENDED_CODES = new Set(['P', 'L', 'PL', 'E']);

export const selectStudents = (state) => state.students.items;
export const selectSubjects = (state) => state.subjects.items;
export const selectRecordsMap = (state) => state.attendance.recordsByKey;
export const selectFilters = (state) => state.filters;

export const selectAllRecords = createSelector([selectRecordsMap], (map) =>
  Object.values(map)
);

export const selectFilteredStudents = createSelector(
  [selectStudents, selectFilters],
  (students, f) => {
    const q = f.studentSearch.trim().toLowerCase();
    return students.filter((s) => {
      if (f.studentDepartment !== 'All' && s.department !== f.studentDepartment) return false;
      if (f.studentSemester !== 'All' && s.semester !== f.studentSemester) return false;
      if (f.studentSection !== 'All' && s.section !== f.studentSection) return false;
      if (q) {
        const hay = `${s.id} ${s.name} ${s.email}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }
);

export const selectClassRoster = createSelector(
  [selectStudents, selectFilters, selectRecordsMap],
  (students, f, recordsByKey) => {
    const classStudents = students.filter(
      (s) => s.semester === f.sessionSemester && s.section === f.sessionSection
    );
    return classStudents.map((student) => {
      const key = buildRecordKey(f.sessionDate, f.sessionSubjectId, student.id);
      const record = recordsByKey[key];
      return {
        ...student,
        markedStatus: record ? record.status : null,
      };
    });
  }
);

export const selectStudentSummaries = createSelector(
  [selectStudents, selectAllRecords],
  (students, records) => {
    return students.map((student) => {
      const myRecords = records.filter((r) => r.studentId === student.id);
      const total = myRecords.length;
      const present = myRecords.filter((r) => r.status === 'P').length;
      const absent = myRecords.filter((r) => r.status === 'A').length;
      const late = myRecords.filter((r) => r.status === 'L').length;
      const internship = myRecords.filter((r) => r.status === 'PL').length;
      const official = myRecords.filter((r) => r.status === 'E').length;
      const attended = myRecords.filter((r) => ATTENDED_CODES.has(r.status)).length;
      const percentage = total > 0 ? Math.round((attended / total) * 100) : 100;

      return {
        ...student,
        totalSessions: total,
        present,
        absent,
        late,
        internship,
        official,
        attended,
        percentage,
      };
    });
  }
);

export const selectThresholdAlerts = createSelector(
  [selectStudentSummaries, selectFilters],
  (summaries, f) =>
    summaries.filter(
      (s) => s.totalSessions > 0 && s.percentage < f.thresholdPercent
    )
);

export const selectSubjectSummaries = createSelector(
  [selectSubjects, selectAllRecords],
  (subjects, records) =>
    subjects.map((subj) => {
      const subRecs = records.filter((r) => r.subjectId === subj.id);
      const total = subRecs.length;
      const attended = subRecs.filter((r) => ATTENDED_CODES.has(r.status)).length;
      const absent = subRecs.filter((r) => r.status === 'A').length;
      const percentage = total > 0 ? Math.round((attended / total) * 100) : 0;
      return {
        ...subj,
        total,
        attended,
        absent,
        percentage,
      };
    })
);

export const selectGlobalKpis = createSelector(
  [selectStudents, selectAllRecords],
  (students, records) => {
    const presentCount = records.filter((r) => r.status === 'P').length;
    const absentCount = records.filter((r) => r.status === 'A').length;
    const lateCount = records.filter((r) => r.status === 'L').length;
    const specialCount = records.filter((r) => r.status === 'PL' || r.status === 'E').length;

    return {
      totalStudents: students.length,
      presentCount,
      absentCount,
      lateCount,
      specialCount,
      totalMarks: records.length,
    };
  }
);

export const selectFilteredReportRows = createSelector(
  [selectAllRecords, selectStudents, selectSubjects, selectFilters],
  (records, students, subjects, f) => {
    const studentById = Object.fromEntries(students.map((s) => [s.id, s]));
    const subjectById = Object.fromEntries(subjects.map((s) => [s.id, s]));

    const filtered = records.filter((r) => {
      const student = studentById[r.studentId];
      if (!student) return false;
      if (f.reportStudentId !== 'All' && r.studentId !== f.reportStudentId) return false;
      if (f.reportSubjectId !== 'All' && r.subjectId !== f.reportSubjectId) return false;
      if (f.reportSemester !== 'All' && student.semester !== f.reportSemester) return false;
      if (f.reportDateFrom && r.date < f.reportDateFrom) return false;
      if (f.reportDateTo && r.date > f.reportDateTo) return false;
      return true;
    });

    if (f.reportMode === 'monthly') {
      const grouped = {};
      for (const r of filtered) {
        const month = r.date.slice(0, 7);
        const key = `${month}__${r.subjectId}`;
        if (!grouped[key]) {
          const subj = subjectById[r.subjectId];
          grouped[key] = {
            id: key,
            period: month,
            subject: subj ? `${subj.code} - ${subj.name}` : r.subjectId,
            total: 0,
            P: 0,
            A: 0,
            L: 0,
            PL: 0,
            E: 0,
          };
        }
        grouped[key].total += 1;
        grouped[key][r.status] += 1;
      }
      return Object.values(grouped)
        .map((row) => ({
          ...row,
          rate: Math.round(((row.P + row.L + row.PL + row.E) / row.total) * 100),
        }))
        .sort((a, b) => b.period.localeCompare(a.period));
    }

    return filtered
      .map((r) => {
        const st = studentById[r.studentId];
        const subj = subjectById[r.subjectId];
        return {
          id: r.key,
          date: r.date,
          studentId: r.studentId,
          studentName: st?.name || r.studentId,
          semester: st?.semester || '',
          subject: subj ? `${subj.code} - ${subj.name}` : r.subjectId,
          status: r.status,
        };
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }
);

export const selectDateSummaries = createSelector([selectAllRecords], (records) => {
  const byDate = {};
  for (const r of records) {
    if (!byDate[r.date]) {
      byDate[r.date] = { date: r.date, present: 0, absent: 0, late: 0, special: 0, total: 0 };
    }
    byDate[r.date].total += 1;
    if (r.status === 'P') byDate[r.date].present += 1;
    else if (r.status === 'A') byDate[r.date].absent += 1;
    else if (r.status === 'L') byDate[r.date].late += 1;
    else byDate[r.date].special += 1;
  }
  return Object.values(byDate).sort((a, b) => b.date.localeCompare(a.date));
});
