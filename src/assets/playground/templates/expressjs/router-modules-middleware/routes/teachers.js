const express = require('express');
const requireKey = require('../middleware/requireKey');
const router = express.Router();

router.get('/', (req, res) => res.json([{ id: 1, name: 'Mr. Fernandes', subject: 'Maths' }]));

// Middleware can be added to a single route, as an extra argument before the handler.
router.get('/staff-room', requireKey('let-me-in'), (req, res) => {
  res.json({ door: 'open', tea: 'ready' });
});

module.exports = router;
