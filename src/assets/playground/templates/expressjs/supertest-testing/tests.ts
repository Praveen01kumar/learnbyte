// Testing an Express app with supertest. supertest starts your app on a throwaway port,
// sends the request and closes everything again, so there is no app.listen in the test.
import { strict as assert } from 'assert';
import request from 'supertest';
import { createApp } from './app';

// A 15-line test runner so the file runs anywhere. In a real project this would be Jest, Vitest or node:test.
const results: { name: string; error?: unknown }[] = [];
async function test(name: string, fn: () => Promise<void>): Promise<void> {
  try {
    await fn();
    results.push({ name });
    console.log('  ok   ' + name);
  } catch (error) {
    results.push({ name, error });
    console.log('  FAIL ' + name);
    console.log('       ' + (error instanceof Error ? error.message : error));
  }
}

async function main(): Promise<void> {
  const app = createApp();

  await test('totals a cart without a coupon', async () => {
    const res = await request(app)
      .post('/cart/total')
      .send({ lines: [{ sku: 'PEN', price: 10, qty: 3 }, { sku: 'BOOK', price: 120, qty: 1 }] })
      .expect(200)
      .expect('Content-Type', /json/)
      .expect('X-Currency', 'INR');
    assert.deepEqual(res.body, { subtotal: 150, discount: 0, total: 150 });
  });

  await test('applies a percentage coupon', async () => {
    const res = await request(app).post('/cart/total').send({ lines: [{ sku: 'LAMP', price: 500, qty: 2 }], coupon: 'DIWALI10' });
    assert.equal(res.status, 200);
    assert.equal(res.body.discount, 100);
    assert.equal(res.body.total, 900);
  });

  await test('rejects an unknown coupon with 422', async () => {
    await request(app)
      .post('/cart/total')
      .send({ lines: [{ sku: 'LAMP', price: 500, qty: 1 }], coupon: 'FREEBIE' })
      .expect(422, { error: 'Unknown coupon FREEBIE' });
  });

  await test('rejects an empty cart', async () => {
    const res = await request(app).post('/cart/total').send({ lines: [] });
    assert.equal(res.status, 400);
    assert.match(res.body.error, /non-empty/);
  });

  await test('profile needs a login, and agent keeps the session cookie', async () => {
    await request(app).get('/profile').expect(401);
    const agent = request.agent(app);
    await agent.post('/login').send({ name: 'Farah' }).expect(200);
    const profile = await agent.get('/profile').expect(200);
    assert.deepEqual(profile.body, { name: 'Farah' });
  });

  // This one fails on purpose so you can read what a failing supertest assertion looks like.
  await test('(deliberate failure) wrong status expectation', async () => {
    await request(app).post('/cart/total').send({ lines: [] }).expect(200);
  });

  const failed = results.filter((r) => r.error).length;
  console.log(`\n${results.length - failed} passed, ${failed} failed`);
}

main();
