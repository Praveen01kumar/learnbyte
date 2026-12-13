const { sequelize, Product, StockMove } = require('../models');

// Business rules live here, not in the models and not in main.js.

async function addProduct({ sku, name, unitPrice, reorderLevel }) {
  return Product.create({ sku: sku.toUpperCase(), name, unitPrice, reorderLevel });
}

// Changing stock touches two tables (the counter and the history), so both
// writes share one transaction. Either both happen or neither does.
async function recordMove(sku, quantity, reason, note) {
  return sequelize.transaction(async (transaction) => {
    const product = await Product.findOne({ where: { sku: sku.toUpperCase() }, transaction });
    if (!product) throw new Error(`Unknown SKU ${sku}`);

    if (product.onHand + quantity < 0) {
      throw new Error(`Cannot ship ${-quantity} x ${sku}: only ${product.onHand} on hand`);
    }
    await product.increment('onHand', { by: quantity, transaction });
    return StockMove.create({ productId: product.id, quantity, reason, note }, { transaction });
  });
}

async function lowStock() {
  const rows = await Product.scope('lowStock').findAll({ order: [['name', 'ASC']] });
  return rows.map((p) => ({ sku: p.sku, onHand: p.onHand, reorderLevel: p.reorderLevel }));
}

async function history(sku) {
  const product = await Product.findOne({
    where: { sku: sku.toUpperCase() },
    include: { model: StockMove, as: 'moves' },
    order: [[{ model: StockMove, as: 'moves' }, 'id', 'ASC']],
  });
  return product.moves.map((m) => `${m.quantity > 0 ? '+' : ''}${m.quantity} ${m.reason}`);
}

// A raw SQL report: sometimes a hand-written query is clearer than the ORM.
async function valuationReport() {
  const [rows] = await sequelize.query(
    `SELECT sku, name, onHand, unitPrice, onHand * unitPrice AS value
       FROM products
      WHERE onHand > :min
      ORDER BY value DESC`,
    { replacements: { min: 0 } }
  );
  return rows;
}

module.exports = { addProduct, recordMove, lowStock, history, valuationReport };
