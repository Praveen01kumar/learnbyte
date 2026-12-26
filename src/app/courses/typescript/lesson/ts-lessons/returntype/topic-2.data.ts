import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. One source for the shape of your data`,
  level: `beginner`,
  paragraphs: [
    `The strongest use of ReturnType is with functions that create data: factories, parsers, functions that build an initial state. They contain the full truth about the shape. If you also write an interface, you have two descriptions to keep equal. By deriving the type you keep one.`,
    `Picture a function createCart() that returns the empty cart. Everything that handles a cart takes ReturnType<typeof createCart>. Add a field for a voucher and it is there everywhere, and code that builds carts by hand is flagged.`,
    `One weakness needs attention. Inference only knows what it sees. An empty array becomes never[] in the extracted type, and a field that starts as undefined is typed undefined forever. In such places you help with an annotation or an assertion inside the factory.`
  ],
  analogy: `A stencil gives every sign on a building the same letters. If you cut a new letter into the stencil, you do not repaint the old signs from memory.`,
  wrongCode: `function createCart() {
  return { items: [], total: 0 };
}

const cart: ReturnType<typeof createCart> = createCart();
cart.items.push("lamp");`,
  compilerError: `index.ts(6,17): error TS2345: Argument of type 'string' is not assignable to parameter of type 'never'.`,
  code: `interface CartItem {
  name: string;
  price: number;
}

function createCart(owner: string) {
  return { owner, items: [] as CartItem[], voucher: undefined as string | undefined };
}
type Cart = ReturnType<typeof createCart>;

function add(cart: Cart, item: CartItem): Cart {
  return { ...cart, items: [...cart.items, item] };
}

const cart = add(add(createCart("Sina"), { name: "lamp", price: 39 }), { name: "rug", price: 85 });
console.log(cart.owner, cart.items.length, cart.voucher ?? "no voucher");
console.log(cart.items.reduce((sum, item) => sum + item.price, 0));`,
  compilerResult: `No errors.`,
  output: `Sina 2 no voucher
124`,
  note: `An assertion on an empty array is safe, because an empty array fits any element type. The wrong version shows what you get without it: nothing can be pushed.`,
  mistakes: [
    `Leaving empty arrays and undefined fields to inference and then fighting never[] all over the program.`,
    `Annotating the factory with an interface and still deriving with ReturnType. Then you can use the interface directly.`
  ],
  edgeCases: [
    `Renaming a property with your editor also works through ReturnType, since the property has a single declaration in the factory.`
  ],
  subsections: [
    {
      heading: `2.1 Functions stored in an object`,
      level: `intermediate`,
      paragraphs: [
        `Selectors, formatters or validators often live together in one object. The type of a single one is typeof formatters["price"], and ReturnType of that gives its result. With a mapped type you get the results of all of them at once, keyed by name.`,
        `A mapped type over functions is worth memorising. It appears in store libraries, form libraries and dependency containers.`
      ],
      analogy: `In a kitchen each station produces one thing: soup, fish, dessert. The tray that goes to the table has a place for each station's output, and the places are labelled with the names of the stations.`,
      wrongCode: `const probes = {
  humidity: () => 0.61,
  sky: () => "overcast",
};

type Readings = { [K in keyof typeof probes]: ReturnType<(typeof probes)[K]> };

const now: Readings = { humidity: "61%", sky: "overcast" };`,
      compilerError: `index.ts(8,25): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `const probes = {
  humidity: () => 0.61,
  sky: () => "overcast",
  wind: () => ({ from: "NW", knots: 14 }),
};

type Results<T extends Record<string, () => unknown>> = {
  [K in keyof T]: ReturnType<T[K]>;
};

function collect<T extends Record<string, () => unknown>>(sources: T): Results<T> {
  const pairs = Object.entries(sources).map(([name, read]) => [name, read()]);
  return Object.fromEntries(pairs) as Results<T>;
}

const now = collect(probes);
console.log(now.sky, now.humidity * 100, now.wind.knots);`,
      compilerResult: `No errors.`,
      output: `overcast 61 14`,
      note: `unknown stands in the constraint here because collect accepts functions with any result. The results themselves keep their exact types through ReturnType<T[K]>.`
    },
    {
      heading: `2.2 Methods of classes and interfaces`,
      level: `intermediate`,
      paragraphs: [
        `For a method, index into the type: Repository["find"] is the type of the method, and ReturnType<Repository["find"]> its result. No typeof here, because Repository in a type position is a type already. For a static method you do need typeof, since it lives on the class: ReturnType<typeof Repository.open>.`,
        `Optional methods include undefined in their type, and undefined is not a function. Wrap them in NonNullable first or you get TS2344.`
      ],
      analogy: `You can ask "what does the front desk of this hotel hand out?" without staying there. Which hotel you mean decides the answer, not which guest you are.`,
      wrongCode: `interface Plugin {
  name: string;
  render?(width: number): { lines: string[] };
}

type Rendered = ReturnType<Plugin["render"]>;`,
      compilerError: `index.ts(6,28): error TS2344: Type '((width: number) => { lines: string[]; }) | undefined' does not satisfy the constraint '(...args: any) => any'.
  Type 'undefined' is not assignable to type '(...args: any) => any'.`,
      code: `interface Plugin {
  name: string;
  render?(width: number): { lines: string[] };
}

type Rendered = ReturnType<NonNullable<Plugin["render"]>>;

function show(name: string, output: Rendered): string {
  return \`\${name}\\n\${output.lines.map((line) => "| " + line).join("\\n")}\`;
}

const banner: Plugin = {
  name: "banner",
  render: (width) => ({ lines: ["=".repeat(width), "SALE".padStart(width)] }),
};
console.log(show(banner.name, banner.render?.(12) ?? { lines: [] }));`,
      compilerResult: `No errors.`,
      output: `banner
| ============
|         SALE`,
      note: `If you use Plugin["render"] in several places, give the function type its own alias. Two short names beat one long expression.`
    }
  ]
};
