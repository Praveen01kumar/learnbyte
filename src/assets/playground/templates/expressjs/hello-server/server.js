// Your first Express server: a tiny cafe menu API.
// Stays running — use the HTTP Client panel to call http://localhost:3000/ and the routes below.
// The script also calls itself a few times so you can see what each route returns.
const express = require('express');

const app = express();
const PORT = 3000;

const menu = [
  { id: 1, item: 'Filter coffee', price: 30, veg: true },
  { id: 2, item: 'Masala dosa', price: 70, veg: true },
  { id: 3, item: 'Chicken puff', price: 45, veg: false },
];

// A route is: app.METHOD(path, handler). res.send() picks the Content-Type from what you pass.
app.get('/', (req, res) => {
  res.send('Welcome to the cafe API. Try /menu, /menu/2 or /greet/Anita?lang=hi');
});

// Query string: /menu?veg=true  ->  req.query is { veg: 'true' } (always strings).
app.get('/menu', (req, res) => {
  const onlyVeg = req.query.veg === 'true';
  res.json(onlyVeg ? menu.filter((m) => m.veg) : menu);
});

// Route parameter: /menu/2  ->  req.params.id is '2'.
app.get('/menu/:id', (req, res) => {
  const dish = menu.find((m) => m.id === Number(req.params.id));
  if (!dish) return res.status(404).json({ error: `No dish with id ${req.params.id}` });
  res.json(dish);
});

// Params and query together.
app.get('/greet/:name', (req, res) => {
  const hello = req.query.lang === 'hi' ? 'Namaste' : 'Hello';
  res.send(`${hello}, ${req.params.name}!`);
});

app.listen(PORT, async () => {
  console.log(`Cafe API listening on http://localhost:${PORT}`);

  for (const path of ['/', '/menu', '/menu?veg=true', '/menu/2', '/menu/9', '/greet/Anita?lang=hi', '/nothing-here']) {
    const res = await fetch(`http://localhost:${PORT}${path}`);
    console.log(`GET ${path} -> ${res.status} ${res.headers.get('content-type')}`);
    console.log('   ', (await res.text()).slice(0, 90));
  }
  console.log('Server is still listening on port 3000.');
});
