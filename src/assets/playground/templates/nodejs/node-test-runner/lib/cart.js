// The code under test: a small shopping cart.
class Cart {
  #lines = new Map();
  #discount = 0;
  #onChange;

  constructor({ onChange = () => {} } = {}) {
    this.#onChange = onChange;
  }

  add({ sku, price, qty }) {
    if (!(qty > 0)) throw new RangeError('quantity must be positive');
    const existing = this.#lines.get(sku);
    this.#lines.set(sku, { sku, price, qty: (existing?.qty ?? 0) + qty });
    this.#onChange(`added ${sku}`);
  }

  remove(sku) {
    if (!this.#lines.delete(sku)) throw new Error(`Unknown sku: ${sku}`);
  }

  lines() {
    return [...this.#lines.values()];
  }

  async applyCode(code) {
    // pretend this calls a coupon service
    await new Promise((resolve) => setTimeout(resolve, 5));
    if (code === 'FIRST10') {
      this.#discount = Math.round(this.#subtotal() * 0.1);
    }
    return this.#discount;
  }

  #subtotal() {
    return this.lines().reduce((sum, line) => sum + line.price * line.qty, 0);
  }

  total() {
    return this.#subtotal() - this.#discount;
  }
}

module.exports = { Cart };
