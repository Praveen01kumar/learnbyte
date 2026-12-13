const express = require('express');
const router = express.Router();

const students = [
  { id: 1, name: 'Ishaan Verma', grade: 8 },
  { id: 2, name: 'Tara Pillai', grade: 9 },
  { id: 3, name: 'Zoya Ansari', grade: 9 },
];

// router.param runs once whenever a route contains :id, before the handler.
router.param('id', (req, res, next, value) => {
  const id = Number(value);
  if (!Number.isInteger(id)) return res.status(400).json({ error: `"${value}" is not a valid id` });
  req.student = students.find((s) => s.id === id);
  next();
});

router.get('/', (req, res) => res.json(students));

router.get('/:id', (req, res) => {
  if (!req.student) return res.status(404).json({ error: 'Student not found' });
  // Inside a mounted router, baseUrl is the mount point and url is the rest.
  console.log(`  (baseUrl=${req.baseUrl}, url=${req.url}, path=${req.path})`);
  res.json(req.student);
});

module.exports = router;
