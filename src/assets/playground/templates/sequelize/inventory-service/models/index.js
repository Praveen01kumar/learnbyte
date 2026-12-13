const { Sequelize } = require('sequelize');
const defineProduct = require('./product');
const defineStockMove = require('./stock-move');

// One place that builds the connection, registers models and wires up the
// associations. Everything else imports `db` from here.
const sequelize = new Sequelize('sqlite::memory:', { logging: false });

const Product = defineProduct(sequelize);
const StockMove = defineStockMove(sequelize);

Product.hasMany(StockMove, { as: 'moves', foreignKey: { name: 'productId', allowNull: false }, onDelete: 'CASCADE' });
StockMove.belongsTo(Product, { as: 'product', foreignKey: 'productId' });

module.exports = { sequelize, Product, StockMove };
