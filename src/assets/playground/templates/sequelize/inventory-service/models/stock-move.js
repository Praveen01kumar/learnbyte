const { DataTypes } = require('sequelize');

// One row per change in stock. Positive quantity = received, negative = shipped.
// Keeping the history means onHand can always be re-derived and audited.
module.exports = (sequelize) =>
  sequelize.define(
    'StockMove',
    {
      quantity: { type: DataTypes.INTEGER, allowNull: false },
      reason: { type: DataTypes.ENUM('purchase', 'sale', 'return', 'adjustment'), allowNull: false },
      note: DataTypes.STRING,
    },
    { tableName: 'stock_moves', updatedAt: false }
  );
