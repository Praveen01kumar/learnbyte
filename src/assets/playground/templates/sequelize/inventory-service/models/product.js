const { DataTypes } = require('sequelize');

// Each model file exports a small function that receives the connection.
// That keeps the file free of global state and easy to test with another
// Sequelize instance later.
module.exports = (sequelize) =>
  sequelize.define(
    'Product',
    {
      sku: { type: DataTypes.STRING(20), allowNull: false, unique: true },
      name: { type: DataTypes.STRING, allowNull: false },
      unitPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false, validate: { min: 0 } },
      reorderLevel: { type: DataTypes.INTEGER, defaultValue: 5 },
      onHand: { type: DataTypes.INTEGER, defaultValue: 0, validate: { min: 0 } },
    },
    {
      tableName: 'products',
      indexes: [{ fields: ['name'] }],
      scopes: {
        // A column-to-column comparison can't be written as a plain object,
        // so the scope uses sequelize.where() with two col() references.
        lowStock: { where: sequelize.where(sequelize.col('onHand'), '<=', sequelize.col('reorderLevel')) },
      },
    }
  );
