// A web server and its clients in one file: a bus ticket counter over HTTP.
// In the playground the server and the requests all live inside the same sandbox, so
// http://localhost:3000 works without any network. In a real terminal it behaves the same.

const http = require('http');

const PORT = 3000;
const routes = { 'pune-mumbai': 150, 'pune-nashik': 210 };
const tickets = [];

// ---- 1. The server ------------------------------------------------------------------
// The handler runs once per request. req is a readable stream, res is a writable stream.
const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`); // req.url is only the path + query

  if (req.method === 'GET' && url.pathname === '/routes') {
    return sendJson(res, 200, routes);
  }

  if (req.method === 'POST' && url.pathname === '/tickets') {
    // The body arrives in chunks. Collect them, then parse once the stream ends.
    let body = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      try {
        const { route, seats } = JSON.parse(body);
        if (!(route in routes)) return sendJson(res, 400, { error: `Unknown route: ${route}` });
        const ticket = { id: tickets.length + 1, route, seats, total: routes[route] * seats };
        tickets.push(ticket);
        sendJson(res, 201, ticket);
      } catch {
        sendJson(res, 400, { error: 'Body must be valid JSON' });
      }
    });
    return;
  }

  sendJson(res, 404, { error: `No handler for ${req.method} ${url.pathname}` });
});

function sendJson(res, status, payload) {
  const text = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(text), // bytes, not characters
  });
  res.end(text);
}

// ---- 2. A client -------------------------------------------------------------------------
// fetch is built into Node 18+ (and into every browser), so the same code works on both sides.
// The older http.request / http.get API does the same job with events and manual body handling.
async function runClient() {
  const base = `http://localhost:${PORT}`;

  const listing = await fetch(`${base}/routes`);
  console.log('GET /routes ->', listing.status, listing.headers.get('content-type'), await listing.json());

  const created = await fetch(`${base}/tickets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ route: 'pune-mumbai', seats: 3 }),
  });
  console.log('POST /tickets ->', created.status, await created.json());

  // fetch only rejects on network failure. A 400 or 404 is a normal response: check .ok yourself.
  const bad = await fetch(`${base}/tickets`, { method: 'POST', body: '{oops' });
  console.log('bad body ->', bad.status, bad.ok, await bad.json());

  const missing = await fetch(`${base}/refunds`);
  console.log('unknown path ->', missing.status, await missing.json());

  const wrongRoute = await fetch(`${base}/tickets`, { method: 'POST', body: JSON.stringify({ route: 'goa', seats: 1 }) });
  console.log('unknown route ->', wrongRoute.status, (await wrongRoute.json()).error);

  console.log('tickets stored on the server:', tickets.length);
}

// ---- 3. Start, use, stop ---------------------------------------------------------------
// listen() is asynchronous: wait for its callback before sending the first request.
server.listen(PORT, async () => {
  console.log(`Counter open on port ${PORT}`);
  try {
    await runClient();
  } finally {
    // Without close() the server keeps the process alive forever (and the playground running).
    server.close(() => console.log('Counter closed'));
  }
});

// Output:
// Counter open on port 3000
// GET /routes -> 200 application/json { 'pune-mumbai': 150, 'pune-nashik': 210 }
// POST /tickets -> 201 { id: 1, route: 'pune-mumbai', seats: 3, total: 450 }
// bad body -> 400 false { error: 'Body must be valid JSON' }
// unknown path -> 404 { error: 'No handler for GET /refunds' }
// unknown route -> 400 Unknown route: goa
// tickets stored on the server: 1
// Counter closed
