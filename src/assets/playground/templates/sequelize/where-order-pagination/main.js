const { Sequelize, DataTypes, Op, fn, col } = require('sequelize');

const sequelize = new Sequelize('sqlite::memory:', { logging: false });

const Product = sequelize.define('Product', {
  sku: { type: DataTypes.STRING, allowNull: false, unique: true },
  name: { type: DataTypes.STRING, allowNull: false },
  category: { type: DataTypes.STRING, allowNull: false },
  price: { type: DataTypes.FLOAT, allowNull: false },
  stock: { type: DataTypes.INTEGER, defaultValue: 0 },
  discontinuedAt: DataTypes.DATE,
});

await sequelize.sync({ force: true });
await Product.bulkCreate([
  { sku: 'KB-100', name: 'Mechanical keyboard', category: 'peripherals', price: 89.9, stock: 14 },
  { sku: 'KB-200', name: 'Compact keyboard', category: 'peripherals', price: 59, stock: 0 },
  { sku: 'MS-010', name: 'Wireless mouse', category: 'peripherals', price: 24.5, stock: 40 },
  { sku: 'MN-270', name: '27 inch monitor', category: 'displays', price: 249, stock: 6 },
  { sku: 'MN-240', name: '24 inch monitor', category: 'displays', price: 159.99, stock: 11 },
  { sku: 'CB-001', name: 'USB-C cable', category: 'cables', price: 7.25, stock: 300 },
  { sku: 'CB-002', name: 'HDMI cable', category: 'cables', price: 9.5, stock: 120, discontinuedAt: new Date('2024-03-01') },
  { sku: 'DK-900', name: 'Docking station', category: 'peripherals', price: 189, stock: 3 },
]);

const names = (rows) => rows.map((r) => r.name);

// 1. Plain equality and implicit AND: every key in the object must match.
console.log('cables in stock:', names(await Product.findAll({ where: { category: 'cables', stock: { [Op.gt]: 0 } } })));

// 2. Comparison operators live under Symbol keys on Op.
console.log('$50 to $160:', names(await Product.findAll({ where: { price: { [Op.between]: [50, 160] } } })));

// 3. OR needs an explicit array of conditions.
console.log('out of stock or very pricey:', names(await Product.findAll({
  where: { [Op.or]: [{ stock: 0 }, { price: { [Op.gte]: 240 } }] },
})));

// 4. Arrays turn into IN, and Op.notIn is its mirror image.
console.log('displays or cables:', names(await Product.findAll({ where: { category: ['displays', 'cables'] } })));
console.log('not in peripherals:', names(await Product.findAll({ where: { category: { [Op.notIn]: ['peripherals'] } } })));

// 5. Text matching.
console.log('names with "keyboard":', names(await Product.findAll({ where: { name: { [Op.like]: '%keyboard%' } } })));
console.log('skus starting with CB:', (await Product.findAll({ where: { sku: { [Op.startsWith]: 'CB' } } })).map((p) => p.sku));

// 6. null handling: `col: null` becomes IS NULL, Op.not turns it into IS NOT NULL.
console.log('discontinued:', names(await Product.findAll({ where: { discontinuedAt: { [Op.not]: null } } })));
console.log('still sold (IS NULL):', (await Product.count({ where: { discontinuedAt: null } })));

// 7. Ordering: later entries only break ties between earlier ones.
const ranked = await Product.findAll({
  attributes: ['category', 'name', 'price'],
  order: [['category', 'ASC'], ['price', 'DESC']],
});
console.log(ranked.map((p) => `${p.category}/${p.name}/${p.price}`));

// 8. Pagination: limit + offset, with a stable order so pages never overlap.
const pageSize = 3;
for (let page = 1; page <= 3; page++) {
  const rows = await Product.findAll({ order: [['id', 'ASC']], limit: pageSize, offset: (page - 1) * pageSize });
  console.log(`page ${page}:`, rows.map((p) => p.sku));
}

// findAndCountAll gives the page and the grand total in one call.
const { count, rows } = await Product.findAndCountAll({ where: { category: 'peripherals' }, limit: 2, order: [['price', 'ASC']] });
console.log(`peripherals: ${count} total, showing`, names(rows));

// 9. Aggregates and grouping.
console.log('cheapest / priciest:', await Product.min('price'), '/', await Product.max('price'));
console.log('units in stock:', await Product.sum('stock'));

const perCategory = await Product.findAll({
  attributes: ['category', [fn('COUNT', col('id')), 'items'], [fn('SUM', col('stock')), 'units']],
  group: ['category'],
  order: [['category', 'ASC']],
  raw: true,
});
console.log(perCategory);
