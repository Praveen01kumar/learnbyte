// The usual safety middleware for a public API: helmet (headers), cors (browser access), rate limiting.
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const app = express();

app.use(helmet()); // sets a dozen protective headers and removes X-Powered-By

// Browsers block cross-origin calls unless the server opts in. List exactly who may call you.
app.use(
  cors({
    origin: ['https://shop.example', 'https://admin.shop.example'],
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    maxAge: 600,
  }),
);

// At most 3 requests per client per minute for this demo (use a bigger number in real life).
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 3,
  standardHeaders: true, // RateLimit-* headers
  legacyHeaders: false, // no X-RateLimit-* headers
  message: { error: 'Too many requests, slow down' },
});
app.use('/api', limiter);

app.get('/api/products', (req, res) => res.json([{ sku: 'TEA-250', price: 140 }]));
app.get('/public/ping', (req, res) => res.send('pong')); // not rate limited

const server = app.listen(3000, async () => {
  const base = 'http://localhost:3000';
  const show = (res, names) => names.forEach((n) => console.log(`    ${n}: ${res.headers.get(n)}`));

  console.log('helmet headers on a normal request:');
  let res = await fetch(base + '/public/ping');
  show(res, ['x-powered-by', 'x-content-type-options', 'x-frame-options', 'strict-transport-security', 'content-security-policy']);

  console.log('CORS, allowed origin:');
  res = await fetch(base + '/public/ping', { headers: { Origin: 'https://shop.example' } });
  show(res, ['access-control-allow-origin', 'access-control-allow-credentials', 'vary']);

  console.log('CORS, unknown origin gets no allow header:');
  res = await fetch(base + '/public/ping', { headers: { Origin: 'https://evil.example' } });
  show(res, ['access-control-allow-origin']);

  console.log('CORS preflight (what a browser sends before a POST with JSON):');
  res = await fetch(base + '/api/products', {
    method: 'OPTIONS',
    headers: { Origin: 'https://shop.example', 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' },
  });
  console.log('  status', res.status);
  show(res, ['access-control-allow-methods', 'access-control-allow-headers', 'access-control-max-age']);

  console.log('rate limit: four calls in a row');
  for (let i = 1; i <= 4; i++) {
    res = await fetch(base + '/api/products');
    console.log(`  call ${i} -> ${res.status} remaining=${res.headers.get('ratelimit-remaining')}`, res.status === 429 ? await res.text() : '');
  }

  server.close();
});
