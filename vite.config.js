import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react-swc'
import { forwardRegistration } from './server/registerHandler.js'

function appsScriptDevProxy(appsScriptUrl) {
  const middleware = async (req, res) => {
    try {
      const chunks = []
      for await (const chunk of req) {
        chunks.push(chunk)
      }
      const rawBody = Buffer.concat(chunks).toString('utf8')
      const result = await forwardRegistration({
        method: req.method,
        rawBody,
        appsScriptUrl,
      })

      res.statusCode = result.statusCode
      for (const [key, value] of Object.entries(result.headers)) {
        res.setHeader(key, value)
      }
      res.end(result.body)
    } catch (err) {
      res.statusCode = 502
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ ok: false, error: err.message || 'Proxy error.' }))
    }
  }

  return {
    name: 'apps-script-dev-proxy',
    configureServer(server) {
      server.middlewares.use('/api/register', middleware)
      server.middlewares.use('/.netlify/functions/register', middleware)
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), appsScriptDevProxy(env.APPS_SCRIPT_URL || env.VITE_APPS_SCRIPT_URL)],
    assetsInclude: ['**/*.JPG'],
    build: {
      outDir: 'dist',
    },
  }
})
