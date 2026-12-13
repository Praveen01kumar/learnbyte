const { Sequelize, DataTypes } = require('sequelize');

// A connection string is the quickest way in. In a real project 'sqlite::memory:'
// would be a file path or a postgres:// URL; here every dialect runs in memory
// and the dialect only changes the SQL text you see in the log.
// Leaving `logging` at its default makes Sequelize print every statement it runs,
// which is the best way to learn what your code actually asks the database to do.
const sequelize = new Sequelize('sqlite::memory:');

// authenticate() just runs a trivial query to prove the connection is alive.
await sequelize.authenticate();
console.log('Connection has been established successfully.');

// define() describes a table. Sequelize adds id, createdAt and updatedAt for us.
const Plant = sequelize.define('Plant', {
  name: { type: DataTypes.STRING, allowNull: false },
  species: DataTypes.STRING,
  waterEveryDays: { type: DataTypes.INTEGER, defaultValue: 7 },
});

// The model name 'Plant' becomes the table name 'Plants' (pluralised).
console.log('table name:', Plant.getTableName());
console.log('registered models:', Object.keys(sequelize.models));

// Nothing exists in the database until we sync. Without this line the first
// query would fail with "no such table: Plants".
await sequelize.sync();

// create() = build() + save(): validate, then INSERT.
const fern = await Plant.create({ name: 'Boston fern', species: 'Nephrolepis exaltata' });
await Plant.create({ name: 'Cactus', waterEveryDays: 21 });

// The defaults were filled in on the JavaScript side before the INSERT.
console.log('fern waters every', fern.waterEveryDays, 'days');
console.log('fern has an id now:', fern.id);

// findAll() returns model instances in insertion order, not plain objects.
const plants = await Plant.findAll();
console.log(plants.length, 'plants:', plants.map((p) => p.name));

// toJSON() gives a plain object you can log or send over the wire.
const plain = plants[1].toJSON();
console.log(plain.name, plain.waterEveryDays, plain.createdAt instanceof Date);

await sequelize.close();
