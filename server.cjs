const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const files = new Map([
  ['/', 'login.html'],
  ['/candidate.js','candidate.js'],
  ['/hiring.js','hiring.js'],
  ['/university.js','university.js'],
  ['/company.js','company.js'],
  ['/demo', 'index.html'],
  ['/auth.js', 'auth.js'],
  ['/supabase.js', 'node_modules/@supabase/supabase-js/dist/umd/supabase.js']
])
http.createServer((req, res) => {
  if(req.headers.host==='localhost:3000' && ['/check','/verify','/hiring'].includes(req.url)) return require('./access.cjs').api(req,res)
  const file = files.get(req.url.split('?')[0])
  if (!file || req.headers.host !== 'localhost:3000') return res.writeHead(404).end()
  fs.readFile(path.join(__dirname, file), (err, data) => {
    if (err) return res.writeHead(500).end('Missing file. Run npm ci.')
    if (file === 'login.html') res.setHeader('Content-Security-Policy',
      "default-src 'self'; connect-src 'self' https://dsnaaasbgalmqvjtqsou.supabase.co; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
    res.writeHead(200, {
      'Content-Type': file.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8',
      'Referrer-Policy':'no-referrer', 'Cache-Control':'no-store'
    }).end(data)
  })
}).listen(3000,'127.0.0.1',()=>console.log('Merit ready at http://localhost:3000'))
