// EventEmitter: a pizza shop where each stage of an order is an event.
// Whoever cares about "order placed" or "pizza ready" subscribes; the desk never has to know who.

const EventEmitter = require('events');
const { once } = require('events');

class PizzaDesk extends EventEmitter {
  constructor() {
    super();
    this.nextId = 1;
  }

  place(flavour, quantity) {
    if (quantity < 1) {
      // An 'error' event with no listener THROWS. That is deliberate: silent failures are worse.
      this.emit('error', new Error(`Cannot order ${quantity} pizzas`));
      return null;
    }
    const order = { id: this.nextId++, flavour, quantity };
    this.emit('placed', order);
    return order;
  }
}

const desk = new PizzaDesk();

// ---- 1. on(): listeners run in the order you added them -----------------------------
desk.on('placed', (order) => console.log(`[kitchen] start baking #${order.id}: ${order.quantity} x ${order.flavour}`));
desk.on('placed', (order) => console.log(`[billing] invoice for #${order.id}`));

// prependListener() jumps the queue
desk.prependListener('placed', (order) => console.log(`[audit] order #${order.id} received`));

// ---- 2. emit() is synchronous -------------------------------------------------------
// Every listener finishes BEFORE the line after emit() runs. It is not a message queue.
console.log('before place()');
const first = desk.place('margherita', 2);
console.log('after place(), got back', first);

// ---- 3. once(): react a single time -------------------------------------------------
desk.once('placed', (order) => console.log(`[promo] first order of the day (#${order.id}) gets free garlic bread`));
desk.place('farmhouse', 1);
desk.place('paneer tikka', 3); // the promo listener is already gone
console.log('placed listeners left:', desk.listenerCount('placed'));

// ---- 4. off(): you need the same function reference -----------------------------------
const noisy = () => console.log('[noise] this should be removed');
desk.on('placed', noisy);
desk.off('placed', noisy);
desk.place('corn', 1);
console.log('Event names with listeners:', desk.eventNames());

// ---- 5. emit() returns whether anybody was listening ---------------------------------
console.log('someone heard "ready"?', desk.emit('ready', 1));
desk.on('ready', (id) => console.log(`[counter] order #${id} is ready`));
console.log('someone heard "ready"?', desk.emit('ready', 1));

// ---- 6. the special 'error' event ---------------------------------------------------
try {
  desk.place('plain base', 0);
} catch (err) {
  console.log('Unhandled error event threw:', err.message);
}
desk.on('error', (err) => console.log('[desk] handled error:', err.message));
desk.place('plain base', 0);

// ---- 7. Waiting for an event with promises ------------------------------------------
async function main() {
  setTimeout(() => desk.emit('delivered', { id: 1, minutes: 24 }), 20);
  const [delivery] = await once(desk, 'delivered'); // resolves with an ARRAY of the emit arguments
  console.log(`Order #${delivery.id} delivered in ${delivery.minutes} minutes`);
}
main();

// Output:
// before place()
// [audit] order #1 received
// [kitchen] start baking #1: 2 x margherita
// [billing] invoice for #1
// after place(), got back { id: 1, flavour: 'margherita', quantity: 2 }
// [audit] order #2 received
// [kitchen] start baking #2: 1 x farmhouse
// [billing] invoice for #2
// [promo] first order of the day (#2) gets free garlic bread
// [audit] order #3 received
// [kitchen] start baking #3: 3 x paneer tikka
// [billing] invoice for #3
// placed listeners left: 3
// [audit] order #4 received
// [kitchen] start baking #4: 1 x corn
// [billing] invoice for #4
// Event names with listeners: [ 'placed' ]
// someone heard "ready"? false
// [counter] order #1 is ready
// someone heard "ready"? true
// Unhandled error event threw: Cannot order 0 pizzas
// [desk] handled error: Cannot order 0 pizzas
// Order #1 delivered in 24 minutes
