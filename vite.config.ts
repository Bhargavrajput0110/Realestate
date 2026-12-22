import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      ignored: ['**/cad/**', '**/blender/**', '**/UE5_Ellemento/**', '**/ue5_export/**'],
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('postprocessing') || id.includes('n8ao')) {
            return 'postprocessing-vendor';
          }
          if (id.includes('@react-three')) {
            return 'r3f-vendor';
          }
          if (id.includes('three')) {
            return 'three-vendor';
          }
          if (id.includes('lucide-react')) {
            return 'icons-vendor';
          }
        },
      },
    },
  },
})
