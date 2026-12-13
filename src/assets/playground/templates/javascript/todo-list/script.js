// To-do list: state lives in an array; render() redraws the list from that array.
// The golden rule: change the data first, then re-render. Never treat the DOM as your source of truth.

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const summary = document.getElementById('summary');
const filterBar = document.querySelector('.filters');

let nextId = 4;
let filter = 'all';
const todos = [
  { id: 1, text: 'Water the balcony plants', done: true },
  { id: 2, text: 'Pay the electricity bill', done: false },
  { id: 3, text: 'Call the plumber', done: false },
];

function visibleTodos() {
  if (filter === 'open') return todos.filter((t) => !t.done);
  if (filter === 'done') return todos.filter((t) => t.done);
  return todos;
}

function render() {
  list.textContent = '';                       // clear, then rebuild
  const shown = visibleTodos();
  if (shown.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.textContent = 'Nothing here.';
    list.appendChild(empty);
  }
  for (const todo of shown) {
    const li = document.createElement('li');
    li.dataset.id = String(todo.id);
    if (todo.done) li.classList.add('done');

    const label = document.createElement('span');
    label.className = 'label';
    label.textContent = todo.text;             // textContent, never innerHTML, for user text (avoids HTML injection)

    const remove = document.createElement('button');
    remove.className = 'remove';
    remove.type = 'button';
    remove.textContent = 'Delete';
    remove.setAttribute('aria-label', `Delete "${todo.text}"`);

    li.append(label, remove);
    list.appendChild(li);
  }
  const open = todos.filter((t) => !t.done).length;
  summary.textContent = `${open} open, ${todos.length - open} done`;

  for (const button of filterBar.querySelectorAll('button')) {
    button.classList.toggle('active', button.dataset.filter === filter);
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();                      // stop the page from reloading
  const text = input.value.trim();
  if (!text) { input.focus(); return; }
  todos.push({ id: nextId++, text, done: false });
  console.log('added:', text);
  input.value = '';
  input.focus();
  render();
});

// Event delegation: one listener on the <ul> handles every present and future item.
list.addEventListener('click', (event) => {
  const li = event.target.closest('li[data-id]');
  if (!li) return;
  const id = Number(li.dataset.id);
  if (event.target.closest('.remove')) {
    const index = todos.findIndex((t) => t.id === id);
    console.log('deleted:', todos[index].text);
    todos.splice(index, 1);
  } else {
    const todo = todos.find((t) => t.id === id);
    todo.done = !todo.done;
    console.log(todo.done ? 'completed:' : 'reopened:', todo.text);
  }
  render();
});

filterBar.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-filter]');
  if (!button) return;
  filter = button.dataset.filter;
  render();
});

render();
console.log('To-do list ready with', todos.length, 'tasks');
