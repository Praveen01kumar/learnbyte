import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Returning a replacement class`,
  level: `intermediate`,
  paragraphs: [
    `Still the standard system. If a class decorator returns a class, that class takes the place of the original, and the variable with the class name points to the new one. The usual way is a subclass created on the spot: class extends value { ... }. It inherits everything and adds or overrides what you need.`,
    `For the compiler, a class that extends a type parameter is a mixin, and mixins have a strict rule about the constructor. The type parameter must be constrained to a constructor with a single rest parameter of type any[]. Write it once as a type alias and reuse it.`,
    `The returned class also has to be assignable to the original. You may add things. You may not hand back a class that lacks a member the original promised, and TS1270 tells you when you do.`
  ],
  analogy: `A tram line gets a new vehicle on the same route with the same number. Passengers board as usual. It has to stop at every stop the old one had, extra comfort is welcome, a missing stop is not.`,
  wrongCode: `class EmptyLot {
  size = 0;
}

function demolished(_value: Function, _context: ClassDecoratorContext) {
  return EmptyLot;
}

@demolished
class Cinema {
  screens = 4;
}`,
  compilerError: `index.ts(9,2): error TS1270: Decorator function return type 'typeof EmptyLot' is not assignable to type 'void | typeof Cinema'.
  Type 'typeof EmptyLot' is not assignable to type 'typeof Cinema'.
    Property 'screens' is missing in type 'EmptyLot' but required in type 'Cinema'.`,
  code: `type Constructor = new (...args: any[]) => object;

function sealedInstances<T extends Constructor>(value: T, _context: ClassDecoratorContext<T>) {
  return class extends value {
    constructor(...args: any[]) {
      super(...args);
      Object.seal(this);
    }
  };
}

@sealedInstances
class Cinema {
  constructor(readonly city: string, public screens: number) {}
}

const roxy = new Cinema("Lyon", 4);
roxy.screens = 5;
console.log(roxy.screens, Object.isSealed(roxy));
console.log(Reflect.set(roxy, "parking", true));`,
  compilerResult: `No errors.`,
  output: `5 true
false`,
  note: `Reflect.set returns false when it fails, while a normal assignment to a sealed object throws a TypeError in module code. Both tell you the object is closed.`,
  mistakes: [
    `Returning an unrelated class because "the runtime will take it". The compiler compares it with the original and refuses.`,
    `Doing expensive work in the constructor of the replacement. Every new of the decorated class now pays for it, and the reader of the class cannot see why.`
  ],
  edgeCases: [
    `If subclasses of the decorated class add fields, sealing in the base constructor breaks them: the fields are defined after super() returned, on an object that is already closed.`
  ],
  subsections: [
    {
      heading: `2.1 The constructor rule behind TS2545`,
      level: `intermediate`,
      paragraphs: [
        `Try to be more precise than any[] and the compiler answers with TS2545. The reason is that a mixin has no idea which arguments the unknown base class takes. It can only collect whatever comes and pass it on. A signature that claims to know more would be wrong for some base.`,
        `Nothing is lost for callers. The decorated class keeps its own declared constructor type, so new Cinema(4) with a missing argument is still an error. The any stays inside the decorator.`
      ],
      analogy: `A forwarding agent moves sealed crates. He does not need to know the contents, he must not open them, and a form that insists on "books only" would make him useless for everyone else.`,
      wrongCode: `function stamped<T extends new (...args: string[]) => object>(value: T, _context: ClassDecoratorContext<T>) {
  return class extends value {
    readonly stamp = "checked";
  };
}`,
      compilerError: `index.ts(2,10): error TS2545: A mixin class must have a constructor with a single rest parameter of type 'any[]'.`,
      code: `function stamped<T extends new (...args: any[]) => object>(value: T, _context: ClassDecoratorContext<T>) {
  return class extends value {
    readonly stamp = "checked";
  };
}

@stamped
class Crate {
  constructor(readonly label: string, readonly kilos: number) {}
}

const crate = new Crate("glass", 18);
console.log(crate.label, crate.kilos);
console.log("stamp" in crate, JSON.stringify(crate));`,
      compilerResult: `No errors.`,
      output: `glass 18
true {"label":"glass","kilos":18,"stamp":"checked"}`,
      note: `If you do not write a constructor in the subclass, JavaScript passes all arguments on by itself. Only add one when you have something to do before or after super.`
    },
    {
      heading: `2.2 Replacing construction with a Proxy`,
      level: `advanced`,
      paragraphs: [
        `A subclass is not the only possible replacement. You can return a Proxy around the original class and intercept new through its construct trap. The type is right without effort, since new Proxy(value, ...) has the type of value, and no mixin rule applies.`,
        `This is a good fit when you want to decide which instance a caller receives, for example always the same one. The body of the class knows nothing about it. Keep in mind that every caller also has to know, because new usually promises a fresh object.`
      ],
      analogy: `A hotel has one meeting room. Whoever asks for "a meeting room" is led to the same door, and on the second day you find your own notes on the whiteboard.`,
      code: `function shared<T extends new (...args: any[]) => object>(value: T, _context: ClassDecoratorContext<T>): T {
  let instance: object | undefined;
  return new Proxy(value, {
    construct(target, args, newTarget) {
      instance ??= Reflect.construct(target, args, newTarget);
      return instance as object;
    },
  });
}

@shared
class SettingsStore {
  readonly entries = new Map<string, string>();
}

new SettingsStore().entries.set("theme", "dark");
const again = new SettingsStore();
console.log(again.entries.get("theme"));
console.log(again === new SettingsStore(), again instanceof SettingsStore);`,
      compilerResult: `No errors.`,
      output: `dark
true true`,
      note: `A shared instance hidden behind new surprises people. A module that exports one object says the same thing openly, so prefer that unless a framework forces classes on you.`
    }
  ]
};
