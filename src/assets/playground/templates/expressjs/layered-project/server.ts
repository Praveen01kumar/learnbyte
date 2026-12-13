// Project: a task tracker API in layers.
//   models/       types shared by everything
//   services/     business rules, no HTTP
//   controllers/  routes that call the services
//   middleware/   error handling
//   app.ts        wires it together, server.ts starts it
import { createApp } from './app';

const PORT = Number(process.env.PORT ?? 3000);
const server = createApp().listen(PORT, async () => {
  console.log(`Task tracker listening on port ${PORT}`);
  const base = `http://localhost:${PORT}`;

  async function call(method: string, path: string, body?: object): Promise<void> {
    const res = await fetch(base + path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    console.log(`${method} ${path} -> ${res.status}`, (await res.text()) || '(no body)');
  }

  await call('GET', '/tasks');
  await call('GET', '/tasks?status=doing');
  await call('GET', '/tasks?status=sleeping');
  await call('POST', '/tasks', { title: '  Book the seminar hall ', assignee: 'Vikram' });
  await call('POST', '/tasks', {});
  await call('PATCH', '/tasks/3', { status: 'done' });
  await call('PATCH', '/tasks/3', { status: 'todo' });
  await call('GET', '/tasks/abc');
  await call('DELETE', '/tasks/1');
  await call('GET', '/tasks/1');
  await call('GET', '/reports');

  server.close();
});
