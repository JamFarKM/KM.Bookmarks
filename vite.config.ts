import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { copyFileSync, mkdirSync } from 'fs';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'copy-manifest',
      closeBundle() {
        try {
          mkdirSync('dist/icons', { recursive: true });
        } catch (e) {}
        copyFileSync('manifest.json', 'dist/manifest.json');
        copyFileSync('src/background.js', 'dist/background.js');
        console.log('Copied manifest.json to dist/');
      },
    },
  ],
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        index: resolve(__dirname, 'index.html'),
      },
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: '[name].js',
        assetFileNames: '[name].[ext]',
      },
    },
  },
});
