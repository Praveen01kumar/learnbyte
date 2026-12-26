import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Immutable data patterns in real models`,
  level: `intermediate`,
  paragraphs: [
    `Once data is read-only, the only way to change something is to build a new value. That sounds expensive until you do it a few times and notice how much simpler the code gets. A function that takes a save file and returns a changed save file has no hidden effects, is trivial to test, and cannot surprise a caller who still holds the old one. State libraries and reducers are built on exactly this idea.`,
    `In TypeScript the toolbox is small. The spread operator copies the top level of an object or array, so you spread at every level that changes and share everything else. structuredClone makes a full independent copy when you need one. Readonly modifiers, the readonly array types and DeepReadonly make the compiler refuse any code that tries to mutate by accident. Together they give you a style where the types describe the rules and the runtime just follows them.`,
    `Encapsulation matters too. A class that stores items in a private array and exposes a getter typed readonly Product[] lets callers look but not touch, without copying the array on every access. The type does the protecting, so remember that it is only as strong as the callers' discipline, and copy at the boundary when the data is untrusted.`
  ],
  analogy: `Think of a bank statement. The bank does not erase an old line when you spend money. It adds a new line and prints a fresh balance. You can compare any two statements, and the history is never lost.`,
  wrongCode: `interface Product {
  readonly sku: string;
  readonly title: string;
  readonly price: number;
}

class Catalogue {
  private items: Product[] = [];

  add(product: Product): void {
    this.items.push(product);
  }

  get products(): readonly Product[] {
    return this.items;
  }
}

const catalogue = new Catalogue();
catalogue.products.push({ sku: "X-1", title: "Sneaky Item", price: 1 });`,
  code: `interface Product {
  readonly sku: string;
  readonly title: string;
  readonly price: number;
}

class Catalogue {
  private items: Product[] = [];

  add(product: Product): void {
    this.items.push(product);
  }

  get products(): readonly Product[] {
    return this.items;
  }
}

const catalogue = new Catalogue();
catalogue.add({ sku: "B-100", title: "Atlas of Birds", price: 24 });
catalogue.add({ sku: "G-200", title: "Chess Set", price: 40 });

console.log(catalogue.products.length);
console.log(catalogue.products.map((product) => product.title));`,
  note: `The getter returns the very same array the class uses internally. If a caller casts the type away, the class state changes. Return [...this.items] when you do not trust your callers, and accept the copying cost.`,
  mistakes: [
    `Mutating state "just this once" because copying looks clumsy. One hidden mutation breaks the guarantee everywhere that holds a reference to the same object.`,
    `Spreading only the top level and then mutating a nested object. The copy and the original still share that nested object, so both change.`,
    `Wrapping every type in DeepReadonly by habit. Local variables that are built and discarded inside one function gain nothing from it, and the extra type noise makes simple code harder to read.`
  ],
  edgeCases: [
    `Spread produces a mutable result type even when the source type is readonly: { ...readonlyObject } gives you an object with ordinary writable properties. That is useful for making a draft, but check your return type annotations so the final result is readonly again.`,
    `Copying cost grows with the size of what you copy, not with the number of fields you change. Spreading a 50,000-element array to add one item is O(n) each time. For hot paths use a mutable local array and return it as readonly at the end, or reach for a persistent data structure library.`,
    `Object.freeze has a cost too, small per call but real when done on every state update in a tight loop. Freeze in development builds or at module boundaries, and let the compiler enforce the rest.`
  ],
  subsections: [
    {
      heading: `5.1 Updating nested readonly state and PATCH payloads`,
      level: `intermediate`,
      paragraphs: [
        `To change something three levels down in a readonly structure, you rebuild each level on the way up. Spread the top object, replace the one property that changed with a new object that spreads its own previous contents, and so on. Everything you did not touch is shared with the previous version by reference, which is why this is cheaper than a deep copy, and why unchanged parts compare equal with ===.`,
        `For update endpoints (HTTP PATCH) you want a type that says which fields may be sent. Pick selects the fields a client is allowed to change, and Partial makes each of them optional, so Partial<Pick<GameSave, "player" | "inventory">> describes a payload that may carry either or both but can never carry slotId. The excess property check then rejects attempts to sneak in a forbidden key. Remember the undefined trap from topic 2 when you apply the patch: a field explicitly set to undefined in the payload will wipe the old value if you just spread it.`
      ],
      analogy: `Editing a family tree poster by reprinting only the branch that changed and gluing it onto the old poster. The rest of the poster is the same sheet of paper as before, and you can hold the old and new posters side by side.`,
      wrongCode: `interface GameSave {
  readonly slotId: string;
  readonly player: { readonly name: string; readonly level: number };
}

type SavePatch = Partial<Pick<GameSave, "player">>;

function applyPatch(save: GameSave, patch: SavePatch): GameSave {
  return { ...save, ...patch };
}

const start: GameSave = { slotId: "s1", player: { name: "Ravi", level: 4 } };
applyPatch(start, { slotId: "s2" });`,
      code: `interface GameSave {
  readonly slotId: string;
  readonly player: { readonly name: string; readonly level: number };
  readonly inventory: { readonly gold: number; readonly items: readonly string[] };
}

type SavePatch = Partial<Pick<GameSave, "player" | "inventory">>;

function applyPatch(save: GameSave, patch: SavePatch): GameSave {
  return { ...save, ...patch };
}

function addItem(save: GameSave, item: string): GameSave {
  const items = [...save.inventory.items, item];
  return { ...save, inventory: { ...save.inventory, items } };
}

const start: GameSave = {
  slotId: "s1",
  player: { name: "Ravi", level: 4 },
  inventory: { gold: 30, items: ["torch"] }
};
const next = addItem(applyPatch(start, { player: { name: "Ravi", level: 5 } }), "rope");

console.log(start.player.level, start.inventory.items);
console.log(next.player.level, next.inventory.items);
console.log(start.slotId === next.slotId, start.inventory === next.inventory);`,
      note: `Only the objects on the path to the change are new. slotId is a string and compares equal. The inventory object is new, because items changed along that path, which the last console line proves.`,
      compilerError: `index.ts(13,21): error TS2345: Argument of type '{ slotId: string; }' is not assignable to parameter of type 'Partial<Pick<GameSave, "player">>'.
  Object literal may only specify known properties, and 'slotId' does not exist in type 'Partial<Pick<GameSave, "player">>'.`,
      compilerResult: `No errors.`,
      output: `4 [ 'torch' ]
5 [ 'torch', 'rope' ]
true false`
    },
    {
      heading: `5.2 structuredClone and when to copy deeply`,
      level: `intermediate`,
      paragraphs: [
        `When you need a draft that shares nothing with the original, structuredClone(value) walks the whole structure and produces an independent copy. It handles nested objects and arrays, Date, Map, Set, typed arrays and even circular references, and it is available in Node.js 17 and newer and in current browsers. The TypeScript declaration is generic, so the result has the same type as the input.`,
        `It has limits worth knowing about. Functions cannot be cloned, and trying throws a DataCloneError. Class instances lose their prototype and come back as plain objects, so methods vanish. And it is slower than a targeted spread, since it visits everything. Use it when the structure is untrusted or deeply nested and you need a real snapshot, such as capturing settings before an experimental edit so you can roll back. Use spread when you know exactly which path changes.`
      ],
      analogy: `Photocopying a whole contract versus photocopying one page and stapling it into the original. A full copy is safe to scribble on, and it costs more paper. A single page is cheaper, as long as you know which page you are changing.`,
      code: `interface Preferences {
  volume: number;
  keymap: { jump: string; fire: string };
  lastPlayed: Date;
}

const original: Preferences = {
  volume: 7,
  keymap: { jump: "Space", fire: "Z" },
  lastPlayed: new Date("2026-01-15T10:00:00Z")
};

const shallow = { ...original };
shallow.keymap.fire = "X";
console.log(original.keymap.fire);

const deep = structuredClone(original);
deep.keymap.jump = "W";
console.log(original.keymap.jump, deep.keymap.jump);
console.log(deep.lastPlayed instanceof Date, deep.lastPlayed.toISOString());

try {
  structuredClone({ onSave: () => 1 });
} catch (error) {
  console.log((error as Error).name);
}`,
      note: `Spread copies one level, structuredClone copies everything it can reach. The shallow copy above changed the original's fire key, which is a bug in waiting if you expected an independent object.`,
      compilerResult: `No errors.`,
      output: `X
Space W
true 2026-01-15T10:00:00.000Z
DataCloneError`
    },
    {
      heading: `5.3 Building a DeepReadonly type step by step`,
      level: `advanced`,
      paragraphs: [
        `Readonly<T> stops at the first level, so a recursive mapped type is the usual answer. The design is one conditional type with three branches. First: if T is a function, leave it alone, because mapping over a function type would strip its call signature. Second: if T is an object (this includes arrays and tuples), map over its keys and make each one readonly, wrapping the value type in DeepReadonly again. Third: anything else is a primitive, so return it as it is.`,
        `Why does this work for arrays? A mapped type of the form { readonly [K in keyof T]: ... } applied to an array type is homomorphic, so TypeScript maps over the elements and gives you readonly string[], not an object with weird keys. The recursion happens lazily, only as deep as the type is actually accessed, so it is not a problem for ordinary data. Be careful with Map, Set and Date: they are objects, so the mapping rewrites their method lists into something that is no longer the real class type. Give Map and Set their own branches that return ReadonlyMap and ReadonlySet, and treat Date as a leaf.`
      ],
      analogy: `A building inspector who seals every door in a hotel. Sealing only the front door (Readonly) leaves every room open. The inspector with the deep rule goes down every corridor and seals each door, but walks past the fire extinguishers on the wall because those are equipment, not rooms.`,
      wrongCode: `type DeepReadonly<T> = T extends (...args: never[]) => void
  ? T
  : T extends object
    ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
    : T;

interface AppSettings {
  theme: string;
  window: { width: number; height: number };
  recentFiles: string[];
}

declare const settings: DeepReadonly<AppSettings>;
settings.window.width = 800;`,
      code: `type DeepReadonly<T> = T extends (...args: never[]) => void
  ? T
  : T extends object
    ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
    : T;

interface AppSettings {
  theme: string;
  window: { width: number; height: number };
  recentFiles: string[];
}

function widen(settings: DeepReadonly<AppSettings>): DeepReadonly<AppSettings> {
  return { ...settings, window: { ...settings.window, width: settings.window.width + 200 } };
}

const base: DeepReadonly<AppSettings> = {
  theme: "dark",
  window: { width: 800, height: 600 },
  recentFiles: ["notes.txt"]
};
const wider = widen(base);
const files: readonly string[] = wider.recentFiles;
console.log(base.window.width, wider.window.width, files.length);`,
      note: `Test your DeepReadonly with a deliberate assignment, as the wrong example does. If the error does not appear, the recursion is missing a branch.`,
      compilerError: `index.ts(14,17): error TS2540: Cannot assign to 'width' because it is a read-only property.`,
      compilerResult: `No errors.`,
      output: `800 1000 1`,
      emittedJs: `function widen(settings) {
    return { ...settings, window: { ...settings.window, width: settings.window.width + 200 } };
}
const base = {
    theme: "dark",
    window: { width: 800, height: 600 },
    recentFiles: ["notes.txt"]
};
const wider = widen(base);
const files = wider.recentFiles;
console.log(base.window.width, wider.window.width, files.length);`
    },
    {
      heading: `5.4 Readonly state machines with discriminated unions`,
      level: `advanced`,
      paragraphs: [
        `A discriminated union with readonly members is the neat way to model a state machine whose states carry different data. Each state has a literal status field, the other fields exist only in the states that need them, and every property is readonly. The reducer that moves between states returns a brand new object. Because the status field is a literal, the compiler narrows inside each branch and exposes level only where it exists.`,
        `Accessing a state-specific field before you narrow is an error. TS2339 says "Property 'level' does not exist on type 'SaveState'" and then explains which member of the union lacks it. That error is the feature, since it forbids reading a score from a game that has not finished. When a switch covers every case, the compiler also knows the function always returns, so you can skip a default branch. Add a never check if you want a loud error when somebody adds a new state and forgets to handle it.`,
        `Combine this with readonly arrays for the action list and you have the shape of a Redux-style store without any library: a pure function, an immutable state, and a list of actions folded with reduce.`
      ],
      analogy: `A parcel tracking page. A parcel that is "in transit" has a courier and an estimated arrival. A parcel that is "delivered" has a signature and a time. The tracking page never shows a signature for a parcel still on the lorry, and it never edits an old status, it adds a new one.`,
      wrongCode: `type SaveState =
  | { readonly status: "idle" }
  | { readonly status: "playing"; readonly level: number };

function currentLevel(state: SaveState): number {
  return state.level;
}`,
      code: `type SaveState =
  | { readonly status: "idle" }
  | { readonly status: "playing"; readonly level: number }
  | { readonly status: "finished"; readonly score: number };

type SaveAction =
  | { readonly type: "start" }
  | { readonly type: "advance" }
  | { readonly type: "finish"; readonly bonus: number };

function step(state: SaveState, action: SaveAction): SaveState {
  switch (action.type) {
    case "start":
      return { status: "playing", level: 1 };
    case "advance":
      return state.status === "playing" ? { status: "playing", level: state.level + 1 } : state;
    case "finish":
      return state.status === "playing" ? { status: "finished", score: state.level * 100 + action.bonus } : state;
  }
}

const actions: readonly SaveAction[] = [{ type: "start" }, { type: "advance" }, { type: "finish", bonus: 25 }];
const initial: SaveState = { status: "idle" };
console.log(actions.reduce(step, initial));`,
      note: `Do not forget that === on the old state tells you whether the reducer changed anything. Returning the same object when nothing changes is a cheap way to let UI code skip re-rendering.`,
      compilerError: `index.ts(6,16): error TS2339: Property 'level' does not exist on type 'SaveState'.
  Property 'level' does not exist on type '{ readonly status: "idle"; }'.`,
      compilerResult: `No errors.`,
      output: `{ status: 'finished', score: 225 }`
    }
  ],
  compilerError: `index.ts(20,20): error TS2339: Property 'push' does not exist on type 'readonly Product[]'.`,
  compilerResult: `No errors.`,
  output: `2
[ 'Atlas of Birds', 'Chess Set' ]`
};
