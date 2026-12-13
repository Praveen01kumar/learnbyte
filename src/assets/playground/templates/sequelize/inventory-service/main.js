const { DataTypes } = require('sequelize');
const { sequelize, Product, StockMove } = require('./models');
const inventory = require('./services/inventory-service');

// A migration-style setup: build the schema with the query interface, the same
// calls you would put in an `up()` function. Sequelize's own sync() would
// create this too; the query interface gives you explicit control.
const qi = sequelize.getQueryInterface();

async function up() {
  await sequelize.sync({ force: true });
  // Later schema changes would be migrations too, for example:
  await qi.addColumn('products', 'supplier', { type: DataTypes.STRING, allowNull: true });
  await qi.addIndex('products', ['supplier'], { name: 'products_supplier_idx' });
}

await up();
console.log('tables:', (await qi.showAllTables()).sort());
const columns = await qi.describeTable('products');
console.log('product columns:', Object.keys(columns));

await inventory.addProduct({ sku: 'bolt-m6', name: 'M6 bolt (box of 100)', unitPrice: 4.8, reorderLevel: 20 });
await inventory.addProduct({ sku: 'nut-m6', name: 'M6 nut (box of 100)', unitPrice: 3.2, reorderLevel: 20 });
await inventory.addProduct({ sku: 'washer-m6', name: 'M6 washer (box of 200)', unitPrice: 2.1 });

await inventory.recordMove('bolt-m6', 60, 'purchase', 'first delivery');
await inventory.recordMove('nut-m6', 25, 'purchase');
await inventory.recordMove('washer-m6', 8, 'purchase');
await inventory.recordMove('bolt-m6', -45, 'sale', 'order #1042');
await inventory.recordMove('nut-m6', -3, 'sale');

console.log('bolt history:', await inventory.history('bolt-m6'));
console.log('low stock:', await inventory.lowStock());

// The failing case: the rule rejects it and the transaction leaves no trace.
const before = await StockMove.count();
try {
  await inventory.recordMove('washer-m6', -50, 'sale');
} catch (err) {
  console.log('rejected:', err.message);
}
console.log('stock moves before/after the failed sale:', before, await StockMove.count());

console.log('valuation report:');
console.table(await inventory.valuationReport());

const unknown = inventory.recordMove('ghost', 1, 'purchase');
await unknown.catch((e) => console.log('rejected:', e.message));

console.log('products total value:', (await Product.findAll()).reduce((s, p) => s + p.onHand * Number(p.unitPrice), 0).toFixed(2));
