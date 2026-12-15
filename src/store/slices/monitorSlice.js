import { createSlice } from '@reduxjs/toolkit';

const monitorSlice = createSlice({
  name: 'monitor',
  initialState: {
    logs: [],
  },
  reducers: {
    pushLog(state, action) {
      state.logs.unshift(action.payload);
      if (state.logs.length > 40) state.logs.pop();
    },
    clearLogs(state) {
      state.logs = [];
    },
  },
});

export const { pushLog, clearLogs } = monitorSlice.actions;
export default monitorSlice.reducer;
