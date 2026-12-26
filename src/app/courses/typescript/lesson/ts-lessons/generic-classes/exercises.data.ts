import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `A box with a lid`,
    task: `Write a class Box with one type parameter. It starts empty, put(value) fills it and returns the previous content, open() returns the content or undefined. Use one box for strings and show that the previous content comes back.`,
    hint: `Use a private field of type Content | undefined. Since the box starts empty, the type argument has to be written.`,
    solution: `class Box<Content> {
  private content: Content | undefined;

  put(value: Content): Content | undefined {
    const previous = this.content;
    this.content = value;
    return previous;
  }

  open(): Content | undefined {
    return this.content;
  }
}

const giftBox = new Box<string>();
console.log(giftBox.put("scarf"));
console.log(giftBox.put("mug"), giftBox.open());`,
    expectedOutput: `undefined
scarf mug`
  },
  {
    title: `Limited memory`,
    task: `Write RecentItems with a maximum size given to the constructor. visit(item) moves an item to the front or adds it, and drops the oldest item if the limit is exceeded. list returns a readonly array.`,
    hint: `Remove the item from the array first, then put it at the front, then cut the array to size.`,
    solution: `class RecentItems<Item> {
  private items: Item[] = [];

  constructor(private readonly limit: number) {}

  visit(item: Item): this {
    this.items = [item, ...this.items.filter((known) => known !== item)].slice(0, this.limit);
    return this;
  }

  get list(): readonly Item[] {
    return this.items;
  }
}

const pages = new RecentItems<string>(3).visit("/tents").visit("/drills").visit("/tents").visit("/saws").visit("/login");
console.log(pages.list.join(" "));`,
    expectedOutput: `/login /saws /tents`
  },
  {
    title: `A result class with map`,
    task: `Write Maybe<Value> with a private constructor and two static factories, some(value) and none(). Add map(change), which transforms an existing value and leaves an empty one empty, and orElse(fallback).`,
    hint: `none can return Maybe<never>. For map, declare a second type parameter on the method.`,
    solution: `class Maybe<Value> {
  private constructor(private readonly state: { value: Value } | undefined) {}

  static some<Value>(value: Value): Maybe<Value> {
    return new Maybe({ value });
  }

  static none(): Maybe<never> {
    return new Maybe<never>(undefined);
  }

  map<Next>(change: (value: Value) => Next): Maybe<Next> {
    return this.state === undefined ? Maybe.none() : Maybe.some(change(this.state.value));
  }

  orElse<Fallback>(fallback: Fallback): Value | Fallback {
    return this.state === undefined ? fallback : this.state.value;
  }
}

const watts: Maybe<number> = Maybe.some(750);
const unknownWatts: Maybe<number> = Maybe.none();
console.log(watts.map((value) => \`\${value / 1000} kW\`).orElse("n/a"));
console.log(unknownWatts.map((value) => \`\${value / 1000} kW\`).orElse("n/a"));`,
    expectedOutput: `0.75 kW
n/a`
  },
  {
    title: `A registry of classes`,
    task: `Write a class Registry that stores constructors under a name and creates instances with create(name). All registered classes must have a describe method returning a string, and creating an unknown name must throw an error with a helpful message.`,
    hint: `The value type of the map is new () => Item. The condition on Item goes in the class head.`,
    solution: `class Registry<Item extends { describe(): string }> {
  private readonly kinds = new Map<string, new () => Item>();

  register(name: string, Kind: new () => Item): this {
    this.kinds.set(name, Kind);
    return this;
  }

  create(name: string): Item {
    const Kind = this.kinds.get(name);
    if (Kind === undefined) {
      throw new Error(\`Unknown kind "\${name}", known: \${[...this.kinds.keys()].join(", ")}\`);
    }
    return new Kind();
  }
}

class Ladder {
  describe(): string {
    return "a ladder, 3 metres";
  }
}
class Saw {
  describe(): string {
    return "a hand saw";
  }
}

const registry = new Registry<{ describe(): string }>().register("ladder", Ladder).register("saw", Saw);
console.log(registry.create("saw").describe());
try {
  registry.create("crane");
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
    expectedOutput: `a hand saw
Unknown kind "crane", known: ladder, saw`
  }
];
