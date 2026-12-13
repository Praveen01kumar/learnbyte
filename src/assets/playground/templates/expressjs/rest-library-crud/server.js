// A JSON REST API for a small library: list, read, create, replace, update and delete books.
const express = require('express');

const app = express();
app.use(express.json()); // parses JSON bodies into req.body

let nextId = 4;
let books = [
  { id: 1, title: 'Godaan', author: 'Premchand', year: 1936, available: true },
  { id: 2, title: 'Malgudi Days', author: 'R. K. Narayan', year: 1943, available: false },
  { id: 3, title: 'Train to Pakistan', author: 'Khushwant Singh', year: 1956, available: true },
];

function validateBook(body, { partial = false } = {}) {
  const problems = [];
  const has = (key) => body[key] !== undefined;
  if (!partial || has('title')) if (typeof body.title !== 'string' || !body.title.trim()) problems.push('title is required');
  if (!partial || has('author')) if (typeof body.author !== 'string' || !body.author.trim()) problems.push('author is required');
  if (has('year') && !Number.isInteger(body.year)) problems.push('year must be a whole number');
  return problems;
}

app.get('/books', (req, res) => {
  // /books?author=Premchand&page=1&limit=2
  let result = books;
  if (req.query.author) result = result.filter((b) => b.author === req.query.author);
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.max(1, Number(req.query.limit) || 10);
  res.set('X-Total-Count', String(result.length));
  res.json(result.slice((page - 1) * limit, page * limit));
});

app.get('/books/:id', (req, res) => {
  const book = books.find((b) => b.id === Number(req.params.id));
  if (!book) return res.status(404).json({ error: 'Book not found' });
  res.json(book);
});

app.post('/books', (req, res) => {
  const problems = validateBook(req.body);
  if (problems.length) return res.status(400).json({ errors: problems });
  const book = { id: nextId++, title: req.body.title.trim(), author: req.body.author.trim(), year: req.body.year ?? null, available: true };
  books.push(book);
  res.status(201).location(`/books/${book.id}`).json(book);
});

// PUT replaces the whole record, PATCH changes only the fields that were sent.
app.put('/books/:id', (req, res) => {
  const index = books.findIndex((b) => b.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Book not found' });
  const problems = validateBook(req.body);
  if (problems.length) return res.status(400).json({ errors: problems });
  books[index] = { id: books[index].id, title: req.body.title, author: req.body.author, year: req.body.year ?? null, available: req.body.available ?? true };
  res.json(books[index]);
});

app.patch('/books/:id', (req, res) => {
  const book = books.find((b) => b.id === Number(req.params.id));
  if (!book) return res.status(404).json({ error: 'Book not found' });
  const problems = validateBook(req.body, { partial: true });
  if (problems.length) return res.status(400).json({ errors: problems });
  Object.assign(book, req.body, { id: book.id });
  res.json(book);
});

app.delete('/books/:id', (req, res) => {
  const before = books.length;
  books = books.filter((b) => b.id !== Number(req.params.id));
  if (books.length === before) return res.status(404).json({ error: 'Book not found' });
  res.sendStatus(204);
});

const server = app.listen(3000, async () => {
  const base = 'http://localhost:3000';
  async function call(method, path, body) {
    const res = await fetch(base + path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    console.log(`${method} ${path} -> ${res.status}`, text || '(empty body)');
    return res;
  }

  await call('GET', '/books?limit=2');
  const created = await call('POST', '/books', { title: 'Gitanjali', author: 'Rabindranath Tagore', year: 1910 });
  console.log('   Location header:', created.headers.get('location'));
  await call('POST', '/books', { author: 'No title here', year: 'old' });
  await call('PATCH', '/books/2', { available: true });
  await call('PUT', '/books/3', { title: 'Train to Pakistan', author: 'Khushwant Singh' });
  await call('DELETE', '/books/1');
  await call('GET', '/books/1');
  await call('GET', '/books?author=Premchand');

  server.close(() => console.log('server closed'));
});
