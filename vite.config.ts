import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// كل أداة تفاعلية ملف مستقل يُحمّل في صفحتها فقط، ويضيفه scripts/prerender.mjs
const tools = ['exam', 'lesson', 'mcq', 'journal', 'ratios', 'statements'].map((name) => `src/tools/${name}.ts`)

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  base: './',
  build: isSsrBuild ? {} : { manifest: true, rollupOptions: { input: ['index.html', ...tools] } },
}))
