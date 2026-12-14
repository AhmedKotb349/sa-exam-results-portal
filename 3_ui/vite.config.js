import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
// The page calls /result and /admin on its own address; Vite forwards them to the Node.js API (port 3000),
// so no CORS setup is needed.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { '/result': 'http://localhost:3000', '/admin': 'http://localhost:3000' } },
  test: { environment: 'jsdom', setupFiles: './src/setupTests.js' },
});
