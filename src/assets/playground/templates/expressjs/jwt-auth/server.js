// Login with a password, receive a signed token, call a protected route with it.
// jsonwebtoken signs the token, bcryptjs stores passwords as hashes (never as plain text).
const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
app.use(express.json());

// Classroom value only. In a real project read it from process.env and never commit it.
const TOKEN_SECRET = 'classroom-demo-secret';

// The "users table". Passwords are hashed once at start-up.
const users = [
  { id: 1, email: 'asha@shop.example', role: 'owner', passwordHash: bcrypt.hashSync('owner-pass-123', 10) },
  { id: 2, email: 'dev@shop.example', role: 'staff', passwordHash: bcrypt.hashSync('staff-pass-456', 10) },
];

app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = users.find((u) => u.email === email);
  // Same message for "no such user" and "wrong password", so nobody can probe which emails exist.
  if (!user || !(await bcrypt.compare(password ?? '', user.passwordHash))) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  const token = jwt.sign({ sub: user.id, role: user.role }, TOKEN_SECRET, { expiresIn: '15m' });
  res.json({ token });
});

// Middleware: read "Authorization: Bearer <token>", verify, attach the payload to the request.
function authenticate(req, res, next) {
  const header = req.get('authorization') || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return res.status(401).json({ error: 'Send a Bearer token' });
  try {
    req.auth = jwt.verify(token, TOKEN_SECRET);
    next();
  } catch (err) {
    // err.name is 'TokenExpiredError' or 'JsonWebTokenError'
    res.status(401).json({ error: `${err.name}: ${err.message}` });
  }
}

const allowRoles = (...roles) => (req, res, next) =>
  roles.includes(req.auth.role) ? next() : res.status(403).json({ error: 'You do not have permission for this' });

app.get('/me', authenticate, (req, res) => {
  const user = users.find((u) => u.id === Number(req.auth.sub));
  res.json({ id: user.id, email: user.email, role: user.role }); // never send passwordHash
});

app.get('/reports/sales', authenticate, allowRoles('owner'), (req, res) => res.json({ today: 18450, currency: 'INR' }));

const server = app.listen(3000, async () => {
  const call = async (method, path, { body, token } = {}) => {
    const headers = {};
    if (body) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch('http://localhost:3000' + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
    const data = await res.json();
    console.log(`${method} ${path} -> ${res.status}`, data.token ? { token: data.token.slice(0, 24) + '...' } : data);
    return data;
  };

  await call('POST', '/login', { body: { email: 'asha@shop.example', password: 'wrong' } });
  const owner = await call('POST', '/login', { body: { email: 'asha@shop.example', password: 'owner-pass-123' } });
  const staff = await call('POST', '/login', { body: { email: 'dev@shop.example', password: 'staff-pass-456' } });

  await call('GET', '/me');
  await call('GET', '/me', { token: owner.token });
  await call('GET', '/reports/sales', { token: staff.token });
  await call('GET', '/reports/sales', { token: owner.token });

  // A token is just three base64 parts. Anyone can read the payload, only the secret proves it is genuine.
  console.log('payload anyone can read:', jwt.decode(owner.token));

  const expired = jwt.sign({ sub: 1, role: 'owner' }, TOKEN_SECRET, { expiresIn: -10 });
  await call('GET', '/me', { token: expired });
  await call('GET', '/me', { token: owner.token.slice(0, -3) + 'abc' });

  server.close();
});
