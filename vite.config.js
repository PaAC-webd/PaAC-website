import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react-swc'

function appsScriptDevProxy(appsScriptUrl) {
  return {
    name: 'apps-script-dev-proxy',
    configureServer(server) {
      server.middlewares.use('/.netlify/functions/register', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: false, error: 'Method not allowed.' }))
          return
        }

        if (!appsScriptUrl) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: false, error: 'VITE_APPS_SCRIPT_URL is not configured.' }))
          return
        }

        try {
          const chunks = []
          for await (const chunk of req) {
            chunks.push(chunk)
          }
          const rawBody = Buffer.concat(chunks).toString('utf8')

          const upstream = await fetch(appsScriptUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: rawBody,
            redirect: 'follow',
          })

          const text = await upstream.text()
          res.statusCode = upstream.ok ? 200 : upstream.status
          res.setHeader('Content-Type', 'application/json')
          res.end(text)
        } catch (err) {
          res.statusCode = 502
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: false, error: err.message || 'Proxy error.' }))
        }
      })
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), appsScriptDevProxy(env.VITE_APPS_SCRIPT_URL)],
    assetsInclude: ['**/*.JPG'],
    build: {
      outDir: 'dist',
    },
  }
})
