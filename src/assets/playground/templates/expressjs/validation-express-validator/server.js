// Request validation with express-validator: a sign-up form for a gym.
// Rules are middleware. validationResult(req) collects what failed; matchedData(req) returns only the clean values.
const express = require('express');
const { body, param, query, validationResult, matchedData } = require('express-validator');

const app = express();
app.use(express.json());

// One small middleware turns the result into a 422 response, so routes stay short.
function rejectInvalid(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  // mapped() gives one error per field, array() gives every error.
  res.status(422).json({ errors: result.mapped() });
}

const memberRules = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 3 }).withMessage('Name needs at least 3 characters'),
  body('email').trim().isEmail().withMessage('Enter a valid email').normalizeEmail(),
  body('age').isInt({ min: 16, max: 80 }).withMessage('Age must be between 16 and 80').toInt(),
  body('plan').isIn(['monthly', 'quarterly', 'yearly']).withMessage('Plan must be monthly, quarterly or yearly'),
  body('phone').optional().matches(/^[6-9]\d{9}$/).withMessage('Phone must be a 10 digit Indian mobile number'),
  // A custom rule can look at other fields and throw to fail.
  // Sanitise the confirmation the same way as the email, then compare the cleaned values.
  body('confirmEmail').trim().normalizeEmail().custom((value, { req }) => {
    if (value !== req.body.email) throw new Error('Email confirmation does not match');
    return true;
  }),
];

const members = [];

app.post('/members', memberRules, rejectInvalid, (req, res) => {
  // matchedData holds only validated and sanitised fields, so extra junk from the client is dropped.
  const data = matchedData(req);
  const member = { id: members.length + 1, ...data };
  delete member.confirmEmail;
  members.push(member);
  res.status(201).json(member);
});

// Validate route params and query strings the same way.
app.get('/members/:id', param('id').isInt({ min: 1 }).withMessage('id must be a positive number'), query('fields').optional().isIn(['short', 'full']), rejectInvalid, (req, res) => {
  const member = members.find((m) => m.id === Number(req.params.id));
  if (!member) return res.status(404).json({ error: 'Member not found' });
  res.json(member);
});

const server = app.listen(3000, async () => {
  const send = async (method, path, body) => {
    const res = await fetch('http://localhost:3000' + path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
    console.log(`${method} ${path} -> ${res.status}`);
    console.log(JSON.stringify(await res.json(), null, 2));
  };

  console.log('1) everything wrong');
  await send('POST', '/members', { name: ' ', email: 'not-an-email', age: 'ten', plan: 'daily', phone: '12345', confirmEmail: 'x' });

  console.log('2) valid, with messy input and an extra field');
  await send('POST', '/members', { name: '  Rohan Joshi ', email: ' Rohan.Joshi@Example.COM ', confirmEmail: ' Rohan.Joshi@Example.COM ', age: '27', plan: 'yearly', isAdmin: true });

  console.log('3) params and query');
  await send('GET', '/members/1');
  await send('GET', '/members/zero?fields=huge');

  server.close();
});
