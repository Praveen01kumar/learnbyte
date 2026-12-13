// Click counter: one variable (count), one function that updates the screen (render).

const display = document.getElementById('count');
const message = document.getElementById('message');
const stepSelect = document.getElementById('step');

let count = 0;
const MILESTONES = { 10: 'Ten cups! Chai is flowing.', 50: 'Fifty cups - time to restock milk.' };

function render() {
  display.textContent = String(count);
  display.classList.toggle('low', count < 0);
  display.classList.toggle('high', count >= 10);
  message.textContent = MILESTONES[count] ?? '';
}

// Read the step fresh each time: select values are strings, so convert them.
function step() { return Number(stepSelect.value); }

function change(delta) {
  count += delta;
  console.log(`count is now ${count} (changed by ${delta > 0 ? '+' : ''}${delta})`);
  render();
}

document.getElementById('plus').addEventListener('click', () => change(step()));
document.getElementById('minus').addEventListener('click', () => change(-step()));
document.getElementById('reset').addEventListener('click', () => {
  count = 0;
  console.log('reset');
  render();
});

// Keyboard shortcuts: + and - keys also work (focus the page first)
document.addEventListener('keydown', (event) => {
  if (event.key === '+') change(step());
  if (event.key === '-') change(-step());
});

render();
console.log('Counter ready. Click the buttons or press + / -');
