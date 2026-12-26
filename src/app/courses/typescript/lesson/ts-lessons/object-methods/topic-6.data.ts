import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Descriptors, hidden properties and prototypes`,
  level: `advanced`,
  paragraphs: [
    `Behind every property is a small record called a descriptor. It holds the value, or a getter and setter, and three switches: writable, enumerable and configurable. A normal assignment sets all three to true. Object.defineProperty lets you choose, and whatever you leave out is false.`,
    `Enumerable is the switch that the listing methods look at. A property with enumerable set to false exists and can be read, but Object.keys, spread and JSON.stringify pass over it. Libraries use this to attach internal data to your objects without polluting your output.`,
    `For the compiler this is mostly invisible. defineProperty returns the type of the object you passed in, without the new property. You have to declare the property somewhere, or work with a type that already includes it.`
  ],
  analogy: `A theatre has a stage door. It is a door like any other, the staff use it every day, and it is not on the map in the programme.`,
  wrongCode: `const sculpture = { title: "Knot", year: 1971 };
Object.defineProperty(sculpture, "inventoryNo", { value: "S-0419" });
console.log(sculpture.inventoryNo);`,
  compilerError: `index.ts(3,23): error TS2339: Property 'inventoryNo' does not exist on type '{ title: string; year: number; }'.`,
  code: `interface Sculpture {
  title: string;
  year: number;
  inventoryNo?: string;
}

const sculpture: Sculpture = { title: "Knot", year: 1971 };
Object.defineProperty(sculpture, "inventoryNo", { value: "S-0419" });

console.log(sculpture.inventoryNo, Object.keys(sculpture));
console.log(JSON.stringify(sculpture));
console.log(Object.getOwnPropertyDescriptor(sculpture, "inventoryNo"));`,
  compilerResult: `No errors.`,
  output: `S-0419 [ 'title', 'year' ]
{"title":"Knot","year":1971}
{
  value: 'S-0419',
  writable: false,
  enumerable: false,
  configurable: false
}`,
  note: `Console output leaves out such properties too. When a value seems to come from nowhere, look with Object.getOwnPropertyNames, which lists the hidden ones as well.`,
  mistakes: [
    `Using defineProperty where a class with a getter or a private field would do. It is a tool for libraries and polyfills.`,
    `Forgetting that omitted switches are false. The property cannot be changed or deleted afterwards, and in a module the attempt throws.`
  ],
  edgeCases: [
    `Copying with spread or assign reads getters and stores their current value. To copy the accessors themselves, use Object.getOwnPropertyDescriptors together with Object.defineProperties.`
  ],
  subsections: [
    {
      heading: `6.1 Objects without a prototype`,
      level: `advanced`,
      paragraphs: [
        `Object.create makes an object with the prototype you name. Passing null gives an object that inherits nothing, not even toString. As a dictionary for untrusted keys it is clean: every key you find in it was put there.`,
        `The declared return type is any, so annotate the variable. Keep in mind that methods from Object.prototype are missing. A template string that includes such an object throws, for lack of a toString method.`
      ],
      analogy: `A flat rented unfurnished contains only what you carried in. You will never wonder whose lamp that is, but do not expect a chair on the first evening.`,
      wrongCode: `const votes: Record<string, number> = Object.create(null);
votes["constructor"] = 1;
console.log(votes["constructor"], votes["toString"]);
console.log(\`votes: \${votes}\`);`,
      compilerError: `No compiler error. At runtime:
1 undefined
TypeError: Cannot convert object to primitive value`,
      code: `const ordinary: Record<string, number> = {};
const votes: Record<string, number> = Object.create(null);

for (const name of ["toString", "Iris", "Iris"]) {
  votes[name] = (votes[name] ?? 0) + 1;
}

console.log(typeof ordinary["toString"], votes["toString"], votes["Iris"]);
console.log(Object.entries(votes).map(([name, count]) => \`\${name} \${count}\`).join(", "));`,
      compilerResult: `No errors.`,
      output: `function 1 2
toString 1, Iris 2`,
      note: `A Map solves the same problem with better types and a size property. Choose the null prototype when you need an object, for instance to hand it to an API.`
    },
    {
      heading: `6.2 Looking at class instances`,
      level: `advanced`,
      paragraphs: [
        `Object methods show what an instance really consists of. Fields are own properties, so keys lists them, including fields marked private, because that modifier is gone at runtime. Methods and accessors live on the prototype and do not appear. Fields with a hash are not properties at all and stay hidden from every method.`,
        `Object.getPrototypeOf gives you the prototype, typed as any. Comparing it with SomeClass.prototype tells you whether an object was made directly by that class.`
      ],
      analogy: `An X-ray of a suitcase shows everything that is in it, whatever the owner wrote on the customs form. Things the owner carries in his head do not show up.`,
      wrongCode: `class Locker {
  private code = "7741";
  #owner = "R. Haas";
  label = "L-12";
}

const locker = new Locker();
console.log(locker.code);`,
      compilerError: `index.ts(8,20): error TS2341: Property 'code' is private and only accessible within class 'Locker'.`,
      code: `class Locker {
  private code = "7741";
  #owner = "R. Haas";
  label = "L-12";

  describe(): string {
    return \`\${this.label} of \${this.#owner}, code has \${this.code.length} digits\`;
  }
}

const locker = new Locker();
console.log(Object.entries(locker));
console.log(Object.getOwnPropertyNames(Object.getPrototypeOf(locker)));
console.log(Object.getPrototypeOf(locker) === Locker.prototype, locker.describe());`,
      compilerResult: `No errors.`,
      output: `[ [ 'code', '7741' ], [ 'label', 'L-12' ] ]
[ 'constructor', 'describe' ]
true L-12 of R. Haas, code has 4 digits`,
      note: `private keeps other developers out, not the serialiser. If a field must never reach a log or a response, use # or leave it off the object.`
    }
  ]
};
