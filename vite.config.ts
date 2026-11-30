import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { mealApiPlugin } from './server/mealApiPlugin';

export default defineConfig(({ mode }) => ({
  // The empty prefix loads non-VITE_ variables for the server only; none are exposed to the bundle.
  plugins: [react(), mealApiPlugin(loadEnv(mode, process.cwd(), ''))],
}));
