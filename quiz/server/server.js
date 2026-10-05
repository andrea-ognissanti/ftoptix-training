/**
 * FT Optix Training Quiz — Server
 * Serves static files + score API + SSE leaderboard
 * Zero dependencies (uses Node.js built-in http module)
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

// Browser files and question banks live beside this server folder, not inside it.
const RUNTIME_DIR = path.resolve(__dirname, '..', 'runtime');
const QUESTION_BANKS_DIR = path.resolve(__dirname, '..', 'question-banks');

const PORT = Number(process.env.PORT || 8000);
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  console.error('PORT must be an integer between 1 and 65535.');
  process.exit(1);
}

// --- In-memory scores ---
// Structure: { player, day, score, total, percent, timestamp }
let scores = [];
let sseClients = [];

// --- MIME types ---
const MIME = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

// --- Localhost check (admin-only actions) ---
function isLocalhost(req) {
  const ip = req.socket.remoteAddress;
  return ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
}

// --- Server ---
const server = http.createServer((req, res) => {
  const { method, url } = req;
  const parsedUrl = new URL(url, `http://localhost:${PORT}`);
  const pathname = parsedUrl.pathname;

  // Request logging
  const ts = new Date().toLocaleTimeString();
  console.log(`  [${ts}] ${method} ${pathname}`);

  // CORS headers (for local dev)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // --- API Routes ---
  if (pathname === '/api/scores' && method === 'POST') {
    return handlePostScore(req, res);
  }
  if (pathname === '/api/scores' && method === 'GET') {
    return handleGetScores(req, res);
  }
  if (pathname === '/api/scores/stream' && method === 'GET') {
    return handleSSE(req, res);
  }
  if (pathname === '/api/scores' && method === 'DELETE') {
    if (!isLocalhost(req)) { res.writeHead(403); res.end('Forbidden'); return; }
    return handleResetScores(req, res);
  }
  if (pathname === '/api/shutdown' && method === 'POST') {
    if (!isLocalhost(req)) { res.writeHead(403); res.end('Forbidden'); return; }
    return handleShutdown(req, res);
  }
  if (pathname === '/api/is-admin' && method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ admin: isLocalhost(req) }));
    return;
  }

  // --- Static files ---
  let filePath = pathname === '/' ? '/index.html' : pathname;
  // Prevent directory traversal
  filePath = path.normalize(filePath).replace(/^(\.\.[\/\\])+/, '');
  // The quiz engine keeps requesting /data/dayN.json; serve it from the question-banks folder.
  let baseDir = RUNTIME_DIR;
  if (/^[\/\\]data[\/\\]/.test(filePath)) {
    baseDir = QUESTION_BANKS_DIR;
    filePath = filePath.slice('/data'.length);
  }
  const fullPath = path.join(baseDir, filePath);

  // Check the file is within its served directory
  if (!fullPath.startsWith(baseDir + path.sep)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(fullPath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    const mime = MIME[ext] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': mime,
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    });
    res.end(data);
  });
});

// --- POST /api/scores ---
function handlePostScore(req, res) {
  let body = '';
  req.on('data', chunk => { body += chunk; });
  req.on('end', () => {
    try {
      const data = JSON.parse(body);
      const { player, day, score, total } = data;

      if (!player || !day || score === undefined || !total) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Missing fields: player, day, score, total' }));
        return;
      }

      // Sanitize player name
      const sanitizedPlayer = String(player).slice(0, 50).replace(/[<>"'&]/g, '');

      const entry = {
        player: sanitizedPlayer,
        day: parseInt(day, 10),
        score: parseInt(score, 10),
        total: parseInt(total, 10),
        percent: Math.round((parseInt(score, 10) / parseInt(total, 10)) * 100),
        timestamp: new Date().toISOString(),
      };

      scores.push(entry);
      broadcastSSE({ type: 'new-score', data: entry });

      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, entry }));
    } catch (e) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Invalid JSON' }));
    }
  });
}

// --- GET /api/scores ---
function handleGetScores(req, res) {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(scores));
}

// --- DELETE /api/scores (trainer reset) ---
function handleResetScores(req, res) {
  scores = [];
  broadcastSSE({ type: 'reset' });
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ ok: true, message: 'Scores cleared' }));
}

// --- POST /api/shutdown ---
function handleShutdown(req, res) {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ ok: true, message: 'Server shutting down' }));
  console.log('\n  Server stopped by user.\n');
  setTimeout(() => process.exit(0), 300);
}

// --- SSE /api/scores/stream ---
function handleSSE(req, res) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  });

  // Send current state immediately
  res.write(`data: ${JSON.stringify({ type: 'init', data: scores })}\n\n`);

  sseClients.push(res);
  req.on('close', () => {
    sseClients = sseClients.filter(c => c !== res);
  });
}

function broadcastSSE(message) {
  const payload = `data: ${JSON.stringify(message)}\n\n`;
  sseClients.forEach(client => client.write(payload));
}

// --- Start ---
server.on('error', error => {
  console.error(error.code === 'EADDRINUSE'
    ? `Port ${PORT} is already in use. Choose another PORT or stop your own quiz server.`
    : `Could not start quiz server: ${error.message}`);
  process.exitCode = 1;
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n  🎯 FT Optix Training Quiz Server`);
  console.log(`  ─────────────────────────────────`);
  console.log(`  Local:       http://localhost:${PORT}`);
  console.log(`  Leaderboard: http://localhost:${PORT}/leaderboard.html`);
  console.log(`\n  Share your IP with participants!`);
  console.log(`  Press Ctrl+C to stop.\n`);
});
