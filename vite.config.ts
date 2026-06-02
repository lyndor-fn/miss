import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(({mode}) => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR can be disabled via DISABLE_HMR when the app is edited by an agent.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) {
              return undefined;
            }

            if (id.includes('react') || id.includes('scheduler')) {
              return 'react-vendor';
            }

            if (id.includes('jspdf')) {
              return 'jspdf-vendor';
            }

            if (id.includes('html2canvas')) {
              return 'html2canvas-vendor';
            }

            if (id.includes('dompurify')) {
              return 'dompurify-vendor';
            }

            if (id.includes('motion') || id.includes('lucide-react')) {
              return 'ui-vendor';
            }

            return 'vendor';
          },
        },
      },
    },
  };
});
