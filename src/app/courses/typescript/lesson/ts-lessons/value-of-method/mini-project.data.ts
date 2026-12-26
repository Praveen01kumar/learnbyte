import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Coin jar with safe amounts`,
  description: [
    `The coin jar puts the ideas to work. Instances of the Coins class hold whole cents, compare with < and >, print themselves properly and refuse to mix currencies. Input arrives from three sources: primitives, wrapper objects from an imagined old library, and other Coins objects. One function accepts all of them and unwraps with valueOf at the border.`,
    `Note the parameter type of Coins.of. The union names exactly what may come in, and the checks for whole, non-negative cents happen once. From then on every object in the program is known to be valid.`
  ],
  code: `type Currency = "EUR" | "SEK";

class Coins<C extends Currency> {
  private constructor(readonly currency: C, private readonly cents: number) {}

  static of<C extends Currency>(currency: C, cents: Number | Coins<C>): Coins<C> {
    const raw = cents.valueOf();
    if (!Number.isSafeInteger(raw) || raw < 0) {
      throw new RangeError(\`\${raw} is not a whole number of cents\`);
    }
    return new Coins(currency, raw);
  }

  plus(other: Coins<C>): Coins<C> {
    return new Coins(this.currency, this.cents + other.cents);
  }

  equals(other: Coins<C>): boolean {
    return this.cents === other.cents;
  }

  valueOf(): number {
    return this.cents;
  }

  toString(): string {
    return \`\${(this.cents / 100).toFixed(2)} \${this.currency}\`;
  }
}

class CoinJar<C extends Currency> {
  private readonly deposits: Coins<C>[] = [];

  constructor(private readonly currency: C, private readonly goal: Coins<C>) {}

  drop(amount: Number | Coins<C>): string {
    try {
      this.deposits.push(Coins.of(this.currency, amount));
      return \`now \${this.total()}\`;
    } catch (error) {
      return error instanceof RangeError ? \`refused: \${error.message}\` : "refused";
    }
  }

  total(): Coins<C> {
    return this.deposits.reduce((sum, coins) => sum.plus(coins), Coins.of(this.currency, 0));
  }

  largest(): Coins<C> | undefined {
    return this.deposits.reduce<Coins<C> | undefined>(
      (best, coins) => (best === undefined || coins > best ? coins : best),
      undefined,
    );
  }

  goalReached(): boolean {
    return this.total() >= this.goal;
  }
}

const jar = new CoinJar("EUR", Coins.of("EUR", 1000));
console.log(jar.drop(250));
console.log(jar.drop(new Number(120)));
console.log(jar.drop(Coins.of("EUR", 700)));
console.log(jar.drop(0.5));
console.log(\`largest \${jar.largest()}, goal reached: \${jar.goalReached()}\`);
console.log(jar.total().equals(Coins.of("EUR", 1070)));`,
  compilerResult: `No errors.`,
  output: `now 2.50 EUR
now 3.70 EUR
now 10.70 EUR
refused: 0.5 is not a whole number of cents
largest 7.00 EUR, goal reached: true
true`
};
