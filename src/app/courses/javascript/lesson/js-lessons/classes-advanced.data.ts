import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

export const classesAdvancedLessons: Record<string, JavaScriptLesson> = {
  'private-and-protected': {
    title: `JavaScript Private and Protected Properties and Methods Explained`,
    subtitle: `Hide the parts of a class that callers should never touch, and learn which tool fits which kind of hiding.`,
    introduction: [
      `Every class you write makes a promise: if you call the public methods in the right way, the object stays consistent. A wallet never goes negative, a library shelf never lends a book it does not have, a parcel never jumps from "created" to "delivered". That promise is worthless if any other file can reach in and overwrite the fields directly.`,
      `JavaScript private properties and methods solve this. Since ES2022 you can put a hash in front of a name and the engine itself refuses access from outside the class body. Before that, developers leaned on closures, symbols and naming habits, and you will still meet all of those in real codebases.`,
      `This lesson walks from the problem (public fields that anyone can break) to the language feature (hash-private fields, methods and accessors), then to the grey area called "protected", which JavaScript does not have as syntax but which you can imitate. The last topic covers static private members and the brand check that lets you ask "was this object really built by my class?".`,
    ],
    sections: [
      {
        heading: `1. Why Hide Anything: The Problem With Public Fields`,
        paragraphs: [
          `A plain class field is public. Any code that holds a reference to the object can read it, overwrite it with garbage, or delete it. For a quick script that is fine. For a class other people use, it means your validation lives in methods that nobody is forced to call.`,
          `The idea behind encapsulation is simple: expose a small, deliberate surface (the methods you want people to call) and keep the data that those methods depend on out of reach. Then you can change the inside later without breaking callers, and you can trust that the rules you wrote in deposit() or lend() are the only way the state changes.`,
          `Internally there is nothing special about a public field. It is an ordinary own property on the object, stored in the same table as everything else, enumerable and writable. That is exactly why it cannot be protected: the engine has no way to know which assignments are "allowed".`,
        ],
        analogy: `Think of a bank counter with a glass window. You slide a form through the slot and the cashier updates the ledger. If the ledger were lying on your side of the glass, you could write any number you liked, and the cashier would have no way to notice.`,
        code: `class Wallet {
  constructor(owner, balance) {
    this.owner = owner;
    this.balance = balance;
  }
  spend(amount) {
    if (amount > this.balance) throw new Error('Insufficient funds');
    this.balance -= amount;
  }
}

const wallet = new Wallet('Meera', 120);
wallet.spend(50);
wallet.balance = 99999; // nothing stops this
console.log(wallet.balance);
try {
  wallet.spend(5000);
  console.log('spent');
} catch (err) {
  console.log(err.message);
}
console.log(wallet.balance);`,
        output: `Prints 99999, then "spent" (the check passes because the balance was faked), then 94999.`,
        note: `Validation inside a method only protects you if the method is the sole way to change the data. Public fields break that guarantee.`,
        mistakes: [
          `Assuming a comment such as "do not touch" is enough. Six months later someone will touch it.`,
          `Validating only in the constructor. Later assignments to the same field skip the check entirely.`,
          `Making everything private "just in case". Hide the invariants, not every helper value; over-hiding makes testing and subclassing painful.`,
        ],
        subsections: [
          {
            heading: `1.1 Spotting a Leaking Invariant`,
            paragraphs: [
              `An invariant is a statement that must always be true about an object: copies on a shelf is never below zero, a seat is booked by at most one person. When a field is public, the invariant is only as strong as the weakest caller.`,
              `A good habit is to look at each field and ask "what values would be nonsense here?". If the answer is non-empty and the field is public, you have a leak.`,
            ],
            analogy: `A library shelf has a sign saying "3 copies". If any visitor can repaint the sign, the sign stops being a count and becomes a rumour.`,
            code: `class LibraryShelf {
  constructor() {
    this.copies = 3;
  }
  lend() {
    this.copies--; // no check at all
  }
}

const shelf = new LibraryShelf();
for (let i = 0; i < 5; i++) shelf.lend();
console.log(shelf.copies);`,
            output: `-2 (five loans from a shelf of three, because nothing guards the count)`,
            note: `This bites people when the bug is far from the cause: the negative number shows up in a report days later.`,
          },
          {
            heading: `1.2 Closures: The Pre-Class Way to Hide State`,
            paragraphs: [
              `Before class fields existed, the standard trick was a factory function. Variables declared inside the function are visible only to the functions created in it. Callers get an object whose methods close over the hidden variable.`,
              `It genuinely works, and it is still a fine choice when you do not need inheritance or instanceof. The cost is that every object gets its own copy of every method, which matters when you create thousands of them.`,
            ],
            analogy: `A ticket seller keeps the tally of sold seats in a notebook in the booth. Customers can ask how many seats remain, but the notebook never leaves the booth.`,
            code: `function createTicketCounter(limit) {
  let sold = 0;
  return {
    sell() {
      if (sold >= limit) throw new Error('Sold out');
      sold++;
      return sold;
    },
    get remaining() {
      return limit - sold;
    },
  };
}

const counter = createTicketCounter(2);
counter.sell();
counter.sell();
console.log(counter.remaining);
console.log(counter.sold);
try {
  counter.sell();
} catch (err) {
  console.log(err.message);
}`,
            output: `0, then undefined (there is no public sold property), then "Sold out".`,
            note: `Closure privacy cannot be shared with subclasses and costs one function object per method per instance.`,
          },
        ],
      },
      {
        heading: `2. Private Fields With the # Prefix`,
        paragraphs: [
          `A private field is declared in the class body with a name that starts with #. The hash is part of the name: #balance and balance are two completely unrelated things. You must declare the field at the top of the class before you use it anywhere, even if you assign it later in the constructor.`,
          `The access rule is lexical, meaning it is decided by where the code is written, not by who calls it. Only code that sits textually inside the class body can write this.#balance. A subclass, another module, a test file, and even DevTools running in a normal script context all fail.`,
          `Internally, the engine keeps private names in a separate slot on the object, not in the property table. They do not show up in Object.keys, for...in, JSON.stringify, Reflect.ownKeys or Object.getOwnPropertyNames. You also cannot add or delete them dynamically; the set of private fields is fixed when the object is constructed.`,
        ],
        analogy: `A private field is a drawer in the cashier's desk. The cashier opens it with a key that exists only inside the bank building. Customers do not get a polite refusal when they reach for it; the building simply has no door for them.`,
        code: `class Wallet {
  #balance = 0;

  constructor(owner, opening) {
    this.owner = owner;
    this.#balance = opening;
  }
  deposit(amount) {
    if (amount <= 0) throw new RangeError('Deposit must be positive');
    this.#balance += amount;
  }
  spend(amount) {
    if (amount > this.#balance) throw new Error('Insufficient funds');
    this.#balance -= amount;
  }
  get balance() {
    return this.#balance;
  }
}

const wallet = new Wallet('Meera', 120);
wallet.deposit(30);
wallet.spend(50);
console.log(wallet.balance);
console.log(Object.keys(wallet));`,
        output: `100, then [ 'owner' ] (the private field never appears as a key).`,
        note: `Class bodies always run in strict mode, so you cannot sneak a private name past the parser with eval-style tricks.`,
        mistakes: [
          `Forgetting to declare the field. Writing this.#count = 0 in the constructor without a #count; line at the top is a SyntaxError.`,
          `Writing this.balance when you meant this.#balance. That creates a second, public property and your private data silently stops being updated.`,
          `Expecting to declare a private field with this['#balance']. Square brackets cannot reach private names; # is syntax, not a string.`,
        ],
        subsections: [
          {
            heading: `2.1 Declaring and Initialising`,
            paragraphs: [
              `Fields with an initialiser (#status = 'created') are set up before the constructor body runs in a base class, and right after super() returns in a derived class. Fields without an initialiser start as undefined, and you fill them inside the constructor.`,
              `Declaring a field without a value is how you document the full shape of the object in one place. Readers can scan the top of the class and see everything the instance carries.`,
            ],
            analogy: `A parcel label has blank boxes for the tracking code and a pre-printed "created" status. You fill the blank when the parcel is booked.`,
            code: `class Parcel {
  #trackingCode;
  #status = 'created';

  constructor(code) {
    this.#trackingCode = code.toUpperCase();
  }
  describe() {
    return this.#trackingCode + ' is ' + this.#status;
  }
}

console.log(new Parcel('ab-1029').describe());`,
            output: `AB-1029 is created`,
            note: `Reading a private field before it exists on the object (for example from a method called inside a parent constructor) throws a TypeError instead of returning undefined.`,
          },
          {
            heading: `2.2 The SyntaxError From Outside`,
            paragraphs: [
              `Trying to read a private name from outside the class is not a runtime check on a property lookup; it is rejected when the code is parsed. That is a very different failure from reading a missing property, which just gives you undefined.`,
              `Because it is a parse-time error, you cannot catch it with try/catch around the access in the same file; the whole file refuses to load. To demonstrate it safely we compile the offending line separately with the Function constructor.`,
            ],
            analogy: `It is like asking for a room number that does not exist in the building directory. The receptionist does not walk to the room and find it locked; the directory has no such entry.`,
            code: `class Vault {
  #pin = 4821;
}

const vault = new Vault();
try {
  new Function('v', 'return v.#pin')(vault);
} catch (err) {
  console.log(err.name + ': ' + err.message);
}
console.log(vault.pin);`,
            output: `SyntaxError: Private field '#pin' must be declared in an enclosing class, then undefined for vault.pin.`,
            note: `A typo like this.#pn inside the class is the same SyntaxError, so typos in private names are caught early, which is a real advantage over underscore names.`,
          },
          {
            heading: `2.3 Private Names Are Not Properties`,
            paragraphs: [
              `Since private fields live outside the normal property table, none of the usual inspection tools see them. That includes serialisation: JSON.stringify skips them, and so do spread and Object.assign.`,
              `This is usually what you want, but it surprises people who log an object to debug and wonder where the data went. Expose a toJSON method or a debug getter if you need the values.`,
            ],
            analogy: `A locker room shows the number of lockers on the wall, but the contents are not on the public inventory list.`,
            code: `class Locker {
  #code = 77;
  hint = 'two sevens';
}

const locker = new Locker();
console.log(Object.keys(locker));
console.log(JSON.stringify(locker));
console.log(locker['#code']);
console.log(Reflect.ownKeys(locker));
console.log({ ...locker });`,
            output: `[ 'hint' ], then {"hint":"two sevens"}, then undefined, then [ 'hint' ], then { hint: 'two sevens' }.`,
            note: `Cloning with structuredClone or spread produces an object without the private data, and the clone is not a real instance of the class.`,
          },
        ],
      },
      {
        heading: `3. Private Methods and Accessors`,
        paragraphs: [
          `Methods can be private too: put the hash in front of the method name. They are great for helpers that only make sense in the middle of a larger operation, such as a tax calculator that depends on state a caller should never see half-built.`,
          `Private methods are not copied onto each instance. The engine installs one function and marks each instance as "branded" so the method can be called on it. That makes private methods cheaper than the closure approach from topic 1, and cheaper than arrow-function fields, which create a new function per object.`,
          `You can also write private getters and setters (get #total()). A common design is to keep the real value in a private field and expose a public accessor that validates or formats it, so callers get a property-like feel without being able to put the object into a bad state.`,
        ],
        analogy: `In a restaurant kitchen the chef calls "prep the sauce", but the steps of making the sauce are not on the menu. Guests order dishes; the kitchen decides which internal steps happen.`,
        code: `class Invoice {
  #items = [];

  add(name, price, qty = 1) {
    this.#items.push({ name, price, qty });
    return this;
  }
  #subtotal() {
    return this.#items.reduce((sum, i) => sum + i.price * i.qty, 0);
  }
  #tax(rate) {
    return Math.round(this.#subtotal() * rate * 100) / 100;
  }
  total() {
    return this.#subtotal() + this.#tax(0.18);
  }
}

const invoice = new Invoice().add('Notebook', 40, 3).add('Pen', 5, 4);
console.log(invoice.total());
console.log(typeof invoice.subtotal);`,
        output: `165.2, then undefined (the private helpers are invisible).`,
        note: `Private methods cannot be spied on with jest.spyOn or monkey-patched in tests. Test them through the public API.`,
        mistakes: [
          `Calling a private method on an object that is not an instance: TypeError: Receiver must be an instance of class Invoice. Typical when the method is borrowed onto a plain object.`,
          `Trying to call this.#helper() from a subclass. It is a SyntaxError there, since the name is not declared in the subclass body.`,
          `Making every tiny helper private and then needing to unit test the formula. Keep pure calculations in a separate exported function you can test directly.`,
        ],
        subsections: [
          {
            heading: `3.1 Public Accessors Over Private Storage`,
            paragraphs: [
              `A getter and setter pair gives callers a clean property syntax while keeping the actual value private. The setter is the right place for validation, unit conversion and change notification.`,
              `Store the value in one canonical form (Celsius here) and let accessors translate. That avoids two fields drifting out of sync.`,
            ],
            analogy: `A thermostat dial shows Fahrenheit for the household, while the controller inside works in Celsius. The dial translates for you and refuses nonsense input.`,
            code: `class Thermostat {
  #celsius = 20;

  get celsius() {
    return this.#celsius;
  }
  get fahrenheit() {
    return (this.#celsius * 9) / 5 + 32;
  }
  set fahrenheit(value) {
    if (typeof value !== 'number' || Number.isNaN(value)) {
      throw new TypeError('Need a number');
    }
    this.#celsius = ((value - 32) * 5) / 9;
  }
}

const dial = new Thermostat();
console.log(dial.fahrenheit);
dial.fahrenheit = 86;
console.log(dial.celsius);
try {
  dial.fahrenheit = 'hot';
} catch (err) {
  console.log(err.message);
}`,
            output: `68, then 30, then "Need a number".`,
            note: `A getter without a setter makes assignment silently do nothing in sloppy mode and throw a TypeError in strict mode (modules and class bodies).`,
          },
          {
            heading: `3.2 Private Names Are Scoped to Their Class`,
            paragraphs: [
              `Two classes can both declare #step and the two names never collide. A subclass method called #step does not override the parent's; it is a different private name that happens to look the same.`,
              `This is the opposite of normal methods, where the subclass version wins. It means private methods are safe to rename or refactor without worrying who else in the hierarchy used the same word.`,
            ],
            analogy: `Two apartments in one building can each have a drawer labelled "keys". Opening yours never touches the neighbour's.`,
            code: `class Base {
  #step() {
    return 'base step';
  }
  run() {
    return this.#step();
  }
}

class Child extends Base {
  #step() {
    return 'child step';
  }
  runChild() {
    return this.#step();
  }
}

const child = new Child();
console.log(child.run());
console.log(child.runChild());`,
            output: `base step, then child step.`,
            note: `If you want subclasses to customise a step, use a normal (or underscore-prefixed) method, not a private one.`,
          },
        ],
      },
      {
        heading: `4. Protected Members: The Convention and Its Alternatives`,
        paragraphs: [
          `Languages like Java and C# have a protected keyword: visible to the class and its subclasses, hidden from the outside world. JavaScript has no such syntax. Hash-private is stricter than protected, because even subclasses are locked out.`,
          `The old and still widespread answer is a naming convention: start the name with an underscore. It is a signal to other developers, nothing more. The engine treats _powerDraw like any other property, so lint rules and code review are what enforce it.`,
          `When you need real protection that subclasses can still use, you have three honest options: expose a documented method intended for subclasses, hand out a symbol-keyed method through a module that does not export the symbol, or pass the subclass a capability object in super(). Each has trade-offs, covered below.`,
        ],
        analogy: `A staff-only door with a sign saying "Employees only" is a convention. A badge reader on the same door is enforcement. The underscore is the sign; the hash is the badge reader.`,
        code: `class Appliance {
  _powerDraw = 0;

  constructor(name) {
    this.name = name;
  }
  _describePower() {
    return this.name + ' draws ' + this._powerDraw + 'W';
  }
  report() {
    return this._describePower();
  }
}

class Heater extends Appliance {
  constructor() {
    super('Heater');
    this._powerDraw = 1500;
  }
}

console.log(new Heater().report());`,
        output: `Heater draws 1500W`,
        note: `Anything with an underscore is still reachable and enumerable. It will appear in Object.keys and JSON.stringify unless you filter it out.`,
        mistakes: [
          `Treating the underscore as security. Anyone can write appliance._powerDraw = -5 and the engine will let them.`,
          `Using underscores for fields in a class that also uses # for others, with no rule about which means what. Pick one meaning per project and write it down.`,
          `Forgetting that underscore fields get serialised. A _password field will happily end up in your JSON response.`,
        ],
        subsections: [
          {
            heading: `4.1 Why Subclasses Cannot Reach Hash-Private Fields`,
            paragraphs: [
              `If the parent declares #pin, only code lexically inside the parent can name it. A subclass that writes this.#pin gets a SyntaxError, even though the object really does carry the field.`,
              `This is deliberate: it lets a parent change or remove a private field without breaking any child. The cost is that you have to design an explicit channel (a method) for whatever the child legitimately needs.`,
            ],
            analogy: `A parent who keeps a locked diary does not hand the key to the children just because they share a house. If the kids need to know the Wi-Fi password, the parent tells them directly.`,
            code: `class Account {
  #pin = 1234;
  checkPin(attempt) {
    return attempt === this.#pin;
  }
}

try {
  new Function(
    'Account',
    'return class extends Account { peek() { return this.#pin; } }'
  )(Account);
} catch (err) {
  console.log(err.name + ': ' + err.message);
}

class Savings extends Account {}
console.log(new Savings().checkPin(1234));`,
            output: `SyntaxError: Private field '#pin' must be declared in an enclosing class, then true (the inherited public method still works with the private data).`,
            note: `Inherited methods run with the child instance as this, so they can use the parent's private fields. Only the code written in the child cannot.`,
          },
          {
            heading: `4.2 Symbol-Keyed Methods as a Module-Level Protected Hook`,
            paragraphs: [
              `A symbol created in a module and not exported cannot be spelled by outsiders. A class can key a method with that symbol, and subclasses defined in the same module (or given the symbol deliberately) can call or override it.`,
              `This is softer than #, because Object.getOwnPropertySymbols can still discover the key, but it avoids collisions and keeps casual access out. It works with inheritance, which hash-private does not.`,
            ],
            analogy: `A back-room key that is never printed in the visitor brochure. Staff know where it hangs; a determined visitor could still search the building.`,
            code: `const audit = Symbol('audit');

class Ledger {
  entries = [];
  record(text) {
    this[audit](text);
    this.entries.push(text);
  }
  [audit](text) {
    console.log('ledger: ' + text);
  }
}

class TimedLedger extends Ledger {
  [audit](text) {
    console.log('ledger@10:00 ' + text);
  }
}

new TimedLedger().record('rent paid');
console.log(Object.keys(new Ledger()));
console.log(Object.getOwnPropertySymbols(Ledger.prototype).length);`,
            output: `ledger@10:00 rent paid, then [ 'entries' ], then 1.`,
            note: `Because the symbol is a module-level constant, tests in other files cannot reach it either. Export it only if you want to make it a supported extension point.`,
          },
        ],
      },
      {
        heading: `5. Static Private Members and the Brand Check`,
        paragraphs: [
          `Static members belong to the class itself rather than its instances, and they can be private as well: static #issued = 0 and static #build() work the same way, with the same lexical rule. This is the natural home for counters, registries and factory helpers that nobody else should call.`,
          `The part that trips people up is the receiver. Inside a static method, this is whatever the method was called on. If a subclass calls an inherited static method, this is the subclass, and this.#issued fails because the subclass does not carry the private static. Referring to the class by name (Ticket.#issued) avoids that.`,
          `Finally, ES2022 added a way to ask whether an object was created by your class: the expression #name in obj. It evaluates to true when obj has that private field (or method), and false otherwise. It is called a brand check, and unlike instanceof it cannot be fooled by Object.create or by changing a prototype.`,
        ],
        analogy: `A cinema numbers tickets from a roll that sits behind the counter. Staff tear off the next number; customers only ever see their own ticket. The brand check is the usher looking for the printed watermark that fakes lack.`,
        code: `class Ticket {
  static #issued = 0;
  #seat;

  constructor(seat) {
    this.#seat = seat;
    Ticket.#issued++;
  }
  static get issued() {
    return Ticket.#issued;
  }
  label() {
    return 'Seat ' + this.#seat;
  }
}

new Ticket('A1');
const second = new Ticket('B7');
console.log(Ticket.issued);
console.log(second.label());
console.log(Ticket.issued === 2);`,
        output: `2, then Seat B7, then true.`,
        note: `Static private state is shared by the one class object, so it is effectively a module-level variable that only the class can touch.`,
        mistakes: [
          `Using this.#count in a static method and then calling it through a subclass. That throws TypeError: Cannot read private member #count from an object whose class did not declare it.`,
          `Using #x in value on a primitive. The right-hand side must be an object, otherwise you get TypeError: Cannot use 'in' operator to search for '#x' in 5.`,
          `Assuming a Proxy around an instance can still read its private fields. It cannot, because the proxy is a different object.`,
        ],
        subsections: [
          {
            heading: `5.1 Static Private Helpers and the Subclass Trap`,
            paragraphs: [
              `A private static method is useful for a controlled factory: the constructor stays public but a static method does the validation, and a private static method holds the shared logic.`,
              `When you write static methods that touch private statics, name the class explicitly instead of using this. That way a subclass that inherits the method still works.`,
            ],
            analogy: `A cafeteria has one till for the whole canteen. Whichever stall you buy from, the payment goes to the same till rather than to a till belonging to that stall.`,
            code: `class Coupon {
  static #used = new Set();

  static redeem(code) {
    if (Coupon.#used.has(code)) return 'already used';
    Coupon.#used.add(code);
    return 'redeemed ' + code;
  }
  static redeemWrong(code) {
    return this.#used.has(code);
  }
}
class SeasonCoupon extends Coupon {}

console.log(SeasonCoupon.redeem('SPRING10'));
console.log(SeasonCoupon.redeem('SPRING10'));
try {
  SeasonCoupon.redeemWrong('SPRING10');
} catch (err) {
  console.log(err.name);
}`,
            output: `redeemed SPRING10, then already used, then TypeError.`,
            note: `Wrong way: this.#used inside a static method. Right way: Coupon.#used.`,
          },
          {
            heading: `5.2 Brand Checks With #name in object`,
            paragraphs: [
              `Before ES2022 the usual test was instanceof, which only asks whether a prototype appears in the chain. A plain object created with Object.create(Passport.prototype) passes instanceof but has no private fields, so calling private-field methods on it would throw.`,
              `The brand check asks the right question directly: does this object actually carry the private field that my methods need? Use it in static helpers that accept arbitrary input.`,
            ],
            analogy: `A club checks your membership card against its own list. Wearing the club jacket is not enough; the jacket is like the prototype, and the card is the private field.`,
            code: `class Passport {
  #number;
  constructor(number) {
    this.#number = number;
  }
  static isPassport(candidate) {
    return typeof candidate === 'object' && candidate !== null && #number in candidate;
  }
}

const real = new Passport('X1234');
const fake = Object.create(Passport.prototype);
console.log(real instanceof Passport, Passport.isPassport(real));
console.log(fake instanceof Passport, Passport.isPassport(fake));
console.log(Passport.isPassport({}), Passport.isPassport(null));`,
            output: `true true, then true false, then false false.`,
            note: `Guard against primitives and null first; #x in 5 throws a TypeError rather than returning false.`,
          },
          {
            heading: `5.3 Proxies and Cloning Lose the Brand`,
            paragraphs: [
              `A Proxy wraps a target but is a different object. Methods that touch private fields run with this set to the proxy, which has no private slots, and that throws.`,
              `The same applies to structuredClone, which copies data but not private state or the prototype. If you wrap class instances in Proxies (reactive frameworks do this), bind methods to the target or avoid private fields on those classes.`,
            ],
            analogy: `A receptionist answering the phone for a manager can pass messages along, but cannot open the manager's personal safe.`,
            code: `class Meter {
  #reading = 42;
  get reading() {
    return this.#reading;
  }
}

const meter = new Meter();
const proxied = new Proxy(meter, {});
console.log(meter.reading);
try {
  console.log(proxied.reading);
} catch (err) {
  console.log(err.name + ': ' + err.message);
}
console.log(structuredClone(meter) instanceof Meter);`,
            output: `42, then TypeError: Cannot read private member #reading from an object whose class did not declare it, then false.`,
            note: `A getter reached through a Proxy gets the proxy as this. A method wrapper that rebinds to the target is the usual fix.`,
          },
        ],
      },
    ],
    challenge: `Build a class VotingBooth with a private field #votes (an object mapping candidate names to counts), a public method cast(name) that rejects unknown candidates with an Error, and a public getter leader that returns the name with the most votes. The constructor takes an array of candidate names. Make sure nobody outside can change the counts directly.`,
    solution: `class VotingBooth {
  #votes = {};

  constructor(candidates) {
    for (const name of candidates) this.#votes[name] = 0;
  }
  cast(name) {
    if (!(name in this.#votes)) throw new Error('Unknown candidate: ' + name);
    this.#votes[name]++;
  }
  get leader() {
    return Object.entries(this.#votes).sort((a, b) => b[1] - a[1])[0][0];
  }
}

const booth = new VotingBooth(['Asha', 'Ravi']);
booth.cast('Ravi');
booth.cast('Ravi');
booth.cast('Asha');
console.log(booth.leader);
try {
  booth.cast('Nobody');
} catch (err) {
  console.log(err.message);
}
// Output: Ravi, then Unknown candidate: Nobody`,
    miniProject: {
      title: `Parking Lot With Hidden State`,
      description: [
        `A parking lot class keeps its occupancy in a private map, uses a private method to price a stay, a static private counter to number tickets, and a brand check to reject fake lot objects.`,
        `Read it top to bottom: the private fields come first, then the public API, then the static helper that uses the brand check.`,
      ],
      code: `class ParkingLot {
  static #ticketsIssued = 0;
  #capacity;
  #parked = new Map();

  constructor(capacity) {
    this.#capacity = capacity;
  }
  #fee(hours) {
    return Math.max(1, Math.ceil(hours)) * 30;
  }
  enter(plate) {
    if (this.#parked.size >= this.#capacity) throw new Error('Lot full');
    ParkingLot.#ticketsIssued++;
    this.#parked.set(plate, ParkingLot.#ticketsIssued);
    return 'ticket #' + ParkingLot.#ticketsIssued;
  }
  leave(plate, hours) {
    if (!this.#parked.delete(plate)) throw new Error('Unknown car ' + plate);
    return this.#fee(hours);
  }
  get free() {
    return this.#capacity - this.#parked.size;
  }
  static isLot(value) {
    return typeof value === 'object' && value !== null && #parked in value;
  }
}

const lot = new ParkingLot(2);
console.log(lot.enter('KA01AB1234'));
console.log(lot.enter('KA05CD9876'));
try {
  lot.enter('KA09EF0001');
} catch (err) {
  console.log(err.message);
}
console.log(lot.leave('KA01AB1234', 2.2));
console.log(lot.free);
console.log(ParkingLot.isLot(lot), ParkingLot.isLot({ free: 1 }));`,
      output: `ticket #1, ticket #2, Lot full, 90, 1, then true false.`,
    },
    commonMistakes: [
      `Declaring a private field only inside the constructor. The declaration must be in the class body, otherwise the parser rejects the file.`,
      `Using a private field in a class whose instances get wrapped by a Proxy or reactive library; the first method call fails with a TypeError about the receiver.`,
      `Passing an instance method that uses private fields as a bare callback (items.forEach(wallet.spend)), so this is undefined and the access throws.`,
      `Relying on underscore names for security. They only communicate intent and still serialise into JSON.`,
      `Expecting subclasses to read or override private members. Design a protected-style method for that.`,
      `Calling #x in value on something that may be a primitive, which throws instead of returning false.`,
      `Hiding everything, then being unable to test or debug. Keep the public surface large enough to observe behaviour.`,
    ],
    bestPractices: [
      `Default to private for state that has an invariant, and public only for what callers genuinely need to read or write.`,
      `Expose behaviour (deposit, lend, cast) rather than raw fields, and keep validation in those methods.`,
      `Put all private declarations at the top of the class so the whole shape of the object is visible at a glance.`,
      `Agree on one meaning for the underscore in your project and let ESLint (for example no-underscore-dangle or a naming rule) enforce it.`,
      `Use Class.#staticField instead of this.#staticField in static methods that may be inherited.`,
      `Use the brand check in static guards instead of instanceof when private fields are what your methods rely on.`,
      `Provide toJSON or an explicit snapshot method when you need to log or serialise private state.`,
    ],
    prerequisites: [
      `You should be comfortable writing a basic class with a constructor and methods, which is covered in the class basics lesson.`,
      `You need a working picture of how inheritance with extends and super() behaves, since protected design depends on it.`,
      `Knowing what a getter and setter are, and what this refers to inside a method, will help in several examples.`,
    ],
    summary: [
      `Public fields are ordinary properties, so no validation in a method can protect them from direct assignment.`,
      `A name starting with # is private to the class body; access from anywhere else is a SyntaxError at parse time, not a runtime undefined.`,
      `Private fields do not appear in Object.keys, JSON.stringify, spread or Reflect.ownKeys, and they are not copied by structuredClone.`,
      `Private methods are installed once with a per-instance brand, so they are cheaper than closure-based or arrow-field helpers.`,
      `Private names are scoped per class: a subclass #step does not override a parent #step, and a subclass cannot name the parent's private members at all.`,
      `Protected does not exist as syntax. Use underscore plus convention, a documented subclass hook, or a module-private symbol.`,
      `Inside static methods prefer ClassName.#field over this.#field, because this may be a subclass.`,
      `#field in object is the reliable brand check; it needs an object on the right side and ignores prototype tricks.`,
    ],
    reviewQuestions: [
      {
        question: `What is the difference between _balance and #balance?`,
        answer: `_balance is an ordinary public property whose name merely suggests it is internal; anyone can read, write, enumerate and serialise it. #balance is a true private field that only code inside the class body can access, is invisible to Object.keys and JSON.stringify, and gives a SyntaxError if named from outside.`,
      },
      {
        question: `Can a subclass access a private field declared in its parent?`,
        answer: `Not by name. Writing this.#pin in the subclass body is a SyntaxError because #pin is not declared in an enclosing class. Inherited methods defined in the parent can still use it, since they are lexically inside the parent.`,
        code: `class A { #x = 1; getX() { return this.#x; } }
class B extends A {}
console.log(new B().getX()); // 1`,
      },
      {
        question: `Why does a method using a private field fail when passed as a callback?`,
        answer: `Passing the method detaches it from its object, so this becomes undefined (in strict code). Reading this.#field on undefined throws a TypeError. Bind it, wrap it in an arrow function, or use an arrow-function field.`,
      },
      {
        question: `How would you test whether an unknown value was built by your class?`,
        answer: `Use a brand check: #field in value, guarded by a typeof object and null check. Unlike instanceof it cannot be satisfied by an object that merely shares the prototype.`,
      },
    ],
    faq: [
      {
        question: `Are JavaScript private fields really private?`,
        answer: `Yes from other JavaScript code. The engine enforces it, and there is no reflection API to read them. Debuggers and engine internals can still show them, so never treat private fields as a place to store secrets in front-end code.`,
      },
      {
        question: `Does JavaScript have a protected keyword?`,
        answer: `No. The closest options are an underscore naming convention, a documented method for subclasses, or a module-private symbol. Hash-private is stricter than protected because it excludes subclasses.`,
      },
      {
        question: `Can I use private fields in older browsers?`,
        answer: `Private fields have been supported in all current browsers and Node 14.6 and later. For older targets a transpiler such as Babel or TypeScript rewrites them to WeakMaps, at some performance cost.`,
      },
      {
        question: `Why does JSON.stringify skip my private field?`,
        answer: `It only visits own enumerable string-keyed properties. Private fields are not properties, so add a toJSON method that returns the data you want to include.`,
        code: `class Box {
  #size = 3;
  toJSON() { return { size: this.#size }; }
}
console.log(JSON.stringify(new Box())); // {"size":3}`,
      },
    ],
    furtherReading: [
      { label: `MDN: Private elements in classes`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements` },
      { label: `MDN: Classes`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes` },
      { label: `MDN: The in operator (brand checks)`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/in` },
      { label: `ECMAScript specification`, url: `https://tc39.es/ecma262/` },
    ],
    related: [
      { label: `Class basic syntax`, path: `/javascript/v1/classes/basic-syntax` },
      { label: `Class inheritance`, path: `/javascript/v1/classes/class-inheritance` },
      { label: `Static properties and methods`, path: `/javascript/v1/classes/static-properties` },
      { label: `Extending built-in classes`, path: `/javascript/v1/classes/extending-built` },
    ],
    metaTitle: `JavaScript Private Fields and Methods (#) | Learnbyte`,
    metaDescription: `Learn JavaScript private properties and methods: # fields, private accessors, static private members, the underscore protected convention and brand checks.`,
    keywords: [`javascript private fields`, `javascript private methods`, `javascript protected`, `class encapsulation`, `# private`, `brand check`],
    level: `intermediate`,
    readTime: 22,
  },
  'extending-built': {
    title: `Extending Built-in Classes in JavaScript: Array, Map, Error and More`,
    subtitle: `Subclass the standard library safely, and understand the species and constructor traps that catch people out.`,
    introduction: [
      `Sooner or later you want an array that knows how to average its own marks, a map that creates missing entries on demand, or an error that carries a status code. Extending built-in classes in JavaScript lets you start from the real thing and add only what is missing, so the result still works with every function that expects an Array, a Map or an Error.`,
      `Since ES2015 this works properly. A class can extend Array, and the object you get has a live length, real indices and the correct internal type. Before classes, subclassing arrays was impossible without losing the special behaviour, which is why old tutorials warn you away from it.`,
      `The catch is that built-ins were designed with their own rules: methods such as map and filter create new objects behind your back, constructors get called with arguments you did not choose, and some classes call your overridden methods from inside their own constructors. This lesson covers each of those, one built-in at a time, and finishes with the cases where subclassing is the wrong tool.`,
    ],
    sections: [
      {
        heading: `1. Extending Array`,
        paragraphs: [
          `Writing class Gradebook extends Array gives you an exotic array object. The word "exotic" is the specification's term for objects whose length property updates itself when you add indices, and that is the behaviour you want to keep. A subclass instance has Gradebook.prototype in its chain, which in turn has Array.prototype, so every array method is inherited.`,
          `Your own methods go on the subclass prototype and can use this exactly as an array: this.length, this.reduce, spreading this, and so on. That is the whole appeal. You do not wrap an array and forward calls; the object is the array.`,
          `The constructor of Array has odd behaviour of its own: a single number argument means "make an empty array of this length", while several arguments mean "these are the items". If you inherit the default constructor you inherit the oddity, so prefer Gradebook.from and Gradebook.of to build instances.`,
        ],
        analogy: `A teacher's register is just a list of names with extra stamps in the margin. If you photocopy a normal register and add a column for averages, the copy is still a register that the office clerk can file as usual.`,
        code: `class Gradebook extends Array {
  average() {
    return this.length ? this.reduce((sum, m) => sum + m, 0) / this.length : 0;
  }
  best() {
    return Math.max(...this);
  }
}

const marks = Gradebook.from([72, 88, 95, 64]);
console.log(marks.average());
console.log(marks.best());
console.log(marks.length, marks instanceof Array, Array.isArray(marks));
marks.push(100);
console.log(marks.length);`,
        output: `79.75, then 95, then 4 true true, then 5.`,
        note: `Array.isArray returns true for subclass instances because it checks the internal slot, not the prototype chain.`,
        mistakes: [
          `Calling new Gradebook(5) and expecting one item. You get an empty array of length 5; use Gradebook.of(5).`,
          `Overriding the constructor with a different signature, which breaks map, filter and slice (see topic 2).`,
          `Assuming a subclass is a drop-in for plain arrays in all code. Libraries that check constructor === Array will treat it as something else.`,
        ],
        subsections: [
          {
            heading: `1.1 Creating Instances: new, from and of`,
            paragraphs: [
              `The three ways to build an instance behave differently when you pass a single number. new Queue(3) is the sparse array form, Queue.of(3) always treats arguments as items, and Queue.from(iterable) converts anything iterable or array-like.`,
              `Static methods like from and of are inherited and use this as the constructor, so they return instances of your subclass without any extra code.`,
            ],
            analogy: `Ordering "3" at a restaurant could mean three plates or table number three. Array's constructor guesses one way; of() says "three items" every time.`,
            code: `class Queue extends Array {}

const sparse = new Queue(3);
console.log(sparse.length, sparse[0]);

const single = Queue.of(3);
console.log(single.length, single[0]);

const text = new Queue('3');
console.log(text.length, text[0]);

console.log(Queue.from('abc'));`,
            output: `3 undefined, then 1 3, then 1 3 (the item is the string "3"), then Queue(3) [ 'a', 'b', 'c' ].`,
            note: `Wrong way: new Queue(orderCount) when orderCount is a variable. If it happens to be a number you get a hole-filled array.`,
          },
          {
            heading: `1.2 Length, Holes and Serialisation`,
            paragraphs: [
              `A subclass keeps the special length behaviour: assigning an index past the end grows it, and setting length shorter truncates. Because the engine tracks the type internally, JSON.stringify prints it as a plain JSON array, and Object.prototype.toString reports [object Array].`,
              `Holes show up as null in JSON, which can quietly corrupt data you meant to save. Fill the gap deliberately or use push.`,
            ],
            analogy: `A playlist with an empty slot between songs still plays, but there is a silent gap. Export it to a file and the gap becomes an explicit blank entry.`,
            code: `class Playlist extends Array {}

const list = new Playlist();
list.push('Intro', 'Verse');
list[4] = 'Outro';
console.log(list.length);
console.log(JSON.stringify(list));
list.length = 1;
console.log(list);
console.log(Object.prototype.toString.call(list));`,
            output: `5, then ["Intro","Verse",null,null,"Outro"], then Playlist(1) [ 'Intro' ], then [object Array].`,
            note: `Node and browsers print the subclass name in front of the brackets, which is a quick way to see whether map returned your class.`,
          },
        ],
      },
      {
        heading: `2. Methods That Return New Arrays and Symbol.species`,
        paragraphs: [
          `Array methods such as map, filter, slice, splice, concat and flat do not mutate in place; they build a fresh array. The question is which constructor they use. The specification says: look at this.constructor, read its Symbol.species property, and construct with that. For a subclass that has not customised anything, species is the subclass itself, so filter on a Gradebook returns a Gradebook.`,
          `That is lovely when it works, because chained calls keep your custom methods. It is dangerous when the new array does not hold the same kind of data. A map that turns prices into labels still returns a Cart, and cart.total() on strings concatenates them instead of summing.`,
          `The engine creates the result by calling new Species(length) before filling it. Anything your constructor does with its first argument therefore runs with a number, not with the arguments you normally pass. That is the root of most subclass bugs.`,
        ],
        analogy: `A shop that sells branded shopping bags also packs your purchases into the same branded bag when you ask for a "smaller bag with just the cheap items". Handy if you wanted the brand, annoying if you wanted a plain paper bag.`,
        code: `class Cart extends Array {
  total() {
    return this.reduce((sum, item) => sum + item.price, 0);
  }
}

const cart = Cart.from([
  { name: 'Tea', price: 120 },
  { name: 'Mug', price: 300 },
  { name: 'Jam', price: 90 },
]);

const cheap = cart.filter((item) => item.price < 200);
console.log(cheap instanceof Cart, cheap.total());

const names = cart.map((item) => item.name);
console.log(names instanceof Cart, names.constructor.name);`,
        output: `true 210, then true Cart (the mapped list of names is also a Cart, even though it holds strings).`,
        note: `Species applies to Array, TypedArray, ArrayBuffer, Promise, RegExp, and Symbol.species exists on Map and Set only as a placeholder: their methods do not use it.`,
        mistakes: [
          `Calling total() on the result of map. The new Cart holds strings and the sum becomes a concatenated string.`,
          `Forgetting that slice, splice, concat and flat also go through species.`,
          `Assuming Map and Set methods return subclass instances automatically. They do not create new collections the way array methods do.`,
        ],
        subsections: [
          {
            heading: `2.1 Opting Out With a Species Getter`,
            paragraphs: [
              `If you want your subclass to have extra methods but you want map and filter to return ordinary arrays, define a static getter keyed by Symbol.species that returns Array. The method still uses the getter to pick its constructor, so the result is a plain array.`,
              `This is the safest default when your class is a convenience wrapper rather than a type you want to preserve through chains.`,
            ],
            analogy: `A club hands out its own branded folder to members, but when members photocopy pages for outsiders, the copies go into plain folders.`,
            code: `class Cart extends Array {
  static get [Symbol.species]() {
    return Array;
  }
  total() {
    return this.reduce((sum, item) => sum + item.price, 0);
  }
}

const cart = Cart.from([
  { name: 'Tea', price: 120 },
  { name: 'Mug', price: 300 },
]);
const cheap = cart.filter((item) => item.price < 200);
console.log(cheap instanceof Cart);
console.log(cheap instanceof Array);
console.log(typeof cheap.total);
console.log(cart.total());`,
            output: `false, then true, then undefined, then 420.`,
            note: `Cart.from still builds a Cart, because from uses this, not species.`,
          },
          {
            heading: `2.2 Constructors That Break Under map`,
            paragraphs: [
              `Suppose your subclass takes a team name first and the members after. When map runs, the engine calls new Roster(2) to get a result of the right length. Your constructor now reads 2 as the team name and passes no members to super.`,
              `Nothing throws. The mapped array simply carries teamName === 2, which is the sort of silent wrongness that survives code review. Fix it by returning to a plain array through species, by making the constructor tolerate a lone number, or by not subclassing Array at all.`,
            ],
            analogy: `A school form expects a class name followed by student names. A clerk who uses it to ask "make me a blank form for 2 students" ends up with a form whose class name is "2".`,
            code: `class Roster extends Array {
  constructor(teamName, ...members) {
    super(...members);
    this.teamName = teamName;
  }
}

const team = new Roster('Blue', 'Asha', 'Ravi');
const shouting = team.map((name) => name.toUpperCase());
console.log(shouting.teamName, shouting.length, [...shouting]);

// Right way: let species fall back to Array.
class SafeRoster extends Roster {
  static get [Symbol.species]() {
    return Array;
  }
}
const safe = new SafeRoster('Red', 'Neha').map((n) => n + '!');
console.log(safe.teamName, safe);`,
            output: `2 2 [ 'ASHA', 'RAVI' ], then undefined [ 'Neha!' ].`,
            note: `Rule of thumb: a subclass constructor must accept the same arguments as Array, or species must return something else.`,
          },
        ],
      },
      {
        heading: `3. Extending Map and Set`,
        paragraphs: [
          `Map and Set are easier than Array in one way and harder in another. Their methods do not build new collections, so species is not an issue. The difficulty is the constructor: when you pass an iterable, the built-in constructor loops over it and calls this.set (or this.add) for each entry.`,
          `If you have overridden set, your version runs during construction, before the constructor of your subclass has finished and before field initialisers run. Anything your override touches that is created in the subclass constructor or by a field will be undefined at that moment.`,
          `Overrides should also keep the contract: set must return this so chaining works, and get, has and delete keep their return types. Extending is excellent for "map with a default" and "set with a normalised key", and poor for anything that tries to change what a key means.`,
        ],
        analogy: `A filing cabinet with a clerk who creates an empty folder whenever you ask for one that does not exist. The cabinet is the same; one habit has changed.`,
        code: `class DefaultMap extends Map {
  constructor(factory, entries) {
    super(entries);
    this.factory = factory;
  }
  get(key) {
    if (!this.has(key)) this.set(key, this.factory());
    return super.get(key);
  }
}

const byAuthor = new DefaultMap(() => []);
byAuthor.get('Tagore').push('Gitanjali');
byAuthor.get('Tagore').push('Kabuliwala');
byAuthor.get('Premchand').push('Godan');
console.log(byAuthor.get('Tagore'));
console.log(byAuthor.size, [...byAuthor.keys()]);`,
        output: `[ 'Gitanjali', 'Kabuliwala' ], then 2 [ 'Tagore', 'Premchand' ].`,
        note: `Do not override has to also create entries. Many built-in algorithms call has internally and you will create entries by accident.`,
        mistakes: [
          `Overriding set and using a property that a field initialiser sets: TypeError: Cannot read properties of undefined (reading 'push') when you pass entries to the constructor.`,
          `Forgetting to return this from an overridden set or add, which breaks chaining like map.set(a, 1).set(b, 2).`,
          `Expecting JSON.stringify(map) to work. A Map serialises to {} no matter what subclass you make.`,
        ],
        subsections: [
          {
            heading: `3.1 The Constructor Calls Your Override Too Early`,
            paragraphs: [
              `A class field such as log = [] is initialised right after super() returns. The Map constructor calls set for each initial entry before that moment, so an overridden set that pushes to this.log sees undefined.`,
              `The cure is to call super() with no entries, set up your state, and then add the entries yourself with a loop. It is two extra lines, and the bug it prevents is surprisingly hard to spot.`,
            ],
            analogy: `A receptionist who has to write each visitor in a logbook cannot start work before someone has handed her the logbook. If the first visitors arrive while she is still unpacking, the logbook is missing.`,
            code: `class AuditMap extends Map {
  log = [];
  set(key, value) {
    this.log.push(key);
    return super.set(key, value);
  }
}

try {
  new AuditMap([['a', 1]]);
} catch (err) {
  console.log(err.message);
}

// Right way
class SafeAuditMap extends Map {
  constructor(entries = []) {
    super();
    this.log = [];
    for (const [key, value] of entries) this.set(key, value);
  }
  set(key, value) {
    this.log?.push(key);
    return super.set(key, value);
  }
}
console.log(new SafeAuditMap([['a', 1], ['b', 2]]).log);`,
            output: `Cannot read properties of undefined (reading 'push'), then [ 'a', 'b' ].`,
            note: `The same trap exists for Set and add.`,
          },
          {
            heading: `3.2 A Set That Builds Its Own Kind`,
            paragraphs: [
              `Set does not create new sets for you, so if you add a method that combines two sets you have to construct the result yourself. Use new this.constructor(...) so a subclass of your subclass still returns its own type.`,
              `Remember that the constructor of the result must accept an iterable. If your subclass constructor takes something else, the helper will break.`,
            ],
            analogy: `A tag list for a blog post merges with another post's tags into a new list that also removes duplicates, and the merged list is still a tag list.`,
            code: `class TagSet extends Set {
  merge(other) {
    return new this.constructor([...this, ...other]);
  }
  get sorted() {
    return [...this].sort();
  }
}

const a = new TagSet(['js', 'classes']);
const b = new TagSet(['classes', 'private']);
const both = a.merge(b);
console.log(both instanceof TagSet, both.size);
console.log(both.sorted);`,
            output: `true 3, then [ 'classes', 'js', 'private' ].`,
            note: `Recent engines have a built-in Set.prototype.union. Calling your method merge avoids a clash with it.`,
          },
        ],
      },
      {
        heading: `4. Extending Error for Real-World Failures`,
        paragraphs: [
          `Custom errors are the most common reason to extend a built-in. A generic Error with a message string forces callers to parse text to decide what went wrong. A subclass such as ValidationError lets them write catch (err) { if (err instanceof ValidationError) ... } and read err.field directly.`,
          `Three details matter. First, call super(message) so the message and stack are set properly. Second, set this.name, otherwise the name stays "Error" and logs say so. Third, the second argument to the Error constructor accepts { cause }, which keeps the original failure attached when you wrap it.`,
          `Error instances are ordinary objects with two non-enumerable own properties (message and stack) plus whatever you assign. That explains why JSON.stringify drops them. Properties you add yourself, like field, are enumerable and show up in JSON by default.`,
        ],
        analogy: `A hospital does not hand every patient a card that says "problem". It labels them: allergy, fracture, fever. The label tells the next nurse what to do without reading the whole chart.`,
        code: `class ValidationError extends Error {
  constructor(field, message, options) {
    super(message, options);
    this.name = 'ValidationError';
    this.field = field;
  }
}

try {
  throw new ValidationError('email', 'Email is missing');
} catch (err) {
  console.log(err instanceof ValidationError, err instanceof Error);
  console.log(err.name + ': ' + err.message);
  console.log(err.field);
  console.log(String(err));
}`,
        output: `true true, then ValidationError: Email is missing, then email, then ValidationError: Email is missing.`,
        note: `Set this.name in the constructor. Setting it on the prototype also works, but an assignment in the constructor is easier to read.`,
        mistakes: [
          `Forgetting super(message). Without it the constructor throws ReferenceError: Must call super constructor in derived class before accessing 'this' or returning from derived constructor.`,
          `Throwing plain strings or objects. They carry no stack trace, and instanceof Error is false.`,
          `Comparing err.name in catch blocks instead of using instanceof. Names can be changed or duplicated across realms.`,
        ],
        subsections: [
          {
            heading: `4.1 A Small Error Hierarchy With Codes and Causes`,
            paragraphs: [
              `A base class AppError that carries a machine-readable code, and subclasses for specific situations, keeps every error in your project consistent. Using new.target.name sets the name to the actual subclass without repeating it in each constructor.`,
              `Pass cause when you catch a low-level error and rethrow a higher-level one. Logging tools can then print the whole chain.`,
            ],
            analogy: `A support desk uses ticket categories (billing, delivery, login), each with a code. Any agent can route a ticket by its category and still read the original customer complaint attached to it.`,
            code: `class AppError extends Error {
  constructor(message, { code = 'E_APP', cause } = {}) {
    super(message, { cause });
    this.name = new.target.name;
    this.code = code;
  }
}
class NotFoundError extends AppError {
  constructor(what, cause) {
    super(what + ' not found', { code: 'E_NOT_FOUND', cause });
  }
}

try {
  try {
    JSON.parse('{ bad json');
  } catch (inner) {
    throw new NotFoundError('Profile', inner);
  }
} catch (err) {
  console.log(err.name, err.code, err instanceof AppError);
  console.log(err.cause.name);
}`,
            output: `NotFoundError E_NOT_FOUND true, then SyntaxError.`,
            note: `Minifiers can rename classes, so new.target.name may become a short letter in production bundles. If names matter for logs, set them as string literals.`,
          },
          {
            heading: `4.2 Making Errors Serialisable`,
            paragraphs: [
              `When you send an error across the network or write it to a JSON log, the default output is nearly empty. message and stack are not enumerable, and name lives on the prototype unless you assign it.`,
              `Add a toJSON method that returns exactly the fields you want to expose. This also keeps stack traces out of API responses, which is a security benefit.`,
            ],
            analogy: `When you hand a delivery driver an order slip, you copy the address and phone number onto it. You do not hand over the whole customer file.`,
            code: `class PaymentError extends Error {
  constructor(message, code) {
    super(message);
    this.name = 'PaymentError';
    this.code = code;
  }
  toJSON() {
    return { name: this.name, message: this.message, code: this.code };
  }
}

console.log(JSON.stringify(new Error('plain')));
console.log(JSON.stringify(new PaymentError('Card declined', 'E_DECLINED')));`,
            output: `{}, then {"name":"PaymentError","message":"Card declined","code":"E_DECLINED"}.`,
            note: `Never serialise err.stack into a response for end users; it reveals file paths and library versions.`,
          },
        ],
      },
      {
        heading: `5. Pitfalls, Other Built-ins and When Not to Extend`,
        paragraphs: [
          `Not every built-in is equally friendly. Promise and RegExp use species and expect a particular constructor signature. String, Number and Boolean subclasses create wrapper objects, not primitives. Date and Function subclasses exist but are rarely what you want.`,
          `The underlying rule is that built-ins have internal slots (a hidden array of characters, a promise state, a time value) that are set up by the real constructor. ES2015 classes call that constructor through super, so the slots exist. Code transpiled to ES5 cannot do that, which is why older Babel builds break subclasses of Array and Error. Modern targets do not have the problem.`,
          `Subclassing is inheritance, and inheritance exposes every method of the parent. An Array subclass exposes splice, sort, length assignment and direct index writes, whether or not you want callers to use them. When you need to enforce rules, a wrapper class that holds the array privately is a better fit, as the third subtopic shows.`,
        ],
        analogy: `Buying a ready-made toolbox and adding a screwdriver is quick. But you also inherit the hammer, the saw and the pliers. If your customers should only ever tighten screws, handing them a single screwdriver is safer.`,
        code: `class Slug extends String {
  dashed() {
    return this.trim().toLowerCase().split(' ').join('-');
  }
}

const slug = new Slug('Learn Private Fields');
console.log(slug.dashed());
console.log(slug.length, typeof slug);
console.log(slug === 'Learn Private Fields', slug == 'Learn Private Fields');
console.log(slug.valueOf() === 'Learn Private Fields');`,
        output: `learn-private-fields, then 20 object, then false true, then true.`,
        note: `Wrapper objects compare unequal to primitives with ===. This is the reason most style guides say never to subclass String, Number or Boolean.`,
        mistakes: [
          `Subclassing String or Number and then using === against a primitive.`,
          `Assuming a subclass constructor can ignore its arguments. Many built-ins call it internally with arguments of their own.`,
          `Reaching for an Array subclass to enforce rules, then bypassing them with arr[0] = badValue.`,
        ],
        subsections: [
          {
            heading: `5.1 Subclassing Promise`,
            paragraphs: [
              `Promise.prototype.then creates its result with new this.constructor[Symbol.species](executor). So your subclass constructor must accept an executor function as its first parameter and pass it to super.`,
              `Extra constructor parameters have to come after the executor, and they will be undefined on the promises that then creates. Treat them as optional.`,
            ],
            analogy: `A delivery slip needs a recipient first. A subclass that wants the delivery person's name first will find the recipient field filled with a name, and the parcel goes nowhere.`,
            code: `class TrackedPromise extends Promise {
  constructor(label, executor) {
    super(executor);
    this.label = label;
  }
}

try {
  new TrackedPromise('a', (resolve) => resolve(1)).then((x) => x);
} catch (err) {
  console.log(err.name + ': ' + err.message);
}

// Right way: executor first
class Tracked extends Promise {
  constructor(executor, label = 'derived') {
    super(executor);
    this.label = label;
  }
}
const first = new Tracked((resolve) => resolve(5), 'first');
const second = first.then((n) => n * 2);
console.log(second instanceof Tracked, first.label, second.label);
second.then((v) => console.log(v));`,
            output: `TypeError: Promise resolver undefined is not a function, then true first derived, then 10.`,
            note: `The cleanest fix for most projects is a Symbol.species getter that returns plain Promise.`,
          },
          {
            heading: `5.2 Wrapper Objects: String, Number, Boolean`,
            paragraphs: [
              `A subclass of String creates a String object, not a primitive. It has a length and string methods, and it coerces to a string in most contexts, but typeof says "object", and strict equality against a literal fails.`,
              `If you want a string with extra behaviour, write helper functions or a small class that stores the string in a field and exposes toString.`,
            ],
            analogy: `A gift-wrapped pen is still a pen, but the box is not the pen. Compare the two on a shelf and a barcode scanner reads different things.`,
            code: `class Price extends Number {
  withTax(rate) {
    return Math.round(this * (1 + rate) * 100) / 100;
  }
}

const price = new Price(250);
console.log(price.withTax(0.12));
console.log(typeof price, price + 5);
console.log(price === 250, price == 250);

// Right way: keep the primitive in a field.
class Money {
  constructor(amount) {
    this.amount = amount;
  }
  valueOf() {
    return this.amount;
  }
}
console.log(new Money(250) + 5);`,
            output: `280, then object 255, then false true, then 255.`,
            note: `Number subclasses also lose their identity when put in a Set or used as Map keys, since two wrapper objects with the same value are different keys.`,
          },
          {
            heading: `5.3 Composition When You Need Rules`,
            paragraphs: [
              `If your type has an invariant (marks must be between 0 and 100), a subclass of Array cannot defend it: callers can write list[0] = 500, call splice, or set length. A wrapper that stores the array privately and exposes only add and read methods can.`,
              `You can still make the wrapper iterable with Symbol.iterator so it works in for...of and spread, which covers most of the reasons people extended Array in the first place.`,
            ],
            analogy: `A cash box with a slot accepts only coins. A shoebox with a lid taken off accepts anything, including a dinner plate.`,
            code: `class MarkList extends Array {}
const loose = MarkList.of(80, 90);
loose[0] = 500;
console.log(loose);

class MarkSheet {
  #marks = [];
  add(mark) {
    if (!Number.isInteger(mark) || mark < 0 || mark > 100) {
      throw new RangeError('Mark out of range: ' + mark);
    }
    this.#marks.push(mark);
    return this;
  }
  get average() {
    return this.#marks.reduce((s, m) => s + m, 0) / this.#marks.length;
  }
  [Symbol.iterator]() {
    return this.#marks[Symbol.iterator]();
  }
}

const sheet = new MarkSheet().add(80).add(90);
try {
  sheet.add(500);
} catch (err) {
  console.log(err.message);
}
console.log(sheet.average, [...sheet]);`,
            output: `MarkList(2) [ 500, 90 ], then Mark out of range: 500, then 85 [ 80, 90 ].`,
            note: `Rule of thumb: extend when your thing really is-a array and every inherited method makes sense; compose when you need to restrict the interface.`,
          },
        ],
      },
    ],
    challenge: `Create UniqueList, a subclass of Array whose push method silently ignores values that are already present and still returns the new length. Check that filter on a UniqueList still returns a UniqueList. Then add a custom error class DuplicateError and a method strictPush that throws it instead of ignoring the value.`,
    solution: `class DuplicateError extends Error {
  constructor(value) {
    super('Duplicate value: ' + value);
    this.name = 'DuplicateError';
    this.value = value;
  }
}

class UniqueList extends Array {
  push(...items) {
    for (const item of items) {
      if (!this.includes(item)) super.push(item);
    }
    return this.length;
  }
  strictPush(item) {
    if (this.includes(item)) throw new DuplicateError(item);
    return super.push(item);
  }
}

const ids = new UniqueList();
ids.push(1, 2, 2, 3);
ids.push(3, 4);
console.log(ids.length, [...ids]);
console.log(ids.filter((n) => n > 2) instanceof UniqueList);
try {
  ids.strictPush(4);
} catch (err) {
  console.log(err.name, err.value);
}
// Output: 4 [ 1, 2, 3, 4 ], true, DuplicateError 4`,
    miniProject: {
      title: `Library Catalogue With Custom Collections and Errors`,
      description: [
        `The catalogue uses an Array subclass for books, a Map subclass for stock levels, and a custom error class that carries the ISBN that caused the problem.`,
        `Notice that filter keeps the BookList type, so totalCopies works on the filtered result.`,
      ],
      code: `class CatalogError extends Error {
  constructor(message, isbn) {
    super(message);
    this.name = new.target.name;
    this.isbn = isbn;
  }
}

class BookList extends Array {
  byAuthor(author) {
    return this.filter((book) => book.author === author);
  }
  get totalCopies() {
    return this.reduce((sum, book) => sum + book.copies, 0);
  }
}

class CopyCounter extends Map {
  add(isbn, count = 1) {
    return this.set(isbn, (this.get(isbn) ?? 0) + count);
  }
  take(isbn) {
    const left = this.get(isbn) ?? 0;
    if (left < 1) throw new CatalogError('No copies left', isbn);
    this.set(isbn, left - 1);
    return left - 1;
  }
}

const books = BookList.from([
  { isbn: '111', title: 'Malgudi Days', author: 'Narayan', copies: 2 },
  { isbn: '222', title: 'Swami', author: 'Narayan', copies: 1 },
  { isbn: '333', title: 'Godan', author: 'Premchand', copies: 4 },
]);

const narayan = books.byAuthor('Narayan');
console.log(narayan instanceof BookList, narayan.totalCopies);

const stock = new CopyCounter();
for (const book of books) stock.add(book.isbn, book.copies);
console.log(stock.take('222'));
try {
  stock.take('222');
} catch (err) {
  console.log(err.name, err.isbn, err instanceof CatalogError);
}
console.log([...stock]);`,
      output: `true 3, then 0, then CatalogError 222 true, then [ [ '111', 2 ], [ '222', 0 ], [ '333', 4 ] ].`,
    },
    commonMistakes: [
      `Changing the constructor signature of an Array or Promise subclass without handling the calls that built-in methods make internally.`,
      `Calling new MyArray(n) with a numeric variable and getting a sparse array instead of one item.`,
      `Overriding set or add on a Map or Set and touching fields that are not initialised yet when the constructor receives initial entries.`,
      `Forgetting super(message) or this.name in a custom error, so logs show a plain "Error" with no useful type.`,
      `Throwing strings or plain objects, which lose the stack trace and fail instanceof Error checks.`,
      `Subclassing String, Number or Boolean and comparing the wrapper with === to a primitive.`,
      `Using a subclass of Array to enforce rules and then being surprised when index assignment or splice bypasses them.`,
      `Serialising errors or maps with JSON.stringify and getting {} back.`,
    ],
    bestPractices: [
      `Build subclass instances with from and of so the single-number constructor quirk never matters.`,
      `Decide deliberately what map, filter and slice should return, and add a Symbol.species getter if the answer is "plain Array".`,
      `Keep the subclass constructor compatible with the parent constructor, or avoid subclassing.`,
      `For Map and Set, call super() with no arguments, set up your state, then add initial entries in a loop.`,
      `Give every custom error a name, a stable machine-readable code, and a toJSON if it crosses a process boundary.`,
      `Use instanceof (or a code property) to branch on error types, not message text.`,
      `Prefer composition when you need to restrict the interface or enforce rules on the data.`,
      `Test the chain: write one assertion that checks what filter, map and slice return on your subclass.`,
    ],
    prerequisites: [
      `You should know how class, extends and super() work, which the class inheritance lesson covers in detail.`,
      `You should be comfortable with array methods like map, filter and reduce, and with the idea that Map and Set are collections with their own methods.`,
      `A basic grasp of try/catch and throwing errors will help in the Error topic.`,
    ],
    summary: [
      `class X extends Array produces a true array: live length, Array.isArray is true, and every method is inherited.`,
      `Create instances with X.from and X.of. new X(3) means a sparse array of length 3.`,
      `map, filter, slice, splice, concat and flat build results through this.constructor[Symbol.species]; override it to return plain Array.`,
      `A subclass constructor that does not accept Array-style arguments breaks species-created results, often silently.`,
      `Map and Set constructors call your overridden set and add before your own fields exist, so initialise state first and add entries afterwards.`,
      `Custom errors need super(message), a name, and optionally a code, a cause and toJSON.`,
      `Promise subclasses must take the executor as the first constructor argument; String and Number subclasses create wrapper objects that fail === checks.`,
      `Inheritance exposes the whole parent API; use composition when you need to guard invariants.`,
    ],
    reviewQuestions: [
      {
        question: `What does Symbol.species control?`,
        answer: `It names the constructor that built-in methods use when they have to create a new object of the same kind, for example the array returned by map, filter or slice. Overriding the static getter on your subclass lets you choose which class those results are instances of.`,
        code: `class Stack extends Array {
  static get [Symbol.species]() { return Array; }
}
console.log(Stack.of(1, 2, 3).map((n) => n) instanceof Stack); // false`,
      },
      {
        question: `Why can new MyArray(3) surprise you?`,
        answer: `A single numeric argument to the Array constructor sets the length and leaves holes. If you want an array containing the number 3, use MyArray.of(3) or MyArray.from([3]).`,
      },
      {
        question: `How do you make a custom error that logs correctly and is easy to branch on?`,
        answer: `Extend Error, call super(message), set this.name to the class name, add a code or other fields, and check err instanceof YourError in catch blocks. Pass { cause } to keep the original error attached.`,
      },
      {
        question: `Why does overriding set in a Map subclass sometimes crash in the constructor?`,
        answer: `The Map constructor calls this.set for each initial entry during super(). At that point the subclass constructor has not finished, and class fields are not initialised, so the override may touch undefined state. Call super() with no entries, initialise fields, then loop over the entries.`,
      },
    ],
    faq: [
      {
        question: `Can you extend Array in JavaScript?`,
        answer: `Yes. Since ES2015 you can write class List extends Array and get a fully working array with extra methods. Array.isArray is true and length behaves normally.`,
      },
      {
        question: `How do I create a custom error class in JavaScript?`,
        answer: `Extend Error, call super(message) and set the name. Optionally accept a cause.`,
        code: `class TimeoutError extends Error {
  constructor(ms) {
    super('Timed out after ' + ms + 'ms');
    this.name = 'TimeoutError';
  }
}
console.log(new TimeoutError(500).message); // Timed out after 500ms`,
      },
      {
        question: `Why does filter on my Array subclass return my subclass?`,
        answer: `Because array methods that create new arrays use the species constructor, which defaults to the class the method was called on. Override Symbol.species if you want a plain array.`,
      },
      {
        question: `Should I extend Map or write a wrapper?`,
        answer: `Extend when your class is still a map and all Map methods remain valid, such as a map with default values. Wrap when you want to restrict the operations or change what a key means.`,
      },
    ],
    furtherReading: [
      { label: `MDN: extends`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends` },
      { label: `MDN: Array.prototype[Symbol.species]`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/Symbol.species` },
      { label: `MDN: Error`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error` },
      { label: `ECMAScript specification`, url: `https://tc39.es/ecma262/` },
    ],
    related: [
      { label: `Class inheritance`, path: `/javascript/v1/classes/class-inheritance` },
      { label: `Private and protected members`, path: `/javascript/v1/classes/private-and-protected` },
      { label: `Class checking: instanceof`, path: `/javascript/v1/classes/class-checking` },
      { label: `Mixins`, path: `/javascript/v1/classes/mixins` },
    ],
    metaTitle: `Extending Built-in Classes in JavaScript | Learnbyte`,
    metaDescription: `Extending built-in classes in JavaScript: subclass Array, Map, Set, Error and Promise, use Symbol.species, avoid constructor traps and know when to compose.`,
    keywords: [`extending built-in classes`, `extend array javascript`, `symbol.species`, `custom error class`, `extend map javascript`, `subclass promise`],
    level: `advanced`,
    readTime: 22,
  },
  'class-checking': {
    title: `JavaScript Class Checking With instanceof, Symbol.hasInstance and Type Tags`,
    subtitle: `Find out what an object is, and learn why the answer depends on prototypes, custom rules and the realm it came from.`,
    introduction: [
      `A function receives a value and has to decide what to do with it. Is it a Book or a Magazine? A real array or something array-like? A promise, or an object that merely has a then method? Class checking in JavaScript is the set of tools you use to answer these questions, and the right tool depends on what you mean by "is".`,
      `The best known tool is instanceof. It looks simple, and for everyday code it is. But it does not ask what class built an object; it asks whether a certain prototype object appears in the chain. That small difference explains every surprise: why 5 instanceof Number is false, why an array from an iframe fails an Array check, and why a class can decide for itself who counts as an instance.`,
      `This lesson starts with instanceof in everyday use, then opens it up to show the algorithm. After that come Symbol.hasInstance for custom rules, isPrototypeOf for objects without constructors, and finally Object.prototype.toString with Symbol.toStringTag and plain duck typing, which together cover the cases instanceof cannot.`,
    ],
    sections: [
      {
        heading: `1. instanceof in Everyday Code`,
        paragraphs: [
          `The expression value instanceof Constructor returns true when the object was created by that constructor or by any class that extends it. With classes this matches intuition: a Magazine that extends Book is a Book, and also an Object, because every ordinary object inherits from Object.prototype.`,
          `The left side can be anything, but only objects (and functions) can ever give true. Primitives such as strings, numbers and booleans always give false, even though they have methods, because they are not objects and have no prototype chain of their own.`,
          `The right side must be a function that has a prototype property, or an object with a Symbol.hasInstance method (topic 3). If it is not, you get a TypeError at the moment of the check, not a quiet false.`,
        ],
        analogy: `Asking "is this person a member of the football club?" is answered by looking at their membership card. A captain is also a member, so you would say yes to both questions.`,
        code: `class Book {
  constructor(title) {
    this.title = title;
  }
}
class Magazine extends Book {}

const issue = new Magazine('Wired');
console.log(issue instanceof Magazine, issue instanceof Book, issue instanceof Object);
console.log(new Book('Dune') instanceof Magazine);
console.log({ title: 'Dune' } instanceof Book);`,
        output: `true true true, then false, then false.`,
        note: `The check is "is a", not "is exactly a". A subclass instance passes the check for every ancestor.`,
        mistakes: [
          `Using instanceof on primitives and expecting true: 'hi' instanceof String is false.`,
          `Writing the check the wrong way round (Book instanceof book). The value goes on the left, the class on the right.`,
          `Assuming instanceof Object is a useful guard. Almost everything passes it, except objects made with Object.create(null).`,
        ],
        subsections: [
          {
            heading: `1.1 Inheritance Chains and Check Order`,
            paragraphs: [
              `When you branch on several related classes, test the most specific one first. If you test the parent first, every child matches it and your specific branches never run.`,
              `This is the same rule as in a switch statement with overlapping cases, and it is a very common bug when someone adds a new subclass later and forgets where it sits in the chain.`,
            ],
            analogy: `A hotel front desk checks the booking type from the most specific to the most general: suite guest, then room guest, then walk-in. Checking "any guest" first would treat everyone the same.`,
            code: `class Ticket {}
class FlightTicket extends Ticket {}
class BusinessTicket extends FlightTicket {}

function describe(t) {
  if (t instanceof BusinessTicket) return 'business';
  if (t instanceof FlightTicket) return 'flight';
  if (t instanceof Ticket) return 'generic';
  return 'not a ticket';
}

function describeWrong(t) {
  if (t instanceof Ticket) return 'generic'; // swallows everything
  if (t instanceof BusinessTicket) return 'business';
}

console.log(describe(new BusinessTicket()), describe(new FlightTicket()));
console.log(describe(new Ticket()), describe({}));
console.log(describeWrong(new BusinessTicket()));`,
            output: `business flight, then generic not a ticket, then generic.`,
            note: `If you find yourself writing long instanceof ladders, a method on the classes (polymorphism) is usually cleaner.`,
          },
          {
            heading: `1.2 Primitives, Wrappers and Invalid Right-Hand Sides`,
            paragraphs: [
              `Only wrapper objects created with new String('hi') pass instanceof String. Literal strings do not. For primitives, use typeof (or Number.isFinite and similar helpers) instead.`,
              `When the right side is not usable, V8 throws a TypeError with a message that tells you what was wrong. Arrow functions are a sneaky case: they are callable but have no prototype property, so the check fails with a different message.`,
            ],
            analogy: `A passport check is for people; asking a suitcase to show a passport is a different kind of problem, not just "no".`,
            code: `console.log('hi' instanceof String, new String('hi') instanceof String);
console.log(5 instanceof Number);

const attempts = [
  () => ({}) instanceof {},
  () => 1 instanceof 5,
  () => [] instanceof (() => {}),
];
for (const attempt of attempts) {
  try {
    attempt();
  } catch (err) {
    console.log(err.name + ': ' + err.message);
  }
}`,
            output: `false true, then false, then TypeError: Right-hand side of 'instanceof' is not callable, then TypeError: Right-hand side of 'instanceof' is not an object, then TypeError: Function has non-object prototype 'undefined' in instanceof check.`,
            note: `Wrong way: typeof value === 'object' && value instanceof Number to detect numbers. Use typeof value === 'number'.`,
          },
        ],
      },
      {
        heading: `2. How instanceof Works Internally`,
        paragraphs: [
          `Every object has a hidden link to another object, its prototype, readable with Object.getPrototypeOf. A function has a regular property called prototype, which is the object that will become the link for instances it builds. Classes work exactly the same way: Dog.prototype is the object that every new Dog points to.`,
          `The algorithm is short. Take the constructor's prototype property, call it target. Walk the chain of the left value: its prototype, then that object's prototype, and so on. If any object in the chain is the target, answer true. If you reach null, answer false. The walk compares identity (===), not names, so two classes with the same name are different.`,
          `Because it only compares objects in the chain, instanceof has no memory of which constructor ran. If the prototype link is changed later, or the constructor's prototype property is replaced, the answer changes with it. And an object from another realm (an iframe, a vm context) has a chain that ends in that realm's Object.prototype, which is a different object.`,
        ],
        analogy: `Tracing a family tree: you start from a person, step to their parent, then that parent's parent, and check each name against the ancestor you were asked about. You never ask which hospital they were born in.`,
        diagram: `rex ---> Dog.prototype ---> Animal.prototype ---> Object.prototype ---> null
 ^           ^                    ^                      ^
 |           |                    |                      |
 value   Dog instanceof     Animal instanceof      Object instanceof`,
        code: `class Animal {}
class Dog extends Animal {}
const rex = new Dog();

console.log(Object.getPrototypeOf(rex) === Dog.prototype);
console.log(Object.getPrototypeOf(Dog.prototype) === Animal.prototype);
console.log(Object.getPrototypeOf(Animal.prototype) === Object.prototype);
console.log(Object.getPrototypeOf(Object.prototype));`,
        output: `true, true, true, then null (the end of every chain).`,
        note: `The prototype property of a function is not the same thing as its own prototype link. Dog.prototype is what instances point at; Object.getPrototypeOf(Dog) is Animal.`,
        mistakes: [
          `Confusing obj.__proto__ with Constructor.prototype. They are different objects for a function; use Object.getPrototypeOf in new code.`,
          `Comparing constructor names (obj.constructor.name === 'Dog') instead of walking the chain. Names can collide or be minified.`,
          `Expecting a null-prototype object to pass instanceof Object. Object.create(null) has no chain at all.`,
        ],
        subsections: [
          {
            heading: `2.1 Writing instanceof by Hand`,
            paragraphs: [
              `Re-implementing the check is the quickest way to see that there is no magic. You reject non-objects, read the target prototype, and loop through the chain with Object.getPrototypeOf.`,
              `The real operator also consults Symbol.hasInstance first and has extra checks for bound functions, but the core is these few lines.`,
            ],
            analogy: `Walking up a staircase one step at a time, looking at the number painted on each step, until you either find the one you want or reach the roof.`,
            code: `function myInstanceOf(value, Ctor) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) {
    return false;
  }
  const target = Ctor.prototype;
  let proto = Object.getPrototypeOf(value);
  while (proto !== null) {
    if (proto === target) return true;
    proto = Object.getPrototypeOf(proto);
  }
  return false;
}

class Shelf {}
class WallShelf extends Shelf {}
console.log(myInstanceOf(new WallShelf(), Shelf), myInstanceOf([], Array));
console.log(myInstanceOf(7, Number), myInstanceOf(Object.create(null), Object));`,
            output: `true true, then false false.`,
            note: `Note the loop condition: it stops at null, which is why a very deep chain costs one step per level.`,
          },
          {
            heading: `2.2 Replacing a Prototype Changes the Answer`,
            paragraphs: [
              `With the older function-constructor style, Badge.prototype is an ordinary writable property. If you assign a new object to it, existing instances still point at the old prototype, so they no longer pass the check, while new instances do.`,
              `Classes make the prototype property non-writable, so this particular accident cannot happen with class syntax. Object.setPrototypeOf can still re-link an instance, with a performance penalty in engines.`,
            ],
            analogy: `A club changes the design of its membership card. Old cards are still in people's wallets, and the door scanner only recognises the new design.`,
            code: `function Badge() {}
const oldBadge = new Badge();
console.log(oldBadge instanceof Badge);

Badge.prototype = {};
console.log(oldBadge instanceof Badge);

const newBadge = new Badge();
console.log(newBadge instanceof Badge);

Object.setPrototypeOf(oldBadge, Badge.prototype);
console.log(oldBadge instanceof Badge);`,
            output: `true, then false, then true, then true.`,
            note: `Avoid Object.setPrototypeOf on hot objects; engines optimise on stable shapes and a re-link deoptimises them.`,
          },
          {
            heading: `2.3 Objects From Another Realm`,
            paragraphs: [
              `Each iframe in a browser, and each vm context in Node, has its own set of built-ins: its own Array, its own Object.prototype. An array created there has a chain that ends in that realm's Array.prototype, so it fails instanceof Array in your realm.`,
              `This is the reason Array.isArray exists. It checks an internal marker that survives across realms, so it works where instanceof does not.`,
            ],
            analogy: `A passport from another country is a genuine passport but it is not printed on your country's template, so a scanner that checks the template rejects it.`,
            code: `const vm = require('node:vm');

const foreign = vm.runInNewContext('[1, 2, 3]');
console.log(foreign instanceof Array);
console.log(Array.isArray(foreign));
console.log(Object.prototype.toString.call(foreign));`,
            output: `false, then true, then [object Array]. (Run this in Node; in a browser the same effect appears with arrays from an iframe.)`,
            note: `Same trap for Error, Date and RegExp objects handed across a frame or a worker boundary. Use tags or duck typing for those.`,
          },
        ],
      },
      {
        heading: `3. Customising the Check With Symbol.hasInstance`,
        paragraphs: [
          `Before running its prototype walk, instanceof looks for a method under the well-known symbol Symbol.hasInstance on the right-hand side. Every function inherits a default one from Function.prototype, and that default is what performs the chain walk. If you define your own, yours runs instead, and whatever it returns is converted to a boolean.`,
          `This lets a class describe membership by rules rather than by lineage. Typical uses are interface-like checks ("has a send method"), value-range checks (even numbers), and validating data that never went through a constructor, such as parsed JSON.`,
          `Define it as a static method, because the right-hand side is the class itself. Remember it is inherited by subclasses like any other static member, and that it receives the left value untouched, including primitives, null and undefined. Guard for those.`,
        ],
        analogy: `A nightclub bouncer can check a list of names, or can simply check that you are over eighteen. Both are "membership" checks, but the second one does not need your name at all.`,
        code: `class Even {
  static [Symbol.hasInstance](n) {
    return Number.isInteger(n) && n % 2 === 0;
  }
}

console.log(4 instanceof Even, 7 instanceof Even, 'x' instanceof Even);
console.log(typeof Function.prototype[Symbol.hasInstance]);`,
        output: `true false false, then function (the default one that every constructor inherits).`,
        note: `The method name is a computed key, so the square brackets are part of the syntax, not an array.`,
        mistakes: [
          `Not guarding against null or undefined inside the method. obj.play on null throws a TypeError from inside your check.`,
          `Defining it as an instance method. It must be static, otherwise instanceof ignores it.`,
          `Returning a rich object instead of a boolean. The result is coerced, so any truthy value counts as true.`,
        ],
        subsections: [
          {
            heading: `3.1 Interface-Style Duck Typing`,
            paragraphs: [
              `JavaScript has no interface keyword, but a class with a static hasInstance can play the role: it declares which methods something must have, and instanceof then checks for them.`,
              `That means a plain object literal and an instance of an unrelated class can both pass, as long as they honour the contract. It is a good fit for plugin systems and callbacks.`,
            ],
            analogy: `A power socket does not care who made the plug, as long as the pins are the right shape and in the right place.`,
            code: `class Playable {
  static [Symbol.hasInstance](candidate) {
    return (
      candidate != null &&
      typeof candidate.play === 'function' &&
      typeof candidate.pause === 'function'
    );
  }
}

const song = { play() {}, pause() {} };
class Video {
  play() {}
  pause() {}
}

console.log(song instanceof Playable, new Video() instanceof Playable);
console.log({ play() {} } instanceof Playable, null instanceof Playable);`,
            output: `true true, then false false.`,
            note: `Checking only for method names does not check argument shapes or behaviour. Keep your contract small.`,
          },
          {
            heading: `3.2 Inherited hasInstance and Exact-Class Checks`,
            paragraphs: [
              `A static method is inherited, and when instanceof calls it, this is the class on the right of the operator. That lets you write one hasInstance that adapts to each subclass.`,
              `The example below compares only the direct prototype, giving an exact-class check where subclasses do not count for their parent. It is rarely the right design, but it shows how this flows through.`,
            ],
            analogy: `A rule that says "only people born in this exact town" applies to each town's club separately, even though all clubs share the same rulebook.`,
            code: `class Strict {
  static [Symbol.hasInstance](value) {
    return value !== null && Object.getPrototypeOf(value) === this.prototype;
  }
}
class Child extends Strict {}

console.log(new Child() instanceof Strict);
console.log(new Child() instanceof Child);
console.log(new Strict() instanceof Strict);`,
            output: `false, then true, then true.`,
            note: `Most code is better served by the default behaviour. Surprising instanceof answers make debugging harder.`,
          },
        ],
      },
      {
        heading: `4. isPrototypeOf and Walking the Chain Yourself`,
        paragraphs: [
          `Not every object comes from a constructor. Since Object.create lets you build an object with any prototype you choose, you often have a plain object serving as a prototype, and there is no function to put on the right of instanceof. For these cases, use proto.isPrototypeOf(obj).`,
          `isPrototypeOf performs the same chain walk as instanceof, but with the roles swapped: the prototype candidate is the receiver and the object being tested is the argument. It does not consult Symbol.hasInstance, so it reports the true structure of the chain.`,
          `One catch: isPrototypeOf is inherited from Object.prototype. An object created with Object.create(null) does not have it, so base.isPrototypeOf(x) throws. Borrow the method with Object.prototype.isPrototypeOf.call(base, x) when your prototype might be bare.`,
        ],
        analogy: `Instead of asking a person "are you descended from this ancestor?", you ask the ancestor "are you in this person's family line?". The answer is the same; the question comes from the other end.`,
        code: `const vehicle = { wheels: 4 };
const car = Object.create(vehicle);
const sedan = Object.create(car);

console.log(vehicle.isPrototypeOf(sedan), car.isPrototypeOf(sedan));
console.log(sedan.isPrototypeOf(car), vehicle.isPrototypeOf(vehicle));
console.log(sedan.wheels);`,
        output: `true true, then false false, then 4.`,
        note: `An object is not its own prototype in this sense, so vehicle.isPrototypeOf(vehicle) is false.`,
        mistakes: [
          `Calling isPrototypeOf on an object that has a null prototype. You get TypeError: base.isPrototypeOf is not a function.`,
          `Mixing up the receiver and argument and getting false for something that should be true.`,
          `Using Class.isPrototypeOf(instance) instead of Class.prototype.isPrototypeOf(instance). The first compares the class function, not its prototype.`,
        ],
        subsections: [
          {
            heading: `4.1 Where isPrototypeOf Differs From instanceof`,
            paragraphs: [
              `For ordinary classes the two agree. They disagree when Symbol.hasInstance is involved: the custom method changes the answer of instanceof but not of isPrototypeOf.`,
              `That makes isPrototypeOf the right tool when you want to know about real inheritance, and instanceof the right tool when you want the class's own definition of membership.`,
            ],
            analogy: `A club's rule book says "any adult may join", but the register of founding members lists only a few families. Both are valid answers to "is this person one of us?", to different questions.`,
            code: `class Even {
  static [Symbol.hasInstance](n) {
    return Number.isInteger(n) && n % 2 === 0;
  }
}
class Stamp {}
const stamp = new Stamp();

console.log(4 instanceof Even, Even.prototype.isPrototypeOf(4));
console.log(stamp instanceof Stamp, Stamp.prototype.isPrototypeOf(stamp));

const base = Object.create(null);
const child = Object.create(base);
try {
  base.isPrototypeOf(child);
} catch (err) {
  console.log(err.message);
}
console.log(Object.prototype.isPrototypeOf.call(base, child));`,
            output: `true false, then true true, then base.isPrototypeOf is not a function, then true.`,
            note: `Object.prototype.isPrototypeOf.call(proto, obj) is the safe form in library code.`,
          },
          {
            heading: `4.2 Printing the Chain With getPrototypeOf`,
            paragraphs: [
              `When a check gives a surprise, print the chain. A small loop with Object.getPrototypeOf shows every link and the constructor name at each level.`,
              `This works for arrays, functions and class instances alike. It is a good habit when debugging code that mixes libraries, since each library may add its own layer.`,
            ],
            analogy: `A fault-finding checklist where you tick off each machine on the production line, from the one in front of you back to the first.`,
            code: `function chainOf(obj) {
  const names = [];
  let proto = Object.getPrototypeOf(obj);
  while (proto) {
    names.push(proto.constructor.name);
    proto = Object.getPrototypeOf(proto);
  }
  return names.join(' > ');
}

class Account {}
class Savings extends Account {}
console.log(chainOf(new Savings()));
console.log(chainOf([]));
console.log(chainOf(() => 1));`,
            output: `Savings > Account > Object, then Array > Object, then Function > Object.`,
            note: `A prototype that was built without a constructor property (a bare object created with a null link) would break proto.constructor.name; guard with optional chaining.`,
          },
        ],
      },
      {
        heading: `5. Type Tags and Duck Typing`,
        paragraphs: [
          `When the realm or the constructor is unknown, ask the object what it calls itself. Object.prototype.toString.call(value) returns a string like [object Array]. The word after "object" is the built-in tag, and it works for primitives (null gives [object Null]) and for objects from other realms.`,
          `Since ES2015 the tag can be customised with a getter keyed by Symbol.toStringTag. Built-ins use it themselves: Map, Set, Promise, JSON, Math and generators all define one. That is why you see [object Map] in logs.`,
          `The final tool is plain duck typing: check for the property or method you are about to use. It is the least strict, and in practice the most useful, because the next line of code only cares whether obj.then is callable, not where obj came from. Combine the approaches: cheap typeof first, then tag or method checks.`,
        ],
        analogy: `A courier scanning a parcel reads its printed label (the tag) rather than opening the box. If the label says "fragile", the courier handles it carefully, whoever packed it.`,
        code: `const tag = (value) => Object.prototype.toString.call(value).slice(8, -1);

const samples = [[], null, undefined, new Date(), /x/, new Map(), 5, function () {}, Promise.resolve()];
console.log(samples.map(tag).join(', '));`,
        output: `Array, Null, Undefined, Date, RegExp, Map, Number, Function, Promise`,
        note: `The tag approach does not distinguish between a class instance and a plain object: both give Object unless a tag is defined.`,
        mistakes: [
          `Calling value.toString() instead of Object.prototype.toString.call(value). Arrays and other objects override toString, so you get their text, not their tag.`,
          `Forgetting that Symbol.toStringTag can be spoofed, so never use it for security decisions.`,
          `Over-checking: verifying five properties when the function only uses one.`,
        ],
        subsections: [
          {
            heading: `5.1 Defining Your Own Symbol.toStringTag`,
            paragraphs: [
              `A getter named [Symbol.toStringTag] on your class changes what Object.prototype.toString reports. Template strings and String() calls also pick it up, which gives you friendlier debugging output with no extra code.`,
              `It affects only that one function's result; it does not change instanceof or the chain.`,
            ],
            analogy: `A shop labels its own-brand tins, so anyone scanning the shelf can read the label without opening the tin.`,
            code: `class Wallet {
  get [Symbol.toStringTag]() {
    return 'Wallet';
  }
}

const wallet = new Wallet();
console.log(Object.prototype.toString.call(wallet));
console.log(String(wallet));
console.log(wallet instanceof Wallet);
console.log(Object.prototype.toString.call({}));`,
            output: `[object Wallet], then [object Wallet], then true, then [object Object].`,
            note: `Use a short, stable string. Tools that group objects by tag will use it as a label.`,
          },
          {
            heading: `5.2 Duck-Typing Helpers: Thenables and Iterables`,
            paragraphs: [
              `Two duck-type checks come up constantly. A thenable is anything with a callable then method, which is how await and Promise.resolve decide whether to unwrap a value. An iterable is anything with a callable Symbol.iterator.`,
              `Both checks must tolerate null and undefined, because reading a property of null throws. Use value != null as the first condition.`,
            ],
            analogy: `You do not ask a taxi whether it is a "real" taxi; you check whether the meter is running and the light is on.`,
            code: `const isThenable = (v) => v != null && typeof v.then === 'function';
const isIterable = (v) => v != null && typeof v[Symbol.iterator] === 'function';

console.log(isThenable(Promise.resolve()), isThenable({ then() {} }), isThenable({}));
console.log(isIterable('abc'), isIterable([]), isIterable({}), isIterable(5));`,
            output: `true true false, then true true false false.`,
            note: `Strings are iterable even though they are primitives, because property lookup on a primitive reads from its wrapper prototype.`,
          },
          {
            heading: `5.3 A Practical kindOf Helper`,
            paragraphs: [
              `Combining the pieces gives a single function that answers "what kind of thing is this?" for logging, validation and serialisation code. Order matters: null first (typeof null is "object"), then Array.isArray, then typeof for primitives and functions, and finally the tag for the rest.`,
              `It returns lowercase strings that are easy to put in a switch or in an error message.`,
            ],
            analogy: `An airport check-in desk sorts luggage: first the obvious cases (a pushchair, a guitar case), then everything else by the label on the bag.`,
            code: `function kindOf(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  const type = typeof value;
  if (type !== 'object') return type;
  return Object.prototype.toString.call(value).slice(8, -1).toLowerCase();
}

const items = [1, 'a', null, [], new Date(), {}, new Set(), () => 1, 10n];
console.log(items.map(kindOf));`,
            output: `[ 'number', 'string', 'null', 'array', 'date', 'object', 'set', 'function', 'bigint' ]`,
            note: `Wrong way: typeof value === 'object' to detect plain objects. It is also true for arrays, null, dates and maps.`,
          },
        ],
      },
    ],
    challenge: `Write a class PositiveInteger with a static Symbol.hasInstance so that 3 instanceof PositiveInteger is true but 0, -2, 2.5 and '7' are false. Then write a function check(value) that returns 'positive integer' for such values, 'array' for arrays and the lowercase tag name for anything else.`,
    solution: `class PositiveInteger {
  static [Symbol.hasInstance](value) {
    return Number.isInteger(value) && value > 0;
  }
}

function check(value) {
  if (value instanceof PositiveInteger) return 'positive integer';
  if (Array.isArray(value)) return 'array';
  return Object.prototype.toString.call(value).slice(8, -1).toLowerCase();
}

console.log(3 instanceof PositiveInteger, 0 instanceof PositiveInteger);
console.log([3, 0, -2, 2.5, '7', [1], new Map()].map(check));
// Output: true false
// [ 'positive integer', 'number', 'number', 'number', 'string', 'array', 'map' ]`,
    miniProject: {
      title: `Notification Channel Registry`,
      description: [
        `A registry accepts notification channels only if they behave like one. The class Notifier defines the contract through Symbol.hasInstance, channels use custom tags, and a real inheritance check runs with isPrototypeOf.`,
        `Observe that a plain object passes the contract check but is not an instance of EmailChannel.`,
      ],
      code: `class Notifier {
  static [Symbol.hasInstance](candidate) {
    return candidate != null && typeof candidate.send === 'function';
  }
}

class EmailChannel {
  send(message) {
    return 'email: ' + message;
  }
  get [Symbol.toStringTag]() {
    return 'EmailChannel';
  }
}

class SmsChannel extends EmailChannel {
  send(message) {
    return 'sms: ' + message;
  }
  get [Symbol.toStringTag]() {
    return 'SmsChannel';
  }
}

function register(list, channel) {
  if (!(channel instanceof Notifier)) {
    throw new TypeError('Not a notifier: ' + Object.prototype.toString.call(channel));
  }
  list.push(channel);
}

const channels = [];
register(channels, new EmailChannel());
register(channels, new SmsChannel());
register(channels, { send: (m) => 'inline: ' + m });
for (const bad of [{}, 42]) {
  try {
    register(channels, bad);
  } catch (err) {
    console.log(err.message);
  }
}
console.log(channels.map((c) => c.send('hi')));
console.log(EmailChannel.prototype.isPrototypeOf(channels[1]), channels[2] instanceof EmailChannel);
console.log(channels.map((c) => Object.prototype.toString.call(c)));`,
      output: `Not a notifier: [object Object], Not a notifier: [object Number], then [ 'email: hi', 'sms: hi', 'inline: hi' ], then true false, then [ '[object EmailChannel]', '[object SmsChannel]', '[object Object]' ].`,
    },
    commonMistakes: [
      `Expecting instanceof to work on primitives: 'text' instanceof String and 5 instanceof Number are both false.`,
      `Checking the parent class before the child in a branch, so child cases never run.`,
      `Using instanceof Array on data that may have crossed an iframe, worker or vm boundary. Use Array.isArray.`,
      `Defining Symbol.hasInstance as an instance method instead of a static one.`,
      `Letting a custom hasInstance throw on null or undefined instead of returning false.`,
      `Calling value.toString() to get the type tag; arrays and many classes override it.`,
      `Calling isPrototypeOf on a null-prototype object and getting "is not a function".`,
      `Using constructor.name for identity. It can be minified, duplicated or missing.`,
    ],
    bestPractices: [
      `Use typeof for primitives, Array.isArray for arrays, instanceof for your own classes, and tags for everything crossing a realm.`,
      `Prefer duck typing for callbacks and plugins: check only the property you are about to use.`,
      `Test the most specific class first when branching, or replace the ladder with a method on the classes.`,
      `Keep Symbol.hasInstance cheap, pure and null-safe; it may run on every check.`,
      `Do not change prototypes of existing objects with setPrototypeOf in hot code.`,
      `Use Object.prototype.isPrototypeOf.call(proto, obj) in library code that may see null-prototype objects.`,
      `Give custom classes a Symbol.toStringTag when you want readable logs and tag-based checks.`,
      `Do not use tags or class names for security checks; they can be spoofed.`,
    ],
    prerequisites: [
      `You should be comfortable with classes, constructors and extends, including how a subclass instance is created.`,
      `You should know that objects have prototypes and that Object.create and Object.getPrototypeOf exist, as covered in the prototypes lessons.`,
      `A basic understanding of symbols, especially the idea of a well-known symbol, will make topic 3 easier.`,
    ],
    summary: [
      `instanceof asks whether Constructor.prototype appears anywhere in the left value's prototype chain.`,
      `Primitives always give false; the right-hand side must be callable with a prototype, or have Symbol.hasInstance, otherwise you get a TypeError.`,
      `Branch from the most specific class to the most general, or the general case swallows everything.`,
      `Replacing a function's prototype after instances exist makes those instances fail the check; class syntax prevents this.`,
      `Objects from other realms fail instanceof Array and similar checks. Array.isArray and tags work across realms.`,
      `A static Symbol.hasInstance method lets a class define membership by rules, and subclasses inherit it with this set to the subclass.`,
      `proto.isPrototypeOf(obj) ignores hasInstance and works for objects without constructors, but is missing on null-prototype objects.`,
      `Object.prototype.toString.call(value) and Symbol.toStringTag give a type label; duck typing checks exactly the capability you need.`,
    ],
    reviewQuestions: [
      {
        question: `How does instanceof decide its answer?`,
        answer: `If the right side has a Symbol.hasInstance method (all functions inherit a default), that method is called. The default walks the left value's prototype chain and returns true if it finds Constructor.prototype; it returns false at the end of the chain or immediately for primitives.`,
      },
      {
        question: `Why does an array from an iframe fail value instanceof Array?`,
        answer: `The iframe has its own Array constructor and Array.prototype. The array's chain ends in that other prototype, which is not the same object as your Array.prototype. Array.isArray checks an internal slot and works in both cases.`,
      },
      {
        question: `What is the difference between instanceof and isPrototypeOf?`,
        answer: `instanceof starts from the constructor, consults Symbol.hasInstance, and requires a function on the right. isPrototypeOf is called on the prototype object itself, never consults hasInstance, and works with any object used as a prototype.`,
        code: `const base = { kind: 'base' };
const item = Object.create(base);
console.log(base.isPrototypeOf(item)); // true`,
      },
      {
        question: `How do you get a reliable type name for any value?`,
        answer: `Use Object.prototype.toString.call(value).slice(8, -1). It works for null and undefined, and for objects from other realms, and it can be customised with Symbol.toStringTag.`,
      },
    ],
    faq: [
      {
        question: `What does instanceof do in JavaScript?`,
        answer: `It checks whether an object has a constructor's prototype somewhere in its prototype chain. For classes, that means the object was created by the class or by one of its subclasses.`,
      },
      {
        question: `Why is 'hello' instanceof String false?`,
        answer: `A string literal is a primitive, not an object, so it has no prototype chain to walk. Only a wrapper object created with new String('hello') passes. Use typeof value === 'string' instead.`,
        code: `console.log('hello' instanceof String); // false
console.log(typeof 'hello' === 'string'); // true`,
      },
      {
        question: `What is Symbol.hasInstance used for?`,
        answer: `It lets a class or object customise how instanceof behaves, for example to check for a set of methods or a numeric range instead of the prototype chain.`,
      },
      {
        question: `How can I check if something is an array in JavaScript?`,
        answer: `Use Array.isArray(value). It works for subclasses and for arrays that come from other frames or contexts, which instanceof Array does not.`,
      },
    ],
    furtherReading: [
      { label: `MDN: instanceof`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/instanceof` },
      { label: `MDN: Symbol.hasInstance`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/hasInstance` },
      { label: `MDN: Object.prototype.isPrototypeOf`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/isPrototypeOf` },
      { label: `MDN: Symbol.toStringTag`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/toStringTag` },
      { label: `ECMAScript specification`, url: `https://tc39.es/ecma262/` },
    ],
    related: [
      { label: `Class inheritance`, path: `/javascript/v1/classes/class-inheritance` },
      { label: `Extending built-in classes`, path: `/javascript/v1/classes/extending-built` },
      { label: `Private and protected members`, path: `/javascript/v1/classes/private-and-protected` },
      { label: `Mixins`, path: `/javascript/v1/classes/mixins` },
    ],
    metaTitle: `JavaScript instanceof and Class Checking | Learnbyte`,
    metaDescription: `JavaScript class checking explained: how instanceof walks the prototype chain, Symbol.hasInstance, isPrototypeOf, toStringTag and duck typing, with examples.`,
    keywords: [`javascript instanceof`, `class checking`, `symbol.hasinstance`, `isprototypeof`, `symbol.tostringtag`, `duck typing javascript`],
    level: `advanced`,
    readTime: 22,
  },
  mixins: {
    title: `JavaScript Mixins: Sharing Behaviour Between Classes Without Multiple Inheritance`,
    subtitle: `Copy methods onto prototypes or stack subclass factories, and know when plain composition is the better answer.`,
    introduction: [
      `A class in JavaScript can extend exactly one parent. That is fine until you meet behaviour that cuts across your hierarchy: an Invoice (a kind of Paperwork) and a Parcel (a kind of Item) both need an audit() method, and no sensible parent class covers both. JavaScript mixins are the standard workaround for this: a reusable bundle of methods that you add to a class without making it the parent.`,
      `There are two common shapes. The older one copies methods from a plain object onto a prototype with Object.assign. The newer one is a function that takes a base class and returns a subclass of it, so mixins can be stacked like layers and can call super. Each has its own traps, mostly around shared state, getters, constructors and name collisions.`,
      `This lesson builds up from the problem, through both mixin styles, to the details of super and conflicts. The last topic looks at when a mixin is the wrong tool and ordinary composition (an object that holds another object) gives code that is easier to read, test and change.`,
    ],
    sections: [
      {
        heading: `1. The Problem: One Parent Is Not Always Enough`,
        paragraphs: [
          `A class gets its inherited methods from one prototype chain. The extends clause accepts a single expression, so there is no way to say "extend Paperwork and also Auditable". Languages such as C++ and Python allow multiple parents; JavaScript left it out on purpose, because diamond-shaped hierarchies make it unclear which method wins.`,
          `The practical result is that behaviour which belongs to many unrelated classes (auditing, serialisation, event handling, validation) has nowhere obvious to live. You can copy it into each class, hoist it into a common ancestor that does not really make sense, or put it in a mixin.`,
          `A mixin is not a language feature. It is a pattern: a thing that contains methods meant to be added to other classes, rather than used on its own. Everything in this lesson is built from features you already know: objects, prototypes, class expressions and the extends clause.`,
        ],
        analogy: `A person can have only one biological mother, but can pick up skills from many teachers: cooking from one, driving from another. Skills are added on, not inherited by birth.`,
        code: `class Paperwork {
  constructor(id) {
    this.id = id;
  }
}
class Item {
  constructor(sku) {
    this.sku = sku;
  }
}

try {
  new Function('A', 'B', 'return class Both extends A, B {}')(Paperwork, Item);
} catch (err) {
  console.log(err.name + ': ' + err.message);
}
console.log(Object.getPrototypeOf(Paperwork.prototype) === Object.prototype);`,
        output: `SyntaxError: Unexpected token ',', then true (a class has one prototype chain, so there is one parent).`,
        note: `The Function constructor is used only to show a parse error without breaking the whole file.`,
        mistakes: [
          `Building a deep inheritance tree just to share one method. Every class in the chain then carries behaviour it does not need.`,
          `Believing mixins give you true multiple inheritance. The result is still one chain; a mixin only adds layers or copies methods.`,
          `Reaching for a mixin when a plain function would do the job.`,
        ],
        subsections: [
          {
            heading: `1.1 Copy-Paste Drift`,
            paragraphs: [
              `The cheapest fix is to paste the method into both classes. It works for a week. Then somebody tweaks one copy (a lowercase here, a new field there), and the two methods drift apart until a bug report asks why parcels are audited differently from invoices.`,
              `Mixins attack exactly this: there is one definition, and every class that uses it gets the same behaviour.`,
            ],
            analogy: `Two branches of a shop photocopy the same price list. One branch hand-edits a price. Now the customers at the two branches see different prices for the same tea.`,
            code: `class Paperwork {
  constructor(id) {
    this.id = id;
  }
}
class Item {
  constructor(sku) {
    this.sku = sku;
  }
}

class Invoice extends Paperwork {
  audit() {
    return 'audited ' + this.id;
  }
}
class Parcel extends Item {
  audit() {
    return 'audited ' + this.sku.toLowerCase(); // someone "improved" this copy
  }
}

console.log(new Invoice('INV-1').audit(), '|', new Parcel('SKU-9').audit());`,
            output: `audited INV-1 | audited sku-9`,
            note: `The bug is invisible until you compare outputs. Shared behaviour should have one definition.`,
          },
          {
            heading: `1.2 A Plain Function Is the Baseline`,
            paragraphs: [
              `Before building a mixin, ask whether a free function does the job. audit(record) can serve any object that has an id or a sku. No prototype tricks, no inheritance, easy to test.`,
              `The price is that the behaviour is not a method on the object: you cannot write invoice.audit(), and polymorphism (each class customising it) is lost. If you need method syntax, or the behaviour needs per-class overrides, that is when mixins pay off.`,
            ],
            analogy: `A mobile mechanic who visits any garage is flexible, but your car does not carry its own mechanic with it.`,
            code: `const audit = (record) => 'audited ' + (record.id ?? record.sku);

class Invoice {
  constructor(id) {
    this.id = id;
  }
}
class Parcel {
  constructor(sku) {
    this.sku = sku;
  }
}

console.log(audit(new Invoice('INV-1')), audit(new Parcel('SKU-9')));
console.log(typeof new Invoice('INV-2').audit);`,
            output: `audited INV-1 audited SKU-9, then undefined.`,
            note: `Start with the function. Move to a mixin when you want method syntax or per-class overrides.`,
          },
        ],
      },
      {
        heading: `2. Object.assign Mixins`,
        paragraphs: [
          `The simplest mixin is a plain object that holds methods. You copy them onto a class prototype with Object.assign(Target.prototype, mixin). From then on, every instance of the class finds the methods through the normal chain, as if they had been written in the class body.`,
          `Inside those methods, this refers to the instance that is calling, so the methods can read and write instance fields. The mixin itself never runs; it is a source of properties.`,
          `Know what Object.assign actually does: it reads each own enumerable property of the source (calling getters) and writes it to the target with assignment (calling setters). That is shallow, it ignores non-enumerable properties, and it overwrites anything with the same name. The methods it creates are also enumerable on the prototype, unlike class methods, which show up in for...in loops over instances.`,
        ],
        analogy: `A sticker sheet: you peel the stickers and press them onto a notebook. The notebook now carries the pictures, but the sheet itself is not part of the notebook.`,
        code: `const Serializable = {
  serialize() {
    return JSON.stringify(this);
  },
  describe() {
    return this.constructor.name + ' ' + this.serialize();
  },
};

class Recipe {
  constructor(name, minutes) {
    this.name = name;
    this.minutes = minutes;
  }
}
class Grocery {
  constructor(item, qty) {
    this.item = item;
    this.qty = qty;
  }
}
Object.assign(Recipe.prototype, Serializable);
Object.assign(Grocery.prototype, Serializable);

console.log(new Recipe('Dal', 30).describe());
console.log(new Grocery('Rice', 2).serialize());
console.log(Object.keys(Recipe.prototype));`,
        output: `Recipe {"name":"Dal","minutes":30}, then {"item":"Rice","qty":2}, then [ 'serialize', 'describe' ].`,
        note: `Methods added with Object.assign are enumerable, so for...in on an instance lists them. Class-body methods are not enumerable.`,
        mistakes: [
          `Copying onto the class instead of its prototype: Object.assign(Recipe, mixin) adds static methods, not instance methods.`,
          `Mixing into a class after instances exist and expecting only new instances to see it. Prototype changes are visible to all existing instances immediately.`,
          `Assuming the mixin can use super. It cannot do what you expect (see topic 4).`,
        ],
        subsections: [
          {
            heading: `2.1 State Stored on the Mixin Is Shared`,
            paragraphs: [
              `If the mixin object holds an array, every class that copies it ends up pointing at the same array, because Object.assign copies the reference. Two unrelated objects then share one list of handlers.`,
              `Keep mixins stateless, or create per-instance state lazily inside the method with this._x ??= []. Better still, use a factory mixin with real class fields (topic 3).`,
            ],
            analogy: `Two flats share a single mailbox because the landlord copied the key but not the box. Mail for one flat shows up for the other.`,
            code: `const Emitter = {
  handlers: [],
  on(fn) {
    this.handlers.push(fn);
  },
  emit(x) {
    this.handlers.forEach((fn) => fn(x));
  },
};
class Alarm {}
class Doorbell {}
Object.assign(Alarm.prototype, Emitter);
Object.assign(Doorbell.prototype, Emitter);

new Alarm().on((x) => console.log('alarm heard', x));
new Doorbell().emit('ring'); // Wrong way: the alarm reacts to the doorbell

const SafeEmitter = {
  on(fn) {
    (this._handlers ??= []).push(fn);
  },
  emit(x) {
    (this._handlers ?? []).forEach((fn) => fn(x));
  },
};
class Lamp {}
class Kettle {}
Object.assign(Lamp.prototype, SafeEmitter);
Object.assign(Kettle.prototype, SafeEmitter);
const lamp = new Lamp();
lamp.on((x) => console.log('lamp heard', x));
new Kettle().emit('boil'); // nothing
lamp.emit('flip');`,
            output: `alarm heard ring, then lamp heard flip (the kettle emit prints nothing).`,
            note: `This is the single most common Object.assign mixin bug: state that looks per-object but is shared.`,
          },
          {
            heading: `2.2 Getters Are Called, Not Copied`,
            paragraphs: [
              `Object.assign reads the source property with a normal get. For an accessor, that means the getter runs once during the copy, with this set to the mixin object, and only the returned value is stored on the target as a plain data property.`,
              `To copy accessors as accessors, use Object.defineProperties with Object.getOwnPropertyDescriptors, which transfers the descriptor itself.`,
            ],
            analogy: `Photographing a recipe instead of copying it: you capture the dish as it looked today, not the instructions for making it fresh each time.`,
            code: `const Priced = {
  get label() {
    return this.name + ' @ ' + this.price;
  },
};

class Product {
  constructor(name, price) {
    this.name = name;
    this.price = price;
  }
}

Object.assign(Product.prototype, Priced);
console.log(new Product('Pen', 5).label); // Wrong way

Object.defineProperties(Product.prototype, Object.getOwnPropertyDescriptors(Priced));
console.log(new Product('Pen', 5).label); // Right way`,
            output: `undefined @ undefined, then Pen @ 5.`,
            note: `getOwnPropertyDescriptors also copies non-enumerable and symbol-keyed properties, which Object.assign sometimes misses.`,
          },
          {
            heading: `2.3 Silent Overwrites and a Guarded Mixin Helper`,
            paragraphs: [
              `Object.assign does not warn about collisions. If the class already has a method with the same name, the mixin's version replaces it, and nothing complains.`,
              `A tiny helper that refuses to overwrite turns a silent bug into an immediate error at start-up, which is when you want to hear about it.`,
            ],
            analogy: `A noticeboard where new notices are pinned over old ones. Unless someone checks, an important old notice disappears under a flyer.`,
            code: `function mixinSafe(target, source) {
  for (const key of Reflect.ownKeys(source)) {
    if (key in target) throw new Error('Mixin conflict: ' + String(key));
    Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key));
  }
  return target;
}

const Loud = {
  speak() {
    return 'LOUD';
  },
};
class Radio {
  speak() {
    return 'quiet';
  }
}

try {
  mixinSafe(Radio.prototype, Loud);
} catch (err) {
  console.log(err.message);
}
Object.assign(Radio.prototype, Loud);
console.log(new Radio().speak());`,
            output: `Mixin conflict: speak, then LOUD (plain Object.assign silently replaced the method).`,
            note: `Because key in target also sees inherited keys such as toString, a mixin that defines toString will trip the guard. Adjust the check to your needs.`,
          },
        ],
      },
      {
        heading: `3. Class-Factory Mixins With extends`,
        paragraphs: [
          `A subclass factory is a function that takes a base class and returns a new class that extends it: const Countable = (Base) => class extends Base { ... }. Applying it, class CountedPage extends Countable(Page), builds a chain Page, then the anonymous layer, then CountedPage. The mixin is a real class in the chain, so inheritance, super, class fields and private fields all work.`,
          `Each call creates a brand-new class. That is the important mental model: Countable(Page) and Countable(Item) are two different classes with the same code. It is also what makes the pattern flexible; the layer is built on top of whatever base you supply.`,
          `Because the layer is in the chain, method lookup walks through it like any other parent. Deep stacks cost a little time on lookups and make stack traces longer, but for normal numbers of layers (two to five) the difference is not measurable.`,
        ],
        analogy: `A cake with layers: the sponge is the base class, and each mixin is a layer of filling you can put on top. You can stack the same fillings on any sponge, and the order changes the taste.`,
        diagram: `class CountedPage extends Countable(Page)

CountedPage.prototype
   -> Countable layer.prototype   (hit)
      -> Page.prototype           (constructor sets url)
         -> Object.prototype`,
        code: `const Countable = (Base) =>
  class Countable extends Base {
    #hits = 0;
    hit() {
      return ++this.#hits;
    }
  };

class Page {
  constructor(url) {
    this.url = url;
  }
}
class CountedPage extends Countable(Page) {}

const page = new CountedPage('/home');
console.log(page.hit(), page.hit(), page.url);
console.log(page instanceof Page);
console.log(Object.getPrototypeOf(CountedPage.prototype).constructor.name);`,
        output: `1 2 /home, then true, then Countable.`,
        note: `Give the returned class a name. Anonymous classes print as empty names in stack traces and console.log, which makes debugging harder.`,
        mistakes: [
          `Forgetting that every call returns a new class. Comparing Countable(Page) === Countable(Page) is false.`,
          `Dropping constructor arguments (see 3.2).`,
          `Declaring a mixin that needs a particular method on the base and not documenting the requirement.`,
        ],
        subsections: [
          {
            heading: `3.1 Stacking Several Mixins and Their Order`,
            paragraphs: [
              `Mixins compose like function calls: Logged(Timed(Job)) applies Timed first, then wraps the result with Logged. The outermost layer is the first one a method call meets, and super walks inwards.`,
              `Swap the order and the output changes. Document which order your mixins expect, or avoid making them depend on each other.`,
            ],
            analogy: `Wearing a coat over a jumper is not the same as wearing a jumper over a coat. Same clothes, different result.`,
            code: `const Logged = (Base) =>
  class Logged extends Base {
    run() {
      return 'log(' + super.run() + ')';
    }
  };
const Timed = (Base) =>
  class Timed extends Base {
    run() {
      return 'time(' + super.run() + ')';
    }
  };
class Job {
  run() {
    return 'job';
  }
}

class A extends Logged(Timed(Job)) {}
class B extends Timed(Logged(Job)) {}
console.log(new A().run(), new B().run());

const names = [];
for (let p = A.prototype; p; p = Object.getPrototypeOf(p)) names.push(p.constructor.name);
console.log(names.join(' > '));`,
            output: `log(time(job)) time(log(job)), then A > Logged > Timed > Job > Object.`,
            note: `Reading right to left: the innermost call is applied first, which is why Job sits at the bottom of the chain.`,
          },
          {
            heading: `3.2 Constructors Must Forward Arguments`,
            paragraphs: [
              `A mixin does not know what constructor the base class has. If its own constructor takes no parameters, the arguments the caller supplied are lost on the way to the base.`,
              `The fix is a rest parameter: constructor(...args) { super(...args); }. Most mixins do not need a constructor at all; class fields give you per-instance setup without one.`,
            ],
            analogy: `A relay runner who drops the baton does not matter how fast the next runner is. The mixin is a runner in the middle of the team.`,
            code: `const Wrong = (Base) =>
  class Wrong extends Base {
    constructor() {
      super(); // drops the arguments
      this.flag = true;
    }
  };
const Right = (Base) =>
  class Right extends Base {
    constructor(...args) {
      super(...args);
      this.flag = true;
    }
  };

class Seat {
  constructor(row, num) {
    this.row = row;
    this.num = num;
  }
}
console.log(JSON.stringify(new (Wrong(Seat))('B', 7)));
console.log(JSON.stringify(new (Right(Seat))('B', 7)));`,
            output: `{"flag":true}, then {"row":"B","num":7,"flag":true}.`,
            note: `Fields like flag = true declared in the class body are simpler and do not need a constructor at all.`,
          },
          {
            heading: `3.3 instanceof and Mixin Identity`,
            paragraphs: [
              `Since each application builds a new class, there is no single class to put on the right of instanceof. new FlamCrate() instanceof Flammable would test against the factory function itself and give false.`,
              `You can give the factory a Symbol.hasInstance that looks for a brand property that the mixin layer adds. Then instanceof works across any base the mixin was applied to.`,
            ],
            analogy: `Safety stickers on boxes: any box with the "fragile" sticker counts, no matter who made the box.`,
            code: `const brand = Symbol('Flammable');
const Flammable = (Base) =>
  class Flammable extends Base {
    get [brand]() {
      return true;
    }
  };
Object.defineProperty(Flammable, Symbol.hasInstance, {
  value: (obj) => obj != null && obj[brand] === true,
});

class Crate {}
class FlamCrate extends Flammable(Crate) {}
console.log(new FlamCrate() instanceof Flammable);
console.log(new Crate() instanceof Flammable);
console.log(Flammable(Crate) === Flammable(Crate));`,
            output: `true, then false, then false.`,
            note: `This is the same custom-check technique from the class checking lesson, applied to a factory function.`,
          },
        ],
      },
      {
        heading: `4. super, Conflicts and Cooperating Mixins`,
        paragraphs: [
          `super is resolved using a hidden reference to the object where a method was defined, the method's home object. A method keeps this home object even after it is copied somewhere else. In a class-factory mixin, the home object is the mixin layer's prototype, whose parent is the base class, so super.method() reaches the layer below. That is exactly what you want.`,
          `In an Object.assign mixin, the home object is the plain object literal, whose prototype is Object.prototype. super.greet() there looks for greet on Object.prototype, finds nothing, and fails. The copy does not change the home object.`,
          `Conflicts, two mixins defining the same method name, are decided by order in the chain. The outermost definition wins unless it calls super. Well-behaved mixins call super and add to the result, so they cooperate instead of replacing each other.`,
        ],
        analogy: `In a relay of phone calls, each person passes the message on after adding their own part. If one person hangs up without passing it on, everyone after them never hears it.`,
        code: `class Greeter {
  greet(name) {
    return 'Hello ' + name;
  }
}
const Polite = (Base) =>
  class Polite extends Base {
    greet(name) {
      return super.greet('Dr. ' + name) + ', welcome';
    }
  };
const Shouty = (Base) =>
  class Shouty extends Base {
    greet(name) {
      return super.greet(name).toUpperCase();
    }
  };

class Host extends Shouty(Polite(Greeter)) {}
console.log(new Host().greet('Rao'));`,
        output: `HELLO DR. RAO, WELCOME`,
        note: `Each layer calls super.greet, so all three behaviours apply in a predictable order.`,
        mistakes: [
          `Using super inside an Object.assign mixin and getting TypeError: (intermediate value).greet is not a function.`,
          `Overriding a method in a mixin without calling super, which silently disables the behaviour of every layer below.`,
          `Naming a mixin method the same as one on the base class by accident, so it replaces the original.`,
        ],
        subsections: [
          {
            heading: `4.1 Why super Fails in Object Literal Mixins`,
            paragraphs: [
              `The failure is a quiet one: the code parses and the method is copied, but at call time super points at Object.prototype. If you do need super in an object mixin, set the mixin's prototype to the prototype of the class it will be mixed into, using an object literal with __proto__ or Object.setPrototypeOf.`,
              `That ties the mixin to one base class, which is a good hint that a subclass factory is the better tool.`,
            ],
            analogy: `A letter that says "ask my manager" is useless if you copy it to another company: the manager it refers to is still at the old one.`,
            code: `class Greeter {
  greet() {
    return 'hello';
  }
}

const Polite = {
  greet() {
    return 'dear ' + super.greet();
  },
};
class Guest extends Greeter {}
Object.assign(Guest.prototype, Polite);
try {
  console.log(new Guest().greet());
} catch (err) {
  console.log(err.name + ': ' + err.message);
}

const BoundPolite = {
  __proto__: Greeter.prototype,
  greet() {
    return 'dear ' + super.greet();
  },
};
class Visitor extends Greeter {}
Object.assign(Visitor.prototype, BoundPolite);
console.log(new Visitor().greet());`,
            output: `TypeError: (intermediate value).greet is not a function, then dear hello.`,
            note: `The fix works only because the mixin was tied to Greeter.prototype. Moving it to another base class would break it again.`,
          },
          {
            heading: `4.2 Cooperative Methods and Method Replacement`,
            paragraphs: [
              `A cooperative method returns something built from super's result: here each trait adds a word to a list. Any number of such mixins can be stacked, and the final list has all of them.`,
              `A non-cooperative mixin forgets super. The list then contains only its own entry, and the traits below it vanish without any error.`,
            ],
            analogy: `A group report where each person adds a paragraph. If one person starts a fresh document, the earlier paragraphs are lost.`,
            code: `class Creature {
  describe() {
    return ['creature'];
  }
}
const Swimmer = (Base) =>
  class Swimmer extends Base {
    describe() {
      return [...super.describe(), 'swims'];
    }
  };
const Flyer = (Base) =>
  class Flyer extends Base {
    describe() {
      return [...super.describe(), 'flies'];
    }
  };
const BadFlyer = (Base) =>
  class BadFlyer extends Base {
    describe() {
      return ['flies']; // forgot super
    }
  };

class Duck extends Flyer(Swimmer(Creature)) {}
class Broken extends BadFlyer(Swimmer(Creature)) {}
console.log(new Duck().describe());
console.log(new Broken().describe());`,
            output: `[ 'creature', 'swims', 'flies' ], then [ 'flies' ].`,
            note: `Treat the "call super and extend its result" rule as part of a mixin's contract.`,
          },
          {
            heading: `4.3 Collision-Proof State With Symbols`,
            paragraphs: [
              `Two mixins that both store a property called count will trample each other. Using a symbol as the key makes the property unique to the mixin that created it, since nobody else can write the same symbol.`,
              `Symbol keys are copied by Object.assign, are skipped by Object.keys and JSON.stringify, and do not show up in for...in. They are not private (getOwnPropertySymbols finds them), but collisions become practically impossible.`,
            ],
            analogy: `Two people label their lunchboxes with their names. A shared fridge then has no mix-ups, even though everyone's lunch is called "lunch".`,
            code: `const count = Symbol('count');
const Counter = {
  [count]: 0,
  bump() {
    return ++this[count];
  },
};

class Button {}
class Tab {}
Object.assign(Button.prototype, Counter);
Object.assign(Tab.prototype, Counter);

const ok = new Button();
const home = new Tab();
console.log(ok.bump(), ok.bump(), home.bump());
console.log(Object.keys(ok), Object.getOwnPropertySymbols(ok).length);`,
            output: `1 2 1, then [] 1.`,
            note: `A number stored on the prototype is safe here because the first ++ writes an own property on the instance, shadowing the prototype's 0. This trick does not work for arrays or objects.`,
          },
        ],
      },
      {
        heading: `5. When Composition Is Better`,
        paragraphs: [
          `Mixins hide where behaviour comes from. When a method is called, it may live four layers up in a chain assembled by factories, and you have to read each one to learn what it does. Names can collide, order can matter, and you cannot remove a mixin after the fact.`,
          `Composition means an object holds another object and delegates to it. An Order does not inherit shipping rules; it has a shipping strategy. The strategy can be swapped at runtime, tested alone, and read as plain code. Rule of thumb: use inheritance and mixins for "is a" and "can do" relationships that are stable, and composition for "has a" relationships and anything that changes.`,
          `If you do keep using mixins, keep them small, give each a single purpose, avoid shared state, call super when overriding, and apply each at most once. Private fields inside a factory mixin are per-application: two applications of the same factory have different private names, which affects brand checks.`,
        ],
        analogy: `A restaurant can hire a chef (composition) or the owner can learn to cook (inheritance). The chef can be replaced when the menu changes; the owner's skills cannot.`,
        code: `class FlatShipping {
  cost() {
    return 40;
  }
}
class FreeShipping {
  cost() {
    return 0;
  }
}

class Order {
  #subtotal;
  shipping;
  constructor(subtotal, shipping) {
    this.#subtotal = subtotal;
    this.shipping = shipping;
  }
  total() {
    return this.#subtotal + this.shipping.cost();
  }
}

const order = new Order(500, new FlatShipping());
console.log(order.total());
order.shipping = new FreeShipping(); // swapped at runtime
console.log(order.total());`,
        output: `540, then 500.`,
        note: `A mixin cannot be unapplied. A collaborator object can be replaced with a single assignment.`,
        mistakes: [
          `Using mixins to share data, not behaviour. A shared object is a dependency, not a mixin.`,
          `Stacking six mixins whose order matters but is documented nowhere.`,
          `Mixing in behaviour that needs access to private fields of the target class. It cannot see them.`,
        ],
        subsections: [
          {
            heading: `5.1 Applying a Mixin Twice`,
            paragraphs: [
              `If two other mixins both apply Tracked to the same chain, you end up with two copies of the layer, and its methods run twice. Because applying is just a function call, nothing stops it.`,
              `A brand check at the top of the factory returns the base unchanged when the layer is already there. This makes the mixin idempotent.`,
            ],
            analogy: `Waterproofing a jacket twice does not make it twice as dry. You can see the first coat and skip the second.`,
            code: `const depth = (cls) => {
  let n = 0;
  for (let p = cls.prototype; p; p = Object.getPrototypeOf(p)) n++;
  return n;
};

const Plain = (Base) =>
  class Plain extends Base {
    track() {
      return 'tracked';
    }
  };

const brand = Symbol('tracked');
const Tracked = (Base) =>
  Base.prototype[brand]
    ? Base
    : class Tracked extends Base {
        get [brand]() {
          return true;
        }
      };

class Item {}
console.log(depth(Plain(Plain(Item))), depth(Item));
console.log(depth(Tracked(Tracked(Item))), Tracked(Tracked(Item)) !== Tracked(Item));`,
            output: `4 2, then 3 true (the guarded mixin added only one layer even when applied twice).`,
            note: `Applying Tracked(Item) twice in separate places still gives two different classes, because each call builds a new one. The guard only prevents stacking on the same chain.`,
          },
          {
            heading: `5.2 Private State and Per-Application Brands`,
            paragraphs: [
              `Private fields inside a factory mixin work well: callers cannot touch them and subclasses of the layer cannot clash with them. The catch is that every application of the factory creates a fresh private name.`,
              `A brand check written inside the mixin therefore recognises instances of that application only. Two classes that each applied the mixin are not brand-compatible with each other.`,
            ],
            analogy: `Every branch of a bank prints its own account-number stamps. A stamp from one branch is not valid at another, even though the stamp design is identical.`,
            code: `const Observable = (Base) =>
  class Observable extends Base {
    #listeners = new Set();
    static isObservable(obj) {
      return obj != null && typeof obj === 'object' && #listeners in obj;
    }
    subscribe(fn) {
      this.#listeners.add(fn);
      return () => this.#listeners.delete(fn);
    }
    notify(value) {
      this.#listeners.forEach((fn) => fn(value));
    }
  };

class Sensor extends Observable(Object) {}
class Meter extends Observable(Object) {}

const sensor = new Sensor();
const readings = [];
const stop = sensor.subscribe((v) => readings.push(v));
sensor.notify(21);
stop();
sensor.notify(22);
console.log(readings);
console.log(Sensor.isObservable(sensor), Sensor.isObservable(new Meter()));`,
            output: `[ 21 ], then true false.`,
            note: `If you need a check that works across applications, use the symbol-brand approach from 3.3 rather than a private field.`,
          },
        ],
      },
    ],
    challenge: `Write a class-factory mixin Discountable that adds applyDiscount(percent) to any class whose instances have a price. It should reject percentages outside 0 to 100 with a RangeError and return the new price rounded to two decimals without changing the original. Apply it to a Book class and a Gadget class.`,
    solution: `const Discountable = (Base) =>
  class Discountable extends Base {
    applyDiscount(percent) {
      if (percent < 0 || percent > 100) throw new RangeError('Percent must be 0-100');
      return Math.round(this.price * (100 - percent)) / 100;
    }
  };

class Book {
  constructor(price) {
    this.price = price;
  }
}
class Gadget {
  constructor(price) {
    this.price = price;
  }
}
class SaleBook extends Discountable(Book) {}
class SaleGadget extends Discountable(Gadget) {}

console.log(new SaleBook(500).applyDiscount(10), new SaleGadget(1999).applyDiscount(25));
try {
  new SaleBook(10).applyDiscount(150);
} catch (err) {
  console.log(err.message);
}
// Output: 450 1499.25, then Percent must be 0-100`,
    miniProject: {
      title: `Smart Home Devices With Mixed-In Behaviour`,
      description: [
        `A Device base class gets an Object.assign mixin for describe(), then different devices stack factory mixins: Powered adds on/off state in a private field, and Logged records every toggle by calling super.`,
        `Notice that the fan has no log property, because it never received the Logged layer.`,
      ],
      code: `const Describable = {
  describe() {
    return this.constructor.name + '(' + this.name + ')';
  },
};

const Powered = (Base) =>
  class Powered extends Base {
    #on = false;
    get on() {
      return this.#on;
    }
    toggle() {
      this.#on = !this.#on;
      return this.describe() + ' is ' + (this.#on ? 'on' : 'off');
    }
  };

const Logged = (Base) =>
  class Logged extends Base {
    log = [];
    toggle() {
      const result = super.toggle();
      this.log.push(result);
      return result;
    }
  };

class Device {
  constructor(name) {
    this.name = name;
  }
}
Object.assign(Device.prototype, Describable);

class Lamp extends Logged(Powered(Device)) {}
class Fan extends Powered(Device) {}

const lamp = new Lamp('Desk');
console.log(lamp.toggle());
console.log(lamp.toggle());
console.log(lamp.log);

const fan = new Fan('Hall');
console.log(fan.toggle(), fan.on);
console.log(lamp instanceof Device, Object.keys(Device.prototype), typeof fan.log);`,
      output: `Lamp(Desk) is on, then Lamp(Desk) is off, then [ 'Lamp(Desk) is on', 'Lamp(Desk) is off' ], then Fan(Hall) is on true, then true [ 'describe' ] undefined.`,
    },
    commonMistakes: [
      `Putting arrays or objects on an Object.assign mixin and sharing them between every class that uses it.`,
      `Expecting Object.assign to copy getters and setters as accessors; it copies their current value.`,
      `Using super in an Object.assign mixin, where it points at Object.prototype instead of the target's parent.`,
      `Overriding a method in a factory mixin without calling super, which disables everything below.`,
      `Dropping constructor arguments by writing constructor() { super(); } in a mixin layer.`,
      `Assuming a mixin can be recognised with instanceof. Each application builds a new class.`,
      `Ignoring name collisions with the base class or other mixins. Object.assign overwrites silently.`,
      `Using mixins for relationships that change at runtime, where a collaborator object fits better.`,
    ],
    bestPractices: [
      `Start with a function or composition; add a mixin when you need method syntax or per-class overrides.`,
      `Prefer class-factory mixins over Object.assign mixins: they support super, class fields and private fields.`,
      `Name the class returned by each factory so stack traces and console output stay readable.`,
      `Forward constructor arguments with (...args) or avoid constructors in mixins.`,
      `Call super in overridden methods so mixins can cooperate and stack.`,
      `Keep each mixin small and single-purpose, and document any methods it expects on the base class.`,
      `Use symbols for internal keys when mixins might meet unknown classes.`,
      `Add a brand check or Symbol.hasInstance if callers need to test for a mixin.`,
    ],
    prerequisites: [
      `You should be comfortable with class, extends and super, including how method lookup walks the prototype chain.`,
      `You should know what Object.assign does and what a getter is.`,
      `Having read the lessons on private members and on class checking will help with topics 3 and 5.`,
    ],
    summary: [
      `JavaScript classes have one parent, so shared behaviour across unrelated classes needs a pattern: the mixin.`,
      `Object.assign(Class.prototype, mixin) is the simplest form. It is shallow, calls getters, overwrites silently and shares any state stored on the mixin.`,
      `A class-factory mixin, Base => class extends Base, adds a real layer to the chain and supports super, fields and private fields.`,
      `Every application of a factory builds a new class, so there is no single class for instanceof; use a brand or Symbol.hasInstance.`,
      `Mixin constructors must forward their arguments with ...args.`,
      `In an object-literal mixin, super refers to the literal's prototype, not the target's parent.`,
      `Conflicts are settled by chain order. Cooperative mixins call super and add to the result.`,
      `Prefer composition when behaviour is swappable or when the relationship is "has a" rather than "can do".`,
    ],
    reviewQuestions: [
      {
        question: `What is a mixin in JavaScript, and why is it needed?`,
        answer: `A mixin is a reusable bundle of behaviour that is added to a class without being its parent. JavaScript allows only one parent per class, so mixins let unrelated classes share methods without a forced common ancestor.`,
      },
      {
        question: `Why does super not work as expected in an Object.assign mixin?`,
        answer: `A method's super is bound to its home object, the place it was defined. In an object literal that is the literal, whose prototype is Object.prototype. Copying the method to another prototype does not change that.`,
        code: `const M = { hi() { return super.hi(); } };
class A { hi() { return 'a'; } }
Object.assign(A.prototype, M);
try { new A().hi(); } catch (e) { console.log(e.name); } // TypeError`,
      },
      {
        question: `What does a class-factory mixin look like?`,
        answer: `A function that takes a base class and returns a class extending it. Classes use it as class X extends Mixin(Base). Several can be stacked, and each layer can call super.`,
        code: `const Named = (Base) => class extends Base { name = 'unnamed'; };
class Tool {}
console.log(new (Named(Tool))().name); // unnamed`,
      },
      {
        question: `When would you choose composition over a mixin?`,
        answer: `When the behaviour might change at runtime, needs to be tested alone, or is a "has a" relationship (an order has a shipping strategy). Mixins cannot be removed, hide the source of methods and invite name collisions.`,
      },
    ],
    faq: [
      {
        question: `How do I implement a mixin in JavaScript?`,
        answer: `For a simple case, copy methods onto a prototype with Object.assign. For stackable behaviour, write a function that takes a base class and returns a subclass, then use it in an extends clause.`,
        code: `const Greets = (Base) => class extends Base {
  hello() { return 'hello from ' + this.name; }
};
class Person { constructor(name) { this.name = name; } }
console.log(new (Greets(Person))('Asha').hello()); // hello from Asha`,
      },
      {
        question: `Can a JavaScript class extend multiple classes?`,
        answer: `No. A class has a single parent, and extends A, B is a SyntaxError. Mixins and composition are the usual substitutes.`,
      },
      {
        question: `Do mixins affect instanceof?`,
        answer: `A subclass-factory mixin adds a layer to the chain, but each application creates a new class, so you cannot name it on the right-hand side of instanceof. Add a brand and a Symbol.hasInstance to make checks possible.`,
      },
      {
        question: `Are mixins bad practice?`,
        answer: `They are fine for small, stateless, cooperative behaviour. They become a problem when many mixins depend on each other or on hidden state, because nobody can tell where a method comes from. In those cases, composition is clearer.`,
      },
    ],
    furtherReading: [
      { label: `MDN: Mixin subclassing in Classes`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends` },
      { label: `MDN: Object.assign`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/assign` },
      { label: `MDN: super`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super` },
      { label: `ECMAScript specification`, url: `https://tc39.es/ecma262/` },
    ],
    related: [
      { label: `Class inheritance`, path: `/javascript/v1/classes/class-inheritance` },
      { label: `Private and protected members`, path: `/javascript/v1/classes/private-and-protected` },
      { label: `Class checking: instanceof`, path: `/javascript/v1/classes/class-checking` },
      { label: `Extending built-in classes`, path: `/javascript/v1/classes/extending-built` },
    ],
    metaTitle: `JavaScript Mixins Explained With Examples | Learnbyte`,
    metaDescription: `Learn JavaScript mixins: Object.assign mixins, class-factory mixins with extends, super in mixins, conflict handling and when composition is better.`,
    keywords: [`javascript mixins`, `class mixin`, `object.assign mixin`, `multiple inheritance javascript`, `subclass factory`, `composition vs inheritance`],
    level: `advanced`,
    readTime: 24,
  },
};
