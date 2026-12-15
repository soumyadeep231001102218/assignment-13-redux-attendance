import { createSlice } from '@reduxjs/toolkit';

const todayIso = new Date().toISOString().slice(0, 10);

const initialState = {
  studentSearch: '',
  studentDepartment: 'All',
  studentSemester: 'All',
  studentSection: 'All',

  sessionDate: todayIso,
  sessionSubjectId: 'CS601',
  sessionSemester: 'Sem 6',
  sessionSection: 'A',

  reportStudentId: 'All',
  reportSubjectId: 'All',
  reportSemester: 'All',
  reportDateFrom: '',
  reportDateTo: '',
  reportMode: 'daily', // 'daily' | 'monthly'

  thresholdPercent: 45,
};

const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    setStudentSearch(state, action) {
      state.studentSearch = action.payload;
    },
    setStudentDepartment(state, action) {
      state.studentDepartment = action.payload;
    },
    setStudentSemester(state, action) {
      state.studentSemester = action.payload;
    },
    setStudentSection(state, action) {
      state.studentSection = action.payload;
    },
    setSessionDate(state, action) {
      state.sessionDate = action.payload;
    },
    setSessionSubjectId(state, action) {
      state.sessionSubjectId = action.payload;
    },
    setSessionSemester(state, action) {
      state.sessionSemester = action.payload;
    },
    setSessionSection(state, action) {
      state.sessionSection = action.payload;
    },
    setReportFilters(state, action) {
      Object.assign(state, action.payload);
    },
    setThresholdPercent(state, action) {
      state.thresholdPercent = Number(action.payload);
    },
  },
});

export const {
  setStudentSearch,
  setStudentDepartment,
  setStudentSemester,
  setStudentSection,
  setSessionDate,
  setSessionSubjectId,
  setSessionSemester,
  setSessionSection,
  setReportFilters,
  setThresholdPercent,
} = filtersSlice.actions;

export default filtersSlice.reducer;
