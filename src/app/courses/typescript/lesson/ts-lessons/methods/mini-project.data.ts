import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Search query for a second-hand shop`,
  description: [
    `A small fluent query object searches a list of offers. The conditions are chained with methods that return this, the overloaded sort takes a direction or a comparison function, onEmpty is an optional hook, a generic pick method returns only the requested fields, and a generator makes the query usable in for...of.`,
    `Try the following afterwards. Ask pick for a field that does not exist. Pass query.under as a bare function to another function and call it there. Extend the class with a method and check that chaining still offers it after under.`
  ],
  code: `interface Offer {
  title: string;
  price: number;
  city: string;
}

type Compare = (a: Offer, b: Offer) => number;

class OfferQuery {
  private tests: Array<(offer: Offer) => boolean> = [];
  private compare: Compare = () => 0;

  onEmpty?(): void;

  constructor(private readonly offers: readonly Offer[]) {}

  under(price: number): this {
    this.tests.push((offer) => offer.price < price);
    return this;
  }

  in(city: string): this {
    this.tests.push((offer) => offer.city === city);
    return this;
  }

  sort(direction: "cheapest" | "dearest"): this;
  sort(compare: Compare): this;
  sort(order: "cheapest" | "dearest" | Compare): this {
    if (typeof order === "function") {
      this.compare = order;
    } else {
      const sign = order === "cheapest" ? 1 : -1;
      this.compare = (a, b) => sign * (a.price - b.price);
    }
    return this;
  }

  run(): Offer[] {
    const hits = this.offers.filter((offer) => this.tests.every((test) => test(offer)));
    if (hits.length === 0) {
      this.onEmpty?.();
    }
    return hits.sort(this.compare);
  }

  pick<K extends keyof Offer>(...keys: K[]): Array<Offer[K]>[] {
    return this.run().map((offer) => keys.map((key) => offer[key]));
  }

  *[Symbol.iterator](): Generator<Offer, void, undefined> {
    yield* this.run();
  }
}

const offers: Offer[] = [
  { title: "Desk lamp", price: 18, city: "Gdansk" },
  { title: "Record player", price: 75, city: "Lyon" },
  { title: "Rucksack", price: 30, city: "Gdansk" },
  { title: "Typewriter", price: 60, city: "Gdansk" },
];

console.log(new OfferQuery(offers).in("Gdansk").under(50).sort("dearest").pick("title", "price"));

for (const offer of new OfferQuery(offers).sort((a, b) => a.title.localeCompare(b.title, "en"))) {
  console.log(offer.title);
}

const hopeless = new OfferQuery(offers).in("Lyon").under(10);
hopeless.onEmpty = () => console.log("nothing found, try a higher price");
console.log(hopeless.run().length);`,
  compilerResult: `No errors.`,
  output: `[ [ 'Rucksack', 30 ], [ 'Desk lamp', 18 ] ]
Desk lamp
Record player
Rucksack
Typewriter
nothing found, try a higher price
0`
};
