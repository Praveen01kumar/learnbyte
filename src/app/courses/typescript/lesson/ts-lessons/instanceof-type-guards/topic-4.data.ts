import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Shape says yes, instanceof says no`,
  level: `intermediate`,
  paragraphs: [
    `TypeScript compares types by shape. instanceof compares origins. Most of the time the two agree and you never notice that they are different questions. When they disagree, the compiler has let in an object that your runtime check then rejects.`,
    `A function whose parameter is typed as the class Coordinate accepts any object with the same public members, including a literal. Inside, value instanceof Coordinate is false for it. TypeScript, though, thinks the else branch is impossible, since the whole type was used up, and gives the variable the type never there. Code in that branch may still run.`,
    `You prevent the disagreement by making the class impossible to imitate. One private member is enough. From then on, only instances made by the class are accepted, and shape and origin say the same thing.`
  ],
  analogy: `The door policy says "wear a blue jacket", while the guard inside asks for the staff card. Visitors in blue jackets get through the door and then stand in the hallway, where nobody expected them.`,
  wrongCode: `class Coordinate {
  constructor(readonly lat: number, readonly lon: number) {}
}

function hemisphere(place: Coordinate): string {
  if (place instanceof Coordinate) {
    return place.lat >= 0 ? "north" : "south";
  }
  return "this line can never run";
}

console.log(hemisphere({ lat: -33.9, lon: 18.4 }));`,
  compilerError: `No compiler error. At runtime:
this line can never run`,
  code: `class Coordinate {
  readonly #checked = true;
  constructor(readonly lat: number, readonly lon: number) {}

  static from(raw: { lat: number; lon: number }): Coordinate {
    return new Coordinate(raw.lat, raw.lon);
  }

  hemisphere(): string {
    return this.#checked && this.lat >= 0 ? "north" : "south";
  }
}

const capeTown = Coordinate.from({ lat: -33.9, lon: 18.4 });
console.log(capeTown.hemisphere(), capeTown instanceof Coordinate);`,
  compilerResult: `No errors.`,
  output: `south true`,
  note: `With the private field in place, passing the literal directly to a Coordinate parameter becomes a compile error that mentions the missing #checked property.`,
  mistakes: [
    `Treating the never branch as unreachable. It is unreachable for the type system, not for the program.`,
    `Adding instanceof checks to functions that only read two properties. If the shape is all you need, the shape is all you should ask for.`
  ],
  edgeCases: [
    `Object.create(Coordinate.prototype) passes the instanceof test although the constructor never ran and no field was set.`
  ],
  subsections: [
    {
      heading: `4.1 Data from JSON has lost its class`,
      level: `intermediate`,
      paragraphs: [
        `JSON.stringify writes the properties and drops the prototype. JSON.parse builds plain objects. A class instance that travels through a file, local storage or an HTTP response comes back without its methods and fails instanceof.`,
        `Asserting the type hides this until the first method call. The fix is to rebuild the instance explicitly, usually in a static method that takes the plain data.`
      ],
      analogy: `You send a photograph of your watch to a friend. It shows the right time and the scratch on the glass. It does not tick.`,
      wrongCode: `class Playlist {
  constructor(readonly tracks: string[]) {}
  count(): number {
    return this.tracks.length;
  }
}

const saved = JSON.stringify(new Playlist(["Rain", "Harbour"]));
const loaded = JSON.parse(saved) as Playlist;
console.log(loaded instanceof Playlist, loaded.tracks.length);
console.log(loaded.count());`,
      compilerError: `No compiler error. At runtime:
false 2
TypeError: loaded.count is not a function`,
      code: `class Playlist {
  constructor(readonly tracks: string[]) {}
  count(): number {
    return this.tracks.length;
  }
  static fromJson(text: string): Playlist {
    const data: unknown = JSON.parse(text);
    if (typeof data === "object" && data !== null && "tracks" in data && Array.isArray(data.tracks)) {
      return new Playlist(data.tracks.map(String));
    }
    throw new Error("not a saved playlist");
  }
}

const restored = Playlist.fromJson(JSON.stringify(new Playlist(["Rain", "Harbour"])));
console.log(restored instanceof Playlist, restored.count());`,
      compilerResult: `No errors.`,
      output: `true 2`,
      note: `The browser's structuredClone and postMessage also drop the prototype of your own classes, although they keep Date, Map and Set intact.`
    },
    {
      heading: `4.2 Two copies of the same class`,
      level: `advanced`,
      paragraphs: [
        `An object is an instance of one particular constructor, identified by the object in memory and not by its name. If the same source file is loaded twice, there are two constructors, and instances of one fail the test for the other. That happens when two versions of a package sit in node_modules, or when a bundle includes a library a second time.`,
        `Separate realms cause it too. Every iframe, and every context of Node's vm module, has its own Array, Date and Error. The example uses vm to show the effect with nothing but built-ins.`
      ],
      analogy: `Two embassies of the same country each keep their own list of issued passes. A pass from one is genuine, and the other still cannot find it in its list.`,
      wrongCode: `import { runInNewContext } from "node:vm";

const foreign: unknown = runInNewContext("[3, 1, 2]");
console.log(foreign instanceof Array);`,
      compilerError: `No compiler error. At runtime:
false`,
      code: `import { runInNewContext } from "node:vm";

function isErrorLike(value: unknown): value is { name: string; message: string } {
  return (
    typeof value === "object" && value !== null &&
    "name" in value && typeof value.name === "string" &&
    "message" in value && typeof value.message === "string"
  );
}

const foreignList: unknown = runInNewContext("[3, 1, 2]");
const foreignError: unknown = runInNewContext('new RangeError("page 9")');

console.log(Array.isArray(foreignList));
console.log(foreignError instanceof RangeError, isErrorLike(foreignError));
console.log(isErrorLike(foreignError) ? \`\${foreignError.name}: \${foreignError.message}\` : "-");`,
      compilerResult: `No errors.`,
      output: `true
false true
RangeError: page 9`,
      note: `Library authors should not require users to pass instanceof tests. A name or code property on the error works across copies, which is why Node's own errors carry a code.`
    }
  ]
};
