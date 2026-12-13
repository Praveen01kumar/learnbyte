// A type-safe event emitter. Instead of `emit(name: string, ...args: any[])`, the event map
// ties every event name to the exact payload type, so typos and wrong payloads fail at compile time.

type Listener<Payload> = (payload: Payload) => void;

class TypedEmitter<Events extends object> {
  private listeners: { [K in keyof Events]?: Array<Listener<Events[K]>> } = {};

  on<K extends keyof Events>(event: K, listener: Listener<Events[K]>): () => void {
    const list = this.listeners[event] ?? (this.listeners[event] = []);
    list.push(listener);
    // Returning an unsubscribe function avoids having to keep the listener reference around.
    return () => this.off(event, listener);
  }

  off<K extends keyof Events>(event: K, listener: Listener<Events[K]>): void {
    const list = this.listeners[event];
    if (!list) return;
    const index = list.indexOf(listener);
    if (index !== -1) list.splice(index, 1);
  }

  once<K extends keyof Events>(event: K, listener: Listener<Events[K]>): void {
    const stop = this.on(event, (payload) => {
      stop();
      listener(payload);
    });
  }

  emit<K extends keyof Events>(event: K, payload: Events[K]): number {
    const list = this.listeners[event] ?? [];
    // Copy so listeners that unsubscribe while we loop do not skip others.
    [...list].forEach((fn) => fn(payload));
    return list.length;
  }
}

// The event map for a pizza kitchen.
interface KitchenEvents {
  orderPlaced: { orderId: number; toppings: string[] };
  pizzaReady: { orderId: number; minutes: number };
  closed: undefined;
}

const kitchen = new TypedEmitter<KitchenEvents>();

kitchen.on('orderPlaced', ({ orderId, toppings }) => {
  console.log(`Order #${orderId}: ${toppings.join(' + ')}`);
});

const stopLogging = kitchen.on('pizzaReady', (p) => {
  console.log(`Order #${p.orderId} ready after ${p.minutes} min`);
});

kitchen.once('closed', () => console.log('Kitchen closed (once)'));

console.log('Listeners notified:', kitchen.emit('orderPlaced', { orderId: 1, toppings: ['corn', 'olives'] }));
kitchen.emit('pizzaReady', { orderId: 1, minutes: 11 });

stopLogging(); // unsubscribe
console.log('After unsubscribe:', kitchen.emit('pizzaReady', { orderId: 2, minutes: 9 }));

kitchen.emit('closed', undefined);
console.log('Second close notifies:', kitchen.emit('closed', undefined));

// These do not compile:
// kitchen.emit('orderPlaced', { orderId: 'one', toppings: [] });  // orderId must be a number
// kitchen.on('pizzaready', () => {});                               // typo in the event name

// Gotcha: the map uses `undefined` for events without data, so you must pass it explicitly.
// If that feels noisy, add a conditional rest parameter: `...args: Events[K] extends undefined ? [] : [Events[K]]`.

/*
Expected output:
Order #1: corn + olives
Listeners notified: 1
Order #1 ready after 11 min
After unsubscribe: 0
Kitchen closed (once)
Second close notifies: 0
*/

export {};
