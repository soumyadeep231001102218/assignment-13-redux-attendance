import { createSlice } from '@reduxjs/toolkit';
import { INITIAL_SUBJECTS } from '../../data/seedData';

const subjectsSlice = createSlice({
  name: 'subjects',
  initialState: {
    items: INITIAL_SUBJECTS,
  },
  reducers: {
    addSubject(state, action) {
      const exists = state.items.some((s) => s.id === action.payload.id);
      if (!exists) {
        state.items.push(action.payload);
      }
    },
  },
});

export const { addSubject } = subjectsSlice.actions;
export default subjectsSlice.reducer;
