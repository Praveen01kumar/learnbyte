// Error handling and exit codes: validating a plant watering schedule before a CLI "deploys" it.
// A process tells the outside world how it went through its EXIT CODE: 0 means success,
// anything else means failure. Shell scripts and CI servers read that number, not your logs.
//
// This template ends with exit code 2 on purpose: look at the status line after the run.

// ---- 1. Custom error classes --------------------------------------------------------
class ScheduleError extends Error {
  constructor(message, options) {
    super(message, options); // options.cause keeps the original error attached
    this.name = new.target.name; // "ScheduleError", "ValidationError"... instead of plain "Error"
  }
}

class ValidationError extends ScheduleError {
  constructor(field, problem) {
    super(`${field}: ${problem}`);
    this.field = field;
    this.code = 'E_VALIDATION';
  }
}

class PlantNotFoundError extends ScheduleError {
  constructor(plant) {
    super(`No plant called "${plant}"`);
    this.plant = plant;
    this.code = 'E_NOT_FOUND';
  }
}

const garden = { fern: { everyDays: 2 }, cactus: { everyDays: 14 } };

function validate(entry) {
  if (!entry.plant) throw new ValidationError('plant', 'is required');
  if (!(entry.everyDays > 0)) throw new ValidationError('everyDays', 'must be a positive number');
  if (!garden[entry.plant]) throw new PlantNotFoundError(entry.plant);
  return entry;
}

// ---- 2. Catch by type, rethrow what you cannot handle ------------------------------
const entries = [
  { plant: 'fern', everyDays: 3 },
  { plant: '', everyDays: 3 },
  { plant: 'cactus', everyDays: -1 },
  { plant: 'bonsai', everyDays: 7 },
];

let failures = 0;
for (const entry of entries) {
  try {
    validate(entry);
    console.log(`ok: ${entry.plant} every ${entry.everyDays} days`);
  } catch (err) {
    if (err instanceof ValidationError) {
      failures++;
      console.log(`${err.name} [${err.code}] on field "${err.field}" -> ${err.message}`);
    } else if (err instanceof PlantNotFoundError) {
      failures++;
      console.log(`${err.name} [${err.code}] -> ${err.message}`);
    } else {
      throw err; // a bug, not bad input: do not swallow it
    }
  }
}

// ---- 3. Wrapping with cause ---------------------------------------------------------
function loadSchedule(text) {
  try {
    return JSON.parse(text);
  } catch (err) {
    throw new ScheduleError('Schedule file is unreadable', { cause: err });
  }
}
try {
  loadSchedule('{ not json');
} catch (err) {
  console.log(err.message, '| caused by:', err.cause.name);
}

// ---- 4. Async errors: await + try/catch ---------------------------------------------
const fetchWeather = async () => {
  throw new ScheduleError('weather service is down');
};

async function main() {
  try {
    await fetchWeather();
  } catch (err) {
    console.log('async failure caught:', err.message);
  }

  // ---- 5. Exit codes ----------------------------------------------------------------
  // Prefer setting process.exitCode and letting the program end naturally: timers and
  // streams get to finish. process.exit() stops immediately and can cut output short.
  if (failures > 0) {
    console.log(`${failures} invalid entries, setting exit code 2`);
    process.exitCode = 2;
  }
}

// The 'exit' event is your last chance to log. Only synchronous work runs here.
process.on('exit', (code) => {
  console.log(`process exiting with code ${code}`);
});

main();

// Note: in a terminal you can read the code with `echo $?` after the run.
// Real Node also lets you listen for process.on('uncaughtException') to log a crash before dying.
// Treat it as a last-resort logger, not a way to keep going: the program may be in a broken state.

// Output:
// ok: fern every 3 days
// ValidationError [E_VALIDATION] on field "plant" -> plant: is required
// ValidationError [E_VALIDATION] on field "everyDays" -> everyDays: must be a positive number
// PlantNotFoundError [E_NOT_FOUND] -> No plant called "bonsai"
// Schedule file is unreadable | caused by: SyntaxError
// async failure caught: weather service is down
// 3 invalid entries, setting exit code 2
// process exiting with code 2
