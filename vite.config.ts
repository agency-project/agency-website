import { defineConfig, type Connect } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { agencyPost } from './blog/agency-cli/render.ts'

const sections = ['blog', 'blog/agency-cli']

// Vite's SPA fallback otherwise serves the homepage for directory URLs without a slash.
const directoryRedirect: Connect.NextHandleFunction = (request, response, next) => {
  const url = request.originalUrl ?? '/'
  const path = url.split('?')[0]
  if (!sections.some(section => path === '/' + section)) return next()

  response.writeHead(308, { Location: path + '/' + url.slice(path.length) })
  response.end()
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    agencyPost,
    {
      name: 'directory-redirects',
      configureServer(server) { server.middlewares.use(directoryRedirect) },
      configurePreviewServer(server) { server.middlewares.use(directoryRedirect) },
    },
  ],
  build: {
    rolldownOptions: {
      input: ['index.html', ...sections.map(section => section + '/index.html')],
    },
  },
})
