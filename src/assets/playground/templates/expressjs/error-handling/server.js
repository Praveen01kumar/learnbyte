// Error handling in Express 4: sync errors, next(err), async handlers, custom errors and the 4-argument handler.
const express = require('express');

const app = express();
app.use(express.json());

// A custom error type lets the handler decide the status without guessing.
class AppError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.details = details;
  }
}

const parcels = new Map([['PK-101', { id: 'PK-101', status: 'in transit' }]]);

// 1. A synchronous throw inside a handler is caught by Express for you.
app.get('/parcels/:id', (req, res) => {
  const parcel = parcels.get(req.params.id);
  if (!parcel) throw new AppError(404, `Parcel ${req.params.id} not found`);
  res.json(parcel);
});

// 2. In async code you must pass the error to next(). Express 4 does not catch rejected promises.
const lookupFromWarehouse = (id) => new Promise((resolve, reject) => setTimeout(() => reject(new Error(`warehouse offline (${id})`)), 5));

app.get('/warehouse/:id', async (req, res, next) => {
  try {
    res.json(await lookupFromWarehouse(req.params.id));
  } catch (err) {
    next(err);
  }
});

// A small helper keeps async routes tidy: it forwards rejections to next().
const wrap = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
app.get('/wrapped/:id', wrap(async (req, res) => res.json(await lookupFromWarehouse(req.params.id))));

app.post('/parcels', (req, res) => {
  if (!req.body.id) throw new AppError(400, 'Validation failed', [{ field: 'id', problem: 'required' }]);
  parcels.set(req.body.id, { id: req.body.id, status: 'created' });
  res.status(201).json(parcels.get(req.body.id));
});

// 3. Unknown routes: a normal middleware placed after all routes turns into a 404 error.
app.use((req, res, next) => next(new AppError(404, `Cannot ${req.method} ${req.path}`)));

// 4. The error handler is recognised by its four parameters. Register it last.
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) console.log(`  [server log] ${err.message}`); // log real faults, not user mistakes
  res.status(status).json({
    error: status >= 500 ? 'Something went wrong' : err.message, // do not leak internals for 5xx
    ...(err.details ? { details: err.details } : {}),
  });
});

const server = app.listen(3000, async () => {
  const call = async (method, path, body) => {
    const res = await fetch('http://localhost:3000' + path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
    console.log(`${method} ${path} -> ${res.status} ${await res.text()}`);
  };

  await call('GET', '/parcels/PK-101');
  await call('GET', '/parcels/PK-999');
  await call('GET', '/warehouse/PK-101');
  await call('GET', '/wrapped/PK-101');
  await call('POST', '/parcels', {});
  await call('POST', '/parcels', { id: 'PK-202' });
  await call('GET', '/unknown');

  // Malformed JSON never reaches your route: express.json() raises a 400 SyntaxError.
  const res = await fetch('http://localhost:3000/parcels', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"id": ' });
  console.log(`POST /parcels (broken JSON) -> ${res.status} ${await res.text()}`);

  server.close();
});
