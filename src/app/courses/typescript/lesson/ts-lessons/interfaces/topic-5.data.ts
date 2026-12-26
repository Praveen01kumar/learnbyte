import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Generic interfaces`,
  level: `intermediate`,
  paragraphs: [
    `Some contracts are the same for many kinds of data. A cache stores things and gives them back, no matter whether the things are images or exchange rates. Instead of writing ImageCache and RateCache, you give the interface a type parameter in angle brackets and use it wherever the kind of data matters.`,
    `An interface with a parameter is a template for types. Cache by itself is not usable as a type, and leaving the argument out is TS2314. Write Cache<string> and the compiler fills in string for T in every member. Two different arguments give two different types, which are then compared member by member like any others.`,
    `A type parameter is worth having when it links at least two places. In a cache it links what you put in with what comes out. If the letter appears once, it is decoration.`
  ],
  analogy: `A shipping container has a standard shape for everything from bananas to bicycles. The label on the door says which it is, and that label is what the crane driver and the receiver both rely on.`,
  wrongCode: `interface Cache<T> {
  put(key: string, value: T): void;
  take(key: string): T | undefined;
}

function warmUp(cache: Cache): void {
  cache.put("start", 1);
}`,
  compilerError: `index.ts(6,24): error TS2314: Generic type 'Cache<T>' requires 1 type argument(s).`,
  code: `interface Cache<T> {
  put(key: string, value: T): void;
  take(key: string): T | undefined;
}

function createCache<T>(limit: number): Cache<T> {
  const entries = new Map<string, T>();
  return {
    put(key, value) {
      if (entries.size >= limit) entries.delete([...entries.keys()][0]);
      entries.set(key, value);
    },
    take: (key) => entries.get(key),
  };
}

const rates = createCache<number>(2);
rates.put("SEK", 0.09);
rates.put("CHF", 1.05);
rates.put("PLN", 0.23);
console.log(rates.take("SEK"), rates.take("PLN")?.toFixed(3));`,
  compilerResult: `No errors.`,
  output: `undefined 0.230`,
  note: `In a class you decide whether to keep the parameter open, class MemoryCache<T> implements Cache<T>, or to fix it, class RateCache implements Cache<number>. Both are fine.`,
  mistakes: [
    `Declaring a parameter that no member uses. Interfaces are compared by members, so Tag<string> and Tag<number> would be interchangeable.`,
    `Reaching for a generic interface when only one data type exists. Add the parameter when the second one arrives.`
  ],
  edgeCases: [
    `Parameters can have defaults and constraints. Generic parameter defaults and generic constraints each have a lesson.`
  ],
  subsections: [
    {
      heading: `5.1 Where the type parameter goes`,
      level: `intermediate`,
      paragraphs: [
        `You can put the parameter on the interface or on one of its methods, and the meaning changes. On the interface, whoever creates or names the object picks the type once. On the method, every call picks again.`,
        `Choose by asking who knows the type. A mailbox for one kind of message knows it up front. A formatter that must handle anything finds out at each call.`
      ],
      analogy: `A stamp card for coffee is tied to coffee from the moment you get it. A gift voucher is tied to nothing until you stand at the till with something in your hand.`,
      wrongCode: `interface Converter<In> {
  convert(input: In): string;
}

const priceText: Converter<number> = {
  convert: (input) => \`\${input.toFixed(2)} EUR\`,
};
priceText.convert("12");`,
      compilerError: `index.ts(8,19): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `interface Converter<In> {
  convert(input: In): string;
}
interface Picker {
  last<Item>(items: Item[]): Item | undefined;
}

const priceText: Converter<number> = {
  convert: (input) => \`\${input.toFixed(2)} EUR\`,
};
const picker: Picker = {
  last: (items) => items[items.length - 1],
};

console.log(priceText.convert(12));
console.log(picker.last([3, 8, 5]));
console.log(picker.last(["oak", "elm"])?.toUpperCase());`,
      compilerResult: `No errors.`,
      output: `12.00 EUR
5
ELM`,
      note: `If you find yourself writing the interface argument as a union of everything, the parameter probably belongs on the method.`
    },
    {
      heading: `5.2 A generic contract implemented by a class`,
      level: `advanced`,
      paragraphs: [
        `Combining generics with implements gives you storage or messaging contracts that are written once and fulfilled several times. The interface can also constrain its parameter, for instance to things that have an id, so implementations may rely on that member.`,
        `Read the class header from left to right. The first T declares a parameter for the class, the second passes it on to the interface. Forgetting the first one is a common slip, and the compiler then reports that it cannot find the name T.`
      ],
      analogy: `A franchise contract is the same document for every branch. Each branch fills in its own town, and head office can still rely on every branch having a street address.`,
      wrongCode: `interface Shelf<T extends { id: number }> {
  place(item: T): void;
  find(id: number): T | undefined;
}

class ArrayShelf implements Shelf<T> {
  private items: T[] = [];
  place(item: T): void { this.items.push(item); }
  find(id: number): T | undefined { return this.items.find((item) => item.id === id); }
}`,
      compilerError: `index.ts(6,35): error TS2304: Cannot find name 'T'.
index.ts(7,18): error TS2304: Cannot find name 'T'.
index.ts(8,15): error TS2304: Cannot find name 'T'.
index.ts(9,21): error TS2304: Cannot find name 'T'.`,
      code: `interface Shelf<T extends { id: number }> {
  place(item: T): void;
  find(id: number): T | undefined;
}

class ArrayShelf<T extends { id: number }> implements Shelf<T> {
  private readonly items: T[] = [];
  place(item: T): void {
    this.items.push(item);
  }
  find(id: number): T | undefined {
    return this.items.find((item) => item.id === id);
  }
}

interface Vinyl {
  id: number;
  album: string;
}

const records: Shelf<Vinyl> = new ArrayShelf<Vinyl>();
records.place({ id: 7, album: "Blue Hours" });
records.place({ id: 9, album: "Tin Roof" });
console.log(records.find(9)?.album);
console.log(records.find(1)?.album ?? "not on the shelf");`,
      compilerResult: `No errors.`,
      output: `Tin Roof
not on the shelf`,
      note: `The constraint has to be repeated on the class. Without it T could be anything, and TypeScript would refuse to pass it to Shelf.`
    }
  ]
};
