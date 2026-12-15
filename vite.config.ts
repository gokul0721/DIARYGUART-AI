import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';

const currentDir = typeof import.meta.dirname !== 'undefined' 
  ? import.meta.dirname 
  : path.dirname(fileURLToPath(import.meta.url));

const isCloudPreview = Boolean(
  process.env.K_SERVICE || 
  process.env.APPLET_ID || 
  process.env.APP_URL || 
  process.env.DISABLE_HMR === 'true'
);

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(currentDir, '.'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      strictPort: true,
      // Configure file watching with strict exclusions to prevent unnecessary reload loops
      watch: {
        ignored: [
          '**/node_modules/**',
          '**/.git/**',
          '**/dist/**',
          '**/*.log',
          '**/tmp/**',
          '**/temp/**',
          '**/.cache/**',
        ],
      },
      // In Cloud Preview, disable standalone WebSocket port to prevent connection drops
      ...(isCloudPreview ? { ws: false as const } : {}),
    },
  };
});
