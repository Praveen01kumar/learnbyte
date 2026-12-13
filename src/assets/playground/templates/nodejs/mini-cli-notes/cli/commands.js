const store = require('../store');

const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const DEFAULT_PRICE = 40;

// Every command returns { ok, message }. Returning data instead of printing inside the command
// keeps the commands easy to test and lets main.js own the console and the exit code.
const commands = {
  add({ args, flags }) {
    const [day, ...nameParts] = args;
    const dish = nameParts.join(' ');
    if (!DAYS.includes(day)) {
      return { ok: false, message: `Unknown day "${day}". Use one of: ${DAYS.join(', ')}` };
    }
    if (!dish) {
      return { ok: false, message: 'Give the dish a name.' };
    }
    const price = flags.price === undefined ? DEFAULT_PRICE : Number(flags.price);
    const menu = store.load();
    (menu[day] ??= []).push({ dish, veg: flags.veg === true, price });
    store.save(menu);
    return { ok: true, message: `Added to ${day}: ${dish} (${flags.veg ? 'veg' : 'non-veg'}, ${price})` };
  },

  list() {
    const menu = store.load();
    const lines = DAYS.filter((d) => menu[d]?.length).map((d) => {
      const items = menu[d].map((m, i) => `${i + 1}. ${m.dish}${m.veg ? ' (v)' : ''}`);
      return `${d}: ${items.join(' | ')}`;
    });
    return { ok: true, message: lines.length ? lines.join('\n') : 'The menu is empty. Try: add mon "Poha"' };
  },

  remove({ args }) {
    const [day, position] = args;
    const menu = store.load();
    const index = Number(position) - 1;
    if (!menu[day] || !menu[day][index]) {
      return { ok: false, message: `Nothing at position ${position} on ${day}.` };
    }
    const [gone] = menu[day].splice(index, 1);
    if (menu[day].length === 0) delete menu[day];
    store.save(menu);
    return { ok: true, message: `Removed ${gone.dish} from ${day}.` };
  },

  stats() {
    const dishes = Object.values(store.load()).flat();
    const veg = dishes.filter((d) => d.veg).length;
    const total = dishes.reduce((sum, d) => sum + d.price, 0);
    return { ok: true, message: `${dishes.length} dishes, ${veg} vegetarian, combined price ${total}` };
  },
};

function run({ command, args, flags }) {
  const handler = commands[command];
  if (!handler) {
    return { ok: false, message: `Unknown command "${command}". Commands: ${Object.keys(commands).join(', ')}` };
  }
  return handler({ args, flags });
}

module.exports = { run };
