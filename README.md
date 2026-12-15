# AttendX — Student Attendance Management System (Assignment 13)

A centralized Redux Toolkit attendance management portal with student CRUD, duplicate-safe attendance marking (`P`, `A`, `L`, `PL`, `E`), threshold monitoring, Recharts analytics, CSV reports, and Vitest unit tests.

## Redux Toolkit Architecture
- `configureStore()` with `students`, `subjects`, `attendance`, `filters`, and `monitor` slices
- Custom middleware (`monitorMiddleware`) for action logging
- Memoized `createSelector` derivations for attendance percentages, threshold defaulters, KPIs, and daily/monthly reports
- `createAsyncThunk()` + `extraReducers` for student sync and batch attendance persistence
- Automatic `localStorage` persistence & Vitest test suite (`npm test`)

## Live Deployment
Once deployed, the live site can be viewed at: [https://soumyadeep231001102218.github.io/assignment-13-redux-attendance/](https://soumyadeep231001102218.github.io/assignment-13-redux-attendance/)
