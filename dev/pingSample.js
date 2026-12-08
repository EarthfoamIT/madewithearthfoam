// Dev-only stand-in for the Vercel Function api/ping.js: `npm run dev`
// doesn't run Vercel Functions, so this prints what would be emailed to the
// terminal instead.
export default function pingSample() {
  return {
    name: 'ping-sample',
    configureServer(server) {
      server.middlewares.use('/api/ping', (req, res) => {
        let raw = ''
        req.on('data', (chunk) => (raw += chunk))
        req.on('end', () => {
          let body = raw
          try {
            body = JSON.parse(raw)
          } catch {
            // print as is
          }
          server.config.logger.info(`[sleep egg] would email: ${JSON.stringify(body, null, 2)}`, { timestamp: true })
          res.statusCode = 204
          res.end()
        })
      })
    },
  }
}
