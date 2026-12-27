import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    outDir: 'dist-timeline',
    emptyOutDir: true,
    rollupOptions: {
      input: 'src/wp-entry.jsx',
      output: {
        entryFileNames: 'timeline.js',
        assetFileNames: 'timeline.[ext]',
      },
    },
  },
});


