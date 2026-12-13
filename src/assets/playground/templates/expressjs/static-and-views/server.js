// Static files plus server-rendered pages with a tiny home-made template engine (about 25 lines).
// Stays running — use the HTTP Client panel to open /, /menu, /style.css or /about.html.
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();

// ---- the engine ----------------------------------------------------------------------
// Express calls engine(filePath, options, callback) for res.render('name', data).
// Supported syntax: {{ name }} (escaped), {{{ name }}} (raw HTML), {{#each list}}...{{/each}} with {{ this }} or {{ field }}.
const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function renderTemplate(source, data) {
  const withLoops = source.replace(/{{#each (\w+)}}([\s\S]*?){{\/each}}/g, (_, listName, block) =>
    (data[listName] || [])
      .map((item) => renderTemplate(block, typeof item === 'object' ? { ...data, ...item } : { ...data, this: item }))
      .join(''),
  );
  return withLoops
    .replace(/{{{\s*(\w+)\s*}}}/g, (_, key) => (data[key] ?? ''))
    .replace(/{{\s*(\w+)\s*}}/g, (_, key) => escapeHtml(data[key] ?? ''));
}

app.engine('tpl', (filePath, options, callback) => {
  fs.readFile(filePath, 'utf8', (err, content) => {
    if (err) return callback(err);
    callback(null, renderTemplate(content, options));
  });
});
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'tpl');

// ---- static files: everything inside /public is served as-is ----------------------------
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '1h', index: false }));

const menu = [
  { dish: 'Idli (2 pcs)', price: 40 },
  { dish: 'Masala dosa', price: 70 },
  { dish: 'Filter <coffee>', price: 30 }, // the angle brackets show why escaping matters
];

app.get('/', (req, res) => {
  res.render('home', { title: 'Sunrise Cafe', tagline: 'Breakfast till noon', year: 2026 });
});

app.get('/menu', (req, res) => {
  res.render('menu', { title: 'Menu', items: menu });
});

// res.type() sets the Content-Type; res.sendFile(absolutePath) would stream a file from disk instead.
app.get('/download/menu.json', (req, res) => {
  res.type('json').send(JSON.stringify(menu, null, 2));
});

app.use((req, res) => res.status(404).render('home', { title: 'Not found', tagline: `Nothing at ${req.path}`, year: 2026 }));

app.listen(3000, async () => {
  console.log('Cafe site listening on http://localhost:3000');
  for (const route of ['/', '/menu', '/style.css', '/about.html', '/missing.png']) {
    const res = await fetch('http://localhost:3000' + route);
    const body = await res.text();
    console.log(`GET ${route} -> ${res.status} ${res.headers.get('content-type')} cache-control=${res.headers.get('cache-control')}`);
    if (route === '/menu') console.log(body);
  }
  console.log('Server is still listening on port 3000.');
});
