// A tiny hand-written argument parser. (util.parseArgs does more, but writing one once
// shows what "parsing arguments" really means.)

function parseArgs(argv) {
  const positionals = [];
  const flags = {};

  for (const token of argv) {
    if (token.startsWith('--')) {
      const [name, value] = token.slice(2).split('='); // --price=45 -> ['price', '45']
      flags[name] = value === undefined ? true : value; // --veg has no value, so it is just "on"
    } else {
      positionals.push(token);
    }
  }

  const [command = 'help', ...rest] = positionals;
  return { command, args: rest, flags };
}

module.exports = { parseArgs };
