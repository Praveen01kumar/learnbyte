// Classes in TypeScript: access modifiers, abstract classes and `implements`, via a bank wallet.

interface Auditable {
  auditTrail(): string[];
}

// An abstract class cannot be instantiated; it forces subclasses to fill in the gaps.
abstract class Wallet implements Auditable {
  // `readonly` fields can only be assigned in the constructor.
  readonly owner: string;
  // `private` is checked by the compiler only. `#secret` below is private at runtime too.
  private history: string[] = [];
  // `protected` is visible in subclasses but not outside.
  protected balance = 0;
  #pin: string;

  constructor(owner: string, pin: string) {
    this.owner = owner;
    this.#pin = pin;
  }

  deposit(amount: number): this {
    if (amount <= 0) throw new RangeError('Deposit must be positive');
    this.balance += amount;
    this.record(`deposit ${amount}`);
    return this; // returning `this` allows chaining
  }

  withdraw(amount: number, pin: string): this {
    if (pin !== this.#pin) throw new Error('Wrong PIN');
    if (amount > this.availableToSpend()) throw new Error(`Insufficient funds: ${this.availableToSpend()} available`);
    this.balance -= amount;
    this.record(`withdraw ${amount}`);
    return this;
  }

  // Subclasses decide how much of the balance can actually be spent.
  protected abstract availableToSpend(): number;

  get summary(): string {
    return `${this.owner}: ${this.balance}`;
  }

  auditTrail(): string[] {
    return [...this.history];
  }

  protected record(entry: string): void {
    this.history.push(entry);
  }
}

class SavingsWallet extends Wallet {
  protected availableToSpend(): number {
    return this.balance; // allowed: protected member of the base class
  }
}

class OverdraftWallet extends Wallet {
  // Parameter properties declare and assign a field in one go.
  constructor(owner: string, pin: string, private readonly overdraftLimit: number) {
    super(owner, pin);
  }
  protected availableToSpend(): number {
    return this.balance + this.overdraftLimit;
  }
}

const savings = new SavingsWallet('Meena', '4321');
savings.deposit(500).deposit(250).withdraw(300, '4321');
console.log(savings.summary);

const overdraft = new OverdraftWallet('Arjun', '1111', 200);
overdraft.deposit(100).withdraw(250, '1111');
console.log(overdraft.summary);

try {
  savings.withdraw(5000, '4321');
} catch (e) {
  console.log((e as Error).message);
}
try {
  savings.withdraw(10, '0000');
} catch (e) {
  console.log((e as Error).message);
}

console.log(overdraft.auditTrail());
console.log(savings instanceof Wallet, savings instanceof OverdraftWallet);

// These lines would not compile (uncomment one to see the message):
// savings.balance = 1;          // TS2445: 'balance' is protected
// new Wallet('x', '1');         // TS2511: Cannot create an instance of an abstract class
// savings.owner = 'someone';    // TS2540: 'owner' is a read-only property

// Pitfall: `private` disappears after compilation, so plain JavaScript callers (or
// `savings['history']`) can still reach it. Use #private when you need real privacy.
console.log('Own keys:', Object.keys(savings));

/*
Expected output:
Meena: 450
Arjun: -150
Insufficient funds: 450 available
Wrong PIN
[ 'deposit 100', 'withdraw 250' ]
true false
Own keys: [ 'owner', 'history', 'balance' ]
*/

export {};
