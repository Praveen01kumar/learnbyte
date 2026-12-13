const { Sequelize, DataTypes } = require('sequelize');

// logging: false keeps the console readable. Flip it to console.log whenever
// you want to see the SQL behind a particular call.
const sequelize = new Sequelize('sqlite::memory:', { logging: false });

const Book = sequelize.define('Book', {
  title: { type: DataTypes.STRING, allowNull: false },
  isbn: { type: DataTypes.STRING, unique: true },
  price: { type: DataTypes.DECIMAL(8, 2), allowNull: false },
  copiesInStock: { type: DataTypes.INTEGER, defaultValue: 0 },
});

await sequelize.sync({ force: true });

// ---- Create -----------------------------------------------------------
const dune = await Book.create({ title: 'Dune', isbn: '978-0441172719', price: 9.99, copiesInStock: 12 });
console.log('created:', dune.id, dune.title);

// bulkCreate sends one INSERT with many rows and returns instances.
const batch = await Book.bulkCreate([
  { title: 'Neuromancer', isbn: '978-0441569595', price: 8.5, copiesInStock: 4 },
  { title: 'Hyperion', isbn: '978-0553283686', price: 10.25, copiesInStock: 0 },
  { title: 'Snow Crash', isbn: '978-0553380958', price: 7.75, copiesInStock: 9 },
]);
console.log('bulk created ids:', batch.map((b) => b.id));

// ---- Read -------------------------------------------------------------
const byKey = await Book.findByPk(2);
console.log('findByPk(2):', byKey.title);

const missing = await Book.findOne({ where: { title: 'Missing Book' } });
console.log('findOne with no match returns:', missing);

const cheap = await Book.findAll({ where: { price: 8.5 } });
console.log('price = 8.5:', cheap.map((b) => b.title));

// findOrCreate returns [instance, createdFlag]; handy for "upsert-like" imports.
const [hyperion, wasCreated] = await Book.findOrCreate({
  where: { isbn: '978-0553283686' },
  defaults: { title: 'Hyperion (duplicate)', price: 1 },
});
console.log('findOrCreate found existing row:', hyperion.title, '| created?', wasCreated);

const [ubik, ubikCreated] = await Book.findOrCreate({
  where: { isbn: '978-0553280401' },
  defaults: { title: 'Ubik', price: 6.5 },
});
console.log('findOrCreate made a new row:', ubik.title, '| created?', ubikCreated);

// ---- Update -----------------------------------------------------------
// Instance style: change attributes, then save. Only changed columns are written.
dune.price = 11.5;
console.log('changed fields before save:', dune.changed());
await dune.save();
console.log('changed fields after save:', dune.changed());

// update() on the instance does set + save in one go.
await dune.update({ copiesInStock: 10 });
console.log('dune stock:', dune.copiesInStock);

// Static update works on many rows at once and resolves to [affectedCount].
const result = await Book.update({ copiesInStock: 3 }, { where: { copiesInStock: 0 } });
console.log('static update result:', result);

// increment/decrement run "col = col + n" inside the database.
await dune.decrement('copiesInStock', { by: 2 });
await dune.reload();
console.log('after decrement and reload:', dune.copiesInStock);

// ---- Delete -----------------------------------------------------------
await ubik.destroy();
const removed = await Book.destroy({ where: { title: 'Snow Crash' } });
console.log('destroy() resolves to the number of deleted rows:', removed);

// ---- Count and summary ----------------------------------------------
console.log('books left:', await Book.count());
console.log('stock total:', await Book.sum('copiesInStock'));
console.log('priciest:', await Book.max('price'));

const titles = (await Book.findAll({ order: [['title', 'ASC']] })).map((b) => `${b.title} (${b.copiesInStock})`);
console.log(titles);
