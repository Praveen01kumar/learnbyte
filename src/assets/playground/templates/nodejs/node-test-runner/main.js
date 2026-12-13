// Node's built-in test runner (node:test), no Jest or Mocha needed.
// Scenario: unit tests for a shopping cart module that lives in lib/cart.js.
// Tests are queued while this file loads and then run one after the other.

const { test, describe, it, beforeEach, mock } = require('node:test');
const assert = require('node:assert/strict'); // strict mode: equal() means ===
const { Cart } = require('./lib/cart');

// ---- 1. Plain tests -----------------------------------------------------------------
test('an empty cart totals zero', () => {
  assert.equal(new Cart().total(), 0);
});

// Async tests just return a promise
test('discount codes are checked asynchronously', async () => {
  const cart = new Cart();
  cart.add({ sku: 'tea-250', price: 120, qty: 1 });
  const saved = await cart.applyCode('FIRST10');
  assert.equal(saved, 12);
  assert.equal(cart.total(), 108);
});

// ---- 2. Suites with a fresh cart per test -------------------------------------------
describe('Cart', () => {
  let cart;

  beforeEach(() => {
    cart = new Cart(); // runs before every test in this suite
    cart.add({ sku: 'rice-5kg', price: 450, qty: 1 });
  });

  it('adds up price x quantity', () => {
    cart.add({ sku: 'dal-1kg', price: 140, qty: 2 });
    assert.equal(cart.total(), 730);
  });

  it('merges lines with the same sku', () => {
    cart.add({ sku: 'rice-5kg', price: 450, qty: 1 });
    assert.deepEqual(cart.lines(), [{ sku: 'rice-5kg', price: 450, qty: 2 }]);
  });

  it('rejects negative quantities', () => {
    assert.throws(() => cart.add({ sku: 'oil', price: 200, qty: -1 }), /quantity must be positive/);
  });

  // ---- 3. Subtests through the test context ----------------------------------------
  it('removes items', async (t) => {
    await t.test('removing a known sku works', () => {
      cart.remove('rice-5kg');
      assert.equal(cart.lines().length, 0);
    });
    await t.test('removing an unknown sku is an error', () => {
      assert.throws(() => cart.remove('ghost'), { message: 'Unknown sku: ghost' });
    });
  });
});

// ---- 4. Mocks: spy on a function without changing the code ---------------------------
test('mock.fn records calls', () => {
  const notify = mock.fn((message) => message.length);
  const cart = new Cart({ onChange: notify });
  cart.add({ sku: 'salt', price: 20, qty: 1 });
  cart.add({ sku: 'sugar', price: 45, qty: 1 });

  assert.equal(notify.mock.callCount(), 2);
  assert.deepEqual(notify.mock.calls[0].arguments, ['added salt']);
  assert.equal(notify.mock.calls[1].result, 11);
});

// ---- 5. Skip and todo -----------------------------------------------------------------
test('coupons stack', { skip: 'stacking rules not decided yet' }, () => {});
test('gift wrapping', { todo: true }, () => {});

// Try this: uncomment the next test and run again to see how a failure is reported.
// test('this one fails on purpose', () => {
//   assert.equal(new Cart().total(), 5);
// });

// The runner prints a spec-style tree like this, then a summary (the ms timings will differ):
//
// ✔ an empty cart totals zero (0.4ms)
// ✔ discount codes are checked asynchronously (18.8ms)
// ▶ Cart
//   ✔ adds up price x quantity (0.1ms)
//   ✔ merges lines with the same sku (0.2ms)
//   ✔ rejects negative quantities (0.2ms)
//   ▶ removes items
//     ✔ removing a known sku works (0.1ms)
//     ✔ removing an unknown sku is an error (0.1ms)
//   ✔ removes items (0.3ms)
// ✔ Cart (1.1ms)
// ✔ mock.fn records calls (0.3ms)
// ﹣ coupons stack (0.1ms) # stacking rules not decided yet
// ✔ gift wrapping (0.1ms) # TODO
// ℹ tests 11
// ℹ suites 1
// ℹ pass 9
// ℹ fail 0
// ℹ cancelled 0
// ℹ skipped 1
// ℹ todo 1
// ℹ duration_ms 22.4
