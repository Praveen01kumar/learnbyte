// Routers and middleware order for a school app: /api/students and /api/teachers live in their own files.
// Middleware runs in the order you register it, and that order is the most common source of Express bugs.
const express = require('express');
const requestLogger = require('./middleware/logger');
const studentsRouter = require('./routes/students');
const teachersRouter = require('./routes/teachers');

const app = express();

// 1. Runs for every request, before anything else.
app.use(requestLogger);
app.use(express.json());

// 2. Middleware that only runs for paths starting with /api.
app.use('/api', (req, res, next) => {
  res.set('X-School', 'Riverside High');
  next();
});

// 3. Mount routers. Inside students.js the paths are relative to /api/students.
app.use('/api/students', studentsRouter);
app.use('/api/teachers', teachersRouter);

app.get('/health', (req, res) => res.json({ ok: true }));

// 4. A catch-all registered last only sees requests nothing above handled.
app.use((req, res) => {
  res.status(404).json({ error: `No route for ${req.method} ${req.originalUrl}` });
});

const server = app.listen(3000, async () => {
  const base = 'http://localhost:3000';
  const get = async (path, headers = {}) => {
    const res = await fetch(base + path, { headers });
    console.log(`  => ${res.status} ${(await res.text()).slice(0, 110)}  [X-School: ${res.headers.get('x-school')}]`);
  };

  await get('/health');
  await get('/api/students');
  await get('/api/students/2');
  await get('/api/students/99');
  await get('/api/students/abc');
  await get('/api/teachers');
  await get('/api/teachers/staff-room', { 'x-teacher-key': 'let-me-in' });
  await get('/api/nothing');

  server.close();
});
