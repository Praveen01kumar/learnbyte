import {
  Sequelize,
  DataTypes,
  Model,
  Transaction,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from 'sequelize';

// Only echo the transaction control statements; the transaction id is random,
// so it is replaced with a fixed label to keep the output readable.
const sequelize = new Sequelize('sqlite::memory:', {
  logging: (sql: string) => {
    if (/BEGIN|START TRANSACTION|COMMIT|ROLLBACK/.test(sql)) {
      console.log('  sql>', sql.replace(/\([0-9a-f-]{36}\)/, '(tx)'));
    }
  },
});

class Wallet extends Model<InferAttributes<Wallet>, InferCreationAttributes<Wallet>> {
  declare id: CreationOptional<number>;
  declare owner: string;
  declare balanceCents: number;
}

class Ledger extends Model<InferAttributes<Ledger>, InferCreationAttributes<Ledger>> {
  declare id: CreationOptional<number>;
  declare fromWalletId: number;
  declare toWalletId: number;
  declare amountCents: number;
}

Wallet.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    owner: { type: DataTypes.STRING, allowNull: false },
    // Money as integer cents: floating point and currency do not mix.
    balanceCents: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 0 } },
  },
  { sequelize, modelName: 'Wallet', timestamps: false }
);

Ledger.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    fromWalletId: { type: DataTypes.INTEGER, allowNull: false },
    toWalletId: { type: DataTypes.INTEGER, allowNull: false },
    amountCents: { type: DataTypes.INTEGER, allowNull: false },
  },
  { sequelize, modelName: 'Ledger', timestamps: false }
);

class InsufficientFundsError extends Error {
  constructor(owner: string, needed: number, available: number) {
    super(`${owner} needs ${needed} cents but only has ${available}`);
    this.name = 'InsufficientFundsError';
  }
}

// Every query that belongs to the transfer receives { transaction: t }.
// Forget it on one statement and that statement runs outside the transaction,
// so a rollback would not undo it.
async function transfer(fromId: number, toId: number, amountCents: number): Promise<void> {
  await sequelize.transaction(async (t: Transaction) => {
    const from = await Wallet.findByPk(fromId, { transaction: t });
    const to = await Wallet.findByPk(toId, { transaction: t });
    if (!from || !to) throw new Error('unknown wallet');

    // Write the ledger first, on purpose: if the balance check below throws,
    // this row has to disappear too. That is what the rollback is for.
    await Ledger.create({ fromWalletId: fromId, toWalletId: toId, amountCents }, { transaction: t });

    if (from.balanceCents < amountCents) {
      throw new InsufficientFundsError(from.owner, amountCents, from.balanceCents);
    }
    await from.decrement('balanceCents', { by: amountCents, transaction: t });
    await to.increment('balanceCents', { by: amountCents, transaction: t });
  });
  // Resolving the callback commits; throwing inside it rolls back and rethrows.
}

async function printState(label: string): Promise<void> {
  const wallets = await Wallet.findAll({ order: [['id', 'ASC']] });
  const ledgerRows = await Ledger.count();
  console.log(`${label}:`, wallets.map((w) => `${w.owner}=${w.balanceCents}`).join(', '), `| ledger rows: ${ledgerRows}`);
}

async function main(): Promise<void> {
  await sequelize.sync({ force: true });
  const [iris, omar] = await Wallet.bulkCreate([
    { owner: 'Iris', balanceCents: 5000 },
    { owner: 'Omar', balanceCents: 1200 },
  ]);
  await printState('start');

  console.log('transfer 2000 from Iris to Omar');
  await transfer(iris.id, omar.id, 2000);
  await printState('after success');

  console.log('transfer 9000 from Iris to Omar (too much)');
  try {
    await transfer(iris.id, omar.id, 9000);
  } catch (err) {
    if (err instanceof InsufficientFundsError) {
      console.log('rejected:', err.message);
    } else {
      throw err;
    }
  }
  // The ledger row written before the failure is gone: ledger rows still 1.
  await printState('after failed transfer');

  // Unmanaged style: you own commit() and rollback().
  const t = await sequelize.transaction();
  try {
    await Wallet.update({ balanceCents: 0 }, { where: { owner: 'Omar' }, transaction: t });
    const inside = await Wallet.findOne({ where: { owner: 'Omar' }, transaction: t });
    console.log('inside the transaction Omar has', inside?.balanceCents);
    throw new Error('changed my mind');
  } catch (err) {
    await t.rollback();
    console.log('manual rollback because:', (err as Error).message);
  }
  await printState('after manual rollback');

  // afterCommit hooks run only when the commit really happens.
  const t2 = await sequelize.transaction();
  t2.afterCommit(() => console.log('afterCommit fired: safe to send the receipt email now'));
  await Wallet.increment('balanceCents', { by: 100, where: { owner: 'Iris' }, transaction: t2 });
  await t2.commit();
  await printState('final');
}

main().catch((err: unknown) => {
  console.error('failed:', err);
});
