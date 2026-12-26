import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Guards as methods`,
  level: `advanced`,
  paragraphs: [
    `A method can narrow the object it belongs to. The return type is then this is Something. Inside the class you write a normal check, and callers write if (upload.isFinished()) and find a property that was optional before to be present now.`,
    `It is useful for objects that pass through stages where some fields are only filled later. The type following is is usually an intersection of this with the properties that are now certain.`,
    `Use it sparingly. If an object has many stages, a union with a tag shows them more clearly than a class with five guard methods.`
  ],
  analogy: `A parcel locker shows a green light when your parcel is inside. The light belongs to the locker itself, and seeing it you know that opening the door is worthwhile.`,
  wrongCode: `class Upload {
  url?: string;
  isFinished(): boolean {
    return this.url !== undefined;
  }
}

function share(upload: Upload): string {
  return upload.isFinished() ? upload.url.toUpperCase() : "still uploading";
}`,
  compilerError: `index.ts(9,32): error TS18048: 'upload.url' is possibly 'undefined'.`,
  code: `class Upload {
  url?: string;
  constructor(readonly fileName: string) {}

  isFinished(): this is this & { url: string } {
    return this.url !== undefined;
  }
}

function share(upload: Upload): string {
  return upload.isFinished() ? \`\${upload.fileName} at \${upload.url.toLowerCase()}\` : \`\${upload.fileName} still uploading\`;
}

const upload = new Upload("map.pdf");
console.log(share(upload));
upload.url = "FILES.example.org/9";
console.log(share(upload));`,
  compilerResult: `No errors.`,
  output: `map.pdf still uploading
map.pdf at files.example.org/9`,
  note: `The narrowing belongs to the variable, not to the object. Another reference to the same upload has to ask for itself.`,
  mistakes: [
    `Using a method guard on data from JSON. Plain objects have no methods.`,
    `Changing the state after the check. The compiler keeps believing the old answer.`
  ],
  edgeCases: [
    `Two classes with the same public shape are interchangeable for the compiler, so this is Subclass narrows by shape as usual.`
  ],
  subsections: [
    {
      heading: `5.1 Methods that assert something about this`,
      level: `advanced`,
      paragraphs: [
        `The throwing form exists for methods too: asserts this is Something. It fits objects that must be opened or configured before use. Call the assertion first in each method and the rest of the body can rely on the state.`,
        `The variable you call it on needs an explicit type, for the reason you saw with TS2775. Inside a class, this always qualifies.`
      ],
      analogy: `Before each dive the instructor looks at the pressure gauge. With an empty tank the dive is over before it begins, and under water nobody discusses it again.`,
      wrongCode: `class Archive {
  private handle: string | null = null;
  open(name: string): void {
    this.handle = name;
  }
  read(): string {
    return this.handle.toUpperCase();
  }
}`,
      compilerError: `index.ts(7,12): error TS2531: Object is possibly 'null'.`,
      code: `class Archive {
  handle: string | null = null;

  open(name: string): void {
    this.handle = name;
  }
  assertOpen(): asserts this is this & { handle: string } {
    if (this.handle === null) throw new Error("open the archive first");
  }
  read(): string {
    this.assertOpen();
    return \`reading \${this.handle.toUpperCase()}\`;
  }
}

const archive = new Archive();
try {
  archive.read();
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}
archive.open("letters");
console.log(archive.read());`,
      compilerResult: `No errors.`,
      output: `open the archive first
reading LETTERS`,
      note: `Private members do not work well in such an intersection, which is why handle is public here. Often a constructor or factory that returns only open archives is the simpler design.`
    },
    {
      heading: `5.2 Guards that check for a key`,
      level: `intermediate`,
      paragraphs: [
        `Record types and configuration objects often need a guard with two parameters: the object and the key. The predicate refers to one of them. key is keyof typeof table narrows the key, and afterwards the lookup is safe.`,
        `You narrow the key here and not the object, because the object is fixed while the key comes from a user.`
      ],
      analogy: `At a vending machine you type a number. The machine does not change its contents for you. It checks whether your number belongs to a slot it has.`,
      wrongCode: `const prices = { tea: 2, soup: 4 };

function priceOf(product: string): number {
  return product in prices ? prices[product] : 0;
}`,
      compilerError: `index.ts(4,30): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ tea: number; soup: number; }'.
  No index signature with a parameter of type 'string' was found on type '{ tea: number; soup: number; }'.`,
      code: `const prices = { tea: 2, soup: 4 };

function isProduct(key: string): key is keyof typeof prices {
  return Object.hasOwn(prices, key);
}

function priceOf(product: string): string {
  return isProduct(product) ? \`\${product} costs \${prices[product]}\` : \`no \${product} today\`;
}

console.log(priceOf("soup"));
console.log(priceOf("coffee"));
console.log(priceOf("toString"));`,
      compilerResult: `No errors.`,
      output: `soup costs 4
no coffee today
no toString today`,
      note: `Object.hasOwn ignores inherited names. With the in operator, "toString" would have passed.`
    }
  ]
};
