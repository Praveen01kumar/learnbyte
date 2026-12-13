const { Sequelize, DataTypes, ValidationError, UniqueConstraintError } = require('sequelize');

const sequelize = new Sequelize('sqlite::memory:', { logging: false });

// Validators run in JavaScript BEFORE the INSERT. Constraints such as `unique`
// are enforced by the database itself, so they surface as a different error.
const Member = sequelize.define('Member', {
  username: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: { len: [3, 12], isAlphanumeric: true },
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: { isEmail: { msg: 'That does not look like an email address' } },
  },
  age: {
    type: DataTypes.INTEGER,
    validate: { min: 13, max: 120 },
  },
  plan: {
    type: DataTypes.STRING,
    defaultValue: 'free',
    validate: { isIn: [['free', 'pro', 'team']] },
  },
  referralCode: {
    type: DataTypes.STRING,
    // A custom validator is just a function. Throw to reject the value.
    validate: {
      mustStartWithRef(value) {
        if (value !== null && !String(value).startsWith('REF-')) {
          throw new Error('referral codes start with REF-');
        }
      },
    },
  },
});

await sequelize.sync({ force: true });

// A small helper so every case below prints the same way.
async function attempt(label, values) {
  try {
    const m = await Member.create(values);
    console.log(`[ok]   ${label} -> id ${m.id}`);
  } catch (err) {
    if (err instanceof UniqueConstraintError) {
      console.log(`[dupe] ${label} -> ${err.name}: ${err.errors[0].message} (fields: ${JSON.stringify(err.fields)})`);
    } else if (err instanceof ValidationError) {
      console.log(`[bad]  ${label} -> ${err.name}`);
      for (const item of err.errors) {
        console.log(`         ${item.path}: ${item.message}  <${item.type}, ${item.validatorKey}>`);
      }
    } else {
      throw err; // not ours; let it crash loudly
    }
  }
}

await attempt('valid member', { username: 'kiran42', email: 'kiran@example.com', age: 29 });
await attempt('missing email', { username: 'noemail', age: 30 });
await attempt('too short + not alnum', { username: 'a!', email: 'x@example.com' });
await attempt('bad email and age', { username: 'tinyuser', email: 'nope', age: 7 });
await attempt('unknown plan', { username: 'planner', email: 'p@example.com', plan: 'gold' });
await attempt('custom validator', { username: 'refuser', email: 'r@example.com', referralCode: 'ABC-1' });
await attempt('duplicate username', { username: 'kiran42', email: 'other@example.com' });

// The whole message is also available as one string; handy for logs.
try {
  await Member.create({ email: 'broken' });
} catch (err) {
  console.log('--- combined message ---');
  console.log(err.message);
}

// validate() checks an instance without touching the database at all.
const draft = Member.build({ username: 'draftuser', email: 'draft@example.com', age: 200 });
try {
  await draft.validate();
} catch (err) {
  console.log('draft validate():', err.errors.map((e) => e.message));
}

// Validators run again on update(), so a bad change never reaches the table.
const kiran = await Member.findOne({ where: { username: 'kiran42' } });
try {
  await kiran.update({ age: 5 });
} catch (err) {
  console.log('update rejected:', err.errors[0].message);
}
console.log('stored age is still', (await kiran.reload()).age);
