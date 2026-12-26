import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. this in object literals and ThisType`,
  level: `advanced`,
  paragraphs: [
    `In an object literal the compiler works out this in steps. If a method declares this, that counts. Otherwise, if the literal is written where a type is expected, this has that expected type. If neither is the case, this is the type of the literal itself.`,
    `Sometimes neither fits. Consider a helper that takes an object with data and an object with methods and merges both into one. While you write the methods, the merged object does not exist yet, and this would be only the methods object. For such cases there is the marker ThisType<T>. If the expected type of an object literal contains it, this inside the literal's methods is T.`,
    `ThisType is an empty interface in the library. It has no members and creates nothing. The compiler recognises it by name, and only when noImplicitThis is on.`
  ],
  analogy: `Actors rehearse in an empty room. The director says: "there will be a staircase here". From then on everyone moves as if the staircase stood there, long before it is built.`,
  wrongCode: `interface Definition<Data, Methods> {
  data: Data;
  methods: Methods;
}

declare function define<Data, Methods>(definition: Definition<Data, Methods>): Data & Methods;

define({
  data: { litres: 40 },
  methods: {
    drain(amount: number): void {
      this.litres -= amount;
    },
  },
});`,
  compilerError: `index.ts(12,12): error TS2339: Property 'litres' does not exist on type '{ drain(amount: number): void; }'.`,
  code: `interface Definition<Data, Methods> {
  data: Data;
  methods: Methods & ThisType<Data & Methods>;
}

function define<Data extends object, Methods extends object>(
  definition: Definition<Data, Methods>,
): Data & Methods {
  return Object.assign({}, definition.data, definition.methods);
}

const tank = define({
  data: { litres: 40 },
  methods: {
    drain(amount: number): void {
      this.litres -= amount;
    },
    report(): string {
      return \`\${this.litres} l left\`;
    },
  },
});

tank.drain(15);
console.log(tank.report(), tank.litres);`,
  compilerResult: `No errors.`,
  output: `25 l left 25`,
  note: `ThisType makes a promise to the methods. define has to keep it by really merging the two objects, and the compiler does not check that part.`,
  mistakes: [
    `Expecting ThisType to change anything at runtime. It is a hint for the checker.`,
    `Writing the methods in such a literal as arrow functions. They do not receive the merged object.`
  ],
  edgeCases: [
    `If methods call each other through this and have no return annotations, inference can become circular and give TS7023. Annotate the return types, as above.`
  ],
  subsections: [
    {
      heading: `5.1 Object literals with a known type`,
      level: `intermediate`,
      paragraphs: [
        `If you annotate a constant with an interface, this in its methods is that interface. Extra helper properties in the literal are not allowed then, and through this you see only what the interface lists. Leaving out the annotation gives you the full literal type.`,
        `Both are sensible. The annotation is for objects that fulfil a contract. For a private, self-contained object the inferred type is more convenient.`
      ],
      analogy: `On stage you are your role. Among friends you are everything you are.`,
      wrongCode: `interface Lock {
  locked: boolean;
  toggle(): boolean;
}

const gate: Lock = {
  locked: true,
  toggle() {
    this.uses += 1;
    return (this.locked = !this.locked);
  },
};`,
      compilerError: `index.ts(9,10): error TS2339: Property 'uses' does not exist on type 'Lock'.`,
      code: `interface Lock {
  locked: boolean;
  toggle(): boolean;
}

const gate = {
  locked: true,
  uses: 0,
  toggle(): boolean {
    this.uses += 1;
    return (this.locked = !this.locked);
  },
};

const operate = (lock: Lock): string => (lock.toggle() ? "locked" : "open");
console.log(operate(gate), operate(gate), gate.uses);`,
      compilerResult: `No errors.`,
      output: `open locked 2`,
      note: `gate is not annotated and still fits Lock when it is passed to operate. The shape decides.`
    },
    {
      heading: `5.2 Generic functions that return this object`,
      level: `advanced`,
      paragraphs: [
        `A shared function can have a type parameter for its object: function tag<Self extends { tags: string[] }>(this: Self, ...): Self. It accepts every object with tags and returns it with its complete type. Chained calls then keep properties the function has never heard of.`,
        `Compare a function that declares this: Tagged and returns Tagged. After the first call, everything except tags is lost from the type.`
      ],
      analogy: `A cloakroom that hands you back "a coat" is less useful than one that hands you back your coat, with the keys still in the pocket.`,
      wrongCode: `interface Tagged {
  tags: string[];
}

function tag(this: Tagged, name: string): Tagged {
  this.tags.push(name);
  return this;
}

const photo = { file: "fjord.jpg", tags: [], tag };
console.log(photo.tag("travel").file);`,
      compilerError: `index.ts(11,33): error TS2339: Property 'file' does not exist on type 'Tagged'.`,
      code: `interface Tagged {
  tags: string[];
}

function tag<Self extends Tagged>(this: Self, name: string): Self {
  this.tags.push(name);
  return this;
}

const photo = { file: "fjord.jpg", tags: [] as string[], tag };
const recording = { seconds: 95, tags: ["draft"], tag };

console.log(photo.tag("travel").tag("norway").file, photo.tags);
console.log(recording.tag("interview").seconds + 5);`,
      compilerResult: `No errors.`,
      output: `fjord.jpg [ 'travel', 'norway' ]
100`,
      note: `Self is inferred from the object in front of the dot. You never write it yourself at the call.`
    }
  ]
};
