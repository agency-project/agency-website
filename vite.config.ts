import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const page = (path: string) => decodeURIComponent(new URL(path, import.meta.url).pathname)

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      // The homepage is the React app; blog posts are static pages with their own scripts.
      input: {
        main: page('./index.html'),
        blog: page('./blog/index.html'),
        costOptimizations: page('./blog/cost-optimizations/index.html'),
        agencyCli: page('./blog/agency-cli/index.html'),
      },
    },
  },
})
