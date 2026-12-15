import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/react-redux-attendance-system/',
  test: {
    environment: 'node',
  },
});
