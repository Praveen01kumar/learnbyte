import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Returning unknown`,
  level: `intermediate`,
  paragraphs: [
    `A return type is a promise to the caller. If you do not know what comes out, the honest promise is unknown. Everyone who uses the result has to take a look at it, and they find that out from the compiler and not from a customer.`,
    `The standard library was written before unknown existed, and several of its functions return any: JSON.parse, response.json() and a few more. A wrapper of one line changes that. Use it everywhere in place of the original, and any has lost its main entrance to your code.`,
    `Do not overdo it. If your function knows the type, state it. A calculation that returns unknown only passes work on to others.`
  ],
  analogy: `A courier who does not know what is in the parcel says "I do not know". That is more useful than "books, I suppose", because now you open it before you put it on the bookshelf.`,
  wrongCode: `function parseJson(text: string): unknown {
  return JSON.parse(text);
}

const recipe = parseJson('{"minutes":35}');
console.log(recipe.minutes + 5);`,
  compilerError: `index.ts(6,13): error TS18046: 'recipe' is of type 'unknown'.`,
  code: `function parseJson(text: string): unknown {
  return JSON.parse(text);
}

function minutesOf(value: unknown): number {
  if (typeof value === "object" && value !== null && "minutes" in value) {
    const { minutes } = value;
    if (typeof minutes === "number") return minutes;
  }
  throw new Error("No cooking time given");
}

console.log(minutesOf(parseJson('{"minutes":35}')) + 5);
try {
  minutesOf(parseJson('{"minutes":"long"}'));
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
  compilerResult: `No errors.`,
  output: `40
No cooking time given`,
  note: `Assigning any to a constant annotated with unknown has the same effect for a single use: const data: unknown = JSON.parse(text).`,
  mistakes: [
    `Leaving out the return type of a wrapper around JSON.parse. any is inferred, and the wrapper has achieved nothing.`,
    `Returning unknown from a function whose body clearly produces a string.`
  ],
  edgeCases: [
    `JSON.parse can also throw. An unknown return type says nothing about that, see the section on safe parse wrappers.`
  ],
  subsections: [
    {
      heading: `3.1 The type parameter that promises too much`,
      level: `advanced`,
      paragraphs: [
        `You will often see parse<T>(text: string): T, called as parse<Recipe>(text). It reads well and is an assertion in disguise. T appears only in the return type, so nothing in the function can check it, and the caller chooses freely what the compiler shall believe.`,
        `A type parameter should connect at least two things. Give the function a second argument that knows the type, for example a check that turns unknown into T. Then T is inferred from something that exists at runtime.`
      ],
      analogy: `A hotel in which the guest writes his own star rating on the certificate. The paper is genuine, the content is a wish.`,
      wrongCode: `function parseAs<T>(text: string): T {
  return JSON.parse(text);
}

interface Hike {
  km: number;
}

const hike = parseAs<Hike>('{"kilometres":12}');
console.log(hike.km.toFixed(1));`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'toFixed')`,
      code: `type Check<T> = (value: unknown) => T;

function parseWith<T>(text: string, check: Check<T>): T {
  return check(JSON.parse(text));
}

const toHike: Check<{ km: number }> = (value) => {
  if (typeof value === "object" && value !== null && "km" in value && typeof value.km === "number") {
    return { km: value.km };
  }
  throw new Error("A hike needs a number called km");
};

console.log(parseWith('{"km":12}', toHike).km.toFixed(1));
try {
  parseWith('{"kilometres":12}', toHike);
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `12.0
A hike needs a number called km`,
      note: `When you review an API, look for type parameters that occur only once. They are nearly always assertions that somebody dressed up.`
    },
    {
      heading: `3.2 Storing values of different types`,
      level: `intermediate`,
      paragraphs: [
        `A registry, a session or a key-value store holds values of many types under string keys. What should get return? With any everybody may misuse it, with a type parameter everybody may dream something up. unknown plus a checking accessor is the version that holds.`,
        `You keep one general get and add a few narrow readers, one for each type you need.`
      ],
      analogy: `The cloakroom hands over whatever hangs on hook 12. Whether it is your coat is something you check before you walk home in it.`,
      wrongCode: `class Session {
  private readonly data = new Map<string, unknown>();
  get(key: string): unknown {
    return this.data.get(key);
  }
}

const visits: number = new Session().get("visits");`,
      compilerError: `index.ts(8,7): error TS2322: Type 'unknown' is not assignable to type 'number'.`,
      code: `class Session {
  private readonly data = new Map<string, unknown>();

  set(key: string, value: unknown): this {
    this.data.set(key, value);
    return this;
  }
  getNumber(key: string, fallback: number): number {
    const value = this.data.get(key);
    return typeof value === "number" ? value : fallback;
  }
  getText(key: string, fallback: string): string {
    const value = this.data.get(key);
    return typeof value === "string" ? value : fallback;
  }
}

const session = new Session().set("visits", 3).set("theme", "dusk");
console.log(session.getNumber("visits", 0) + 1);
console.log(session.getText("theme", "plain"), session.getNumber("theme", 0));`,
      compilerResult: `No errors.`,
      output: `4
dusk 0`,
      note: `If the keys are known in advance, an interface with a property for each key is better still. unknown is for open sets of keys.`
    }
  ]
};
