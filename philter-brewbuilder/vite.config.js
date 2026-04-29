import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    rollupOptions: {
      output: {
        // IIFE format — works as a plain <script>, no CORS issues on file://
        // This is what allows Philter.html to open directly without a server.
        format: 'iife',
        name: 'PhilterBrewBuilder',
        inlineDynamicImports: true,
        entryFileNames: 'brew-builder.js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) {
            return 'brew-builder.css';
          }
          return assetInfo.name;
        },
      },
    },
  },
});
