// Interactive command-line program with readline: a hostel mess sign-up desk.
//
// HOW TO RUN: press Run, then type your answers in the Console panel's input box and hit Enter.
// The program waits at every question, exactly like a real terminal.

const readline = require('readline/promises');

const MEALS = ['breakfast', 'lunch', 'dinner'];

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  // question() resolves with whatever the user typed (without the newline). It is always a string.
  const name = (await rl.question('Your name? ')).trim();

  // Input is untrusted. Ask again until the value makes sense.
  let age = NaN;
  while (Number.isNaN(age) || age < 16 || age > 80) {
    const raw = await rl.question('Your age (16-80)? ');
    age = Number(raw); // Number('') is 0, Number('abc') is NaN, Number(' 29 ') is 29
    if (Number.isNaN(age) || age < 16 || age > 80) {
      console.log(`"${raw}" is not a valid age, try again.`);
    }
  }

  const meal = (await rl.question(`Pick a meal (${MEALS.join('/')}), Enter for lunch: `)).trim().toLowerCase() || 'lunch';
  if (!MEALS.includes(meal)) {
    console.log(`No such meal "${meal}", defaulting to lunch.`);
  }

  rl.close(); // forgetting this keeps the program waiting for more input forever

  const finalMeal = MEALS.includes(meal) ? meal : 'lunch';
  console.log('');
  console.log(`Registered: ${name} (age ${age}) for ${finalMeal}.`);
  console.log(age < 18 ? 'Parent permission slip required.' : 'No permission slip needed.');
}

main();

// Example session if you answer Meera, 29 and press Enter on the last question:
//   Your name? Meera
//   Your age (16-80)? 29
//   Pick a meal (breakfast/lunch/dinner), Enter for lunch:
//
//   Registered: Meera (age 29) for lunch.
//   No permission slip needed.
