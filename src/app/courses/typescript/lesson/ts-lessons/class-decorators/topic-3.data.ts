import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Class decorators with experimentalDecorators`,
  level: `intermediate`,
  paragraphs: [
    `From here on the snippets of this topic use the legacy system and need the flag. The function receives one argument, the constructor. There is no context, so there is no name to read from it and no addInitializer. The name comes from constructor.name.`,
    `Returning a class replaces the original, just as in the standard version, and the same mixin rule applies. TypeScript offers a built-in type for this kind of function, ClassDecorator, which is handy for decorators that return nothing.`,
    `Because only the constructor is passed, legacy class decorators usually act on it directly. They attach a static property, change the prototype, or file the constructor in a map. Angular's @Component and NestJS's @Module are of this sort: they store configuration next to the class and leave the class alone.`
  ],
  analogy: `An old customs office has a counter with a single window. You pass your passport through, nothing else. The officer finds the name by opening it.`,
  tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "strict": true,
    "experimentalDecorators": true
  }
}`,
  code: `// legacy system
const catalogue: string[] = [];

function catalogued(constructor: Function): void {
  catalogue.push(constructor.name);
}

@catalogued
class BronzeStatue {
  weight = 340;
}

@catalogued
class OilPainting {
  width = 120;
}

console.log(catalogue.join(", "));
console.log(new BronzeStatue().weight, new OilPainting().width);`,
  compilerResult: `No errors.`,
  emittedJs: `var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
// legacy system
const catalogue = [];
function catalogued(constructor) {
    catalogue.push(constructor.name);
}
let BronzeStatue = class BronzeStatue {
    weight = 340;
};
BronzeStatue = __decorate([
    catalogued
], BronzeStatue);
let OilPainting = class OilPainting {
    width = 120;
};
OilPainting = __decorate([
    catalogued
], OilPainting);
console.log(catalogue.join(", "));
console.log(new BronzeStatue().weight, new OilPainting().width);`,
  output: `BronzeStatue, OilPainting
340 120`,
  note: `In the emitted code the class becomes a let variable and is assigned again with the result of __decorate. That assignment is how a returned class takes over the name.`,
  mistakes: [
    `Writing a second context parameter while the flag is on. The legacy system passes one argument, and the compiler reports TS1238.`,
    `Using ClassDecorator as the type for a decorator that needs a certain shape. It accepts any function and gives up the check.`
  ],
  edgeCases: [
    `A static #private member and a legacy class decorator cannot be combined. TypeScript reports TS18036. The standard system has no such limit.`
  ],
  subsections: [
    {
      heading: `3.1 Extending a class the legacy way`,
      level: `intermediate`,
      paragraphs: [
        `The code hardly differs from the standard version, you drop the second parameter and the context type. What you can do with the result is the same as well, including the limits: extra members exist at runtime and stay invisible to the type checker.`,
        `If callers need such a member, declare an interface for it and check for its presence, or give the class the member openly. Casting the instance works too and spreads through a code base faster than you would like.`
      ],
      analogy: `Two garages fit the same tow bar. One wants the car and the papers, the other only the car. The tow bar is identical.`,
      wrongCode: `// legacy system
function dated<T extends new (...args: any[]) => object>(constructor: T) {
  return class extends constructor {
    readonly createdOn = "2024-03-01";
  };
}

@dated
class Permit {
  constructor(readonly holder: string) {}
}

console.log(new Permit("Okafor").createdOn);`,
      compilerError: `index.ts(13,34): error TS2339: Property 'createdOn' does not exist on type 'Permit'.`,
      code: `// legacy system
interface Dated {
  readonly createdOn: string;
}

function dated<T extends new (...args: any[]) => object>(constructor: T) {
  return class extends constructor implements Dated {
    readonly createdOn = "2024-03-01";
  };
}

function isDated(value: object): value is Dated {
  return "createdOn" in value;
}

@dated
class Permit {
  constructor(readonly holder: string) {}
}

const permit = new Permit("Okafor");
console.log(permit.holder, isDated(permit) ? permit.createdOn : "no date");`,
      compilerResult: `No errors.`,
      output: `Okafor 2024-03-01`,
      note: `A type guard like isDated keeps the claim honest. Remove the decorator and the code prints "no date" instead of crashing.`
    },
    {
      heading: `3.2 Locking the prototype`,
      level: `intermediate`,
      paragraphs: [
        `Some classes should not be patched at runtime by other code. Freezing the constructor and its prototype prevents that, and a class decorator is a tidy place for it. Fields of instances are unaffected, since they live on the objects and not on the prototype.`,
        `Assignments to a frozen object throw a TypeError in strict mode, and every ES module is in strict mode. In an old script file the same line would fail silently.`
      ],
      analogy: `A museum screws a display case shut. You can still walk around it and look at everything, but nobody swaps the exhibit during lunch.`,
      code: `// legacy system
function lockedDown(constructor: Function): void {
  Object.freeze(constructor);
  Object.freeze(constructor.prototype);
}

@lockedDown
class TaxTable {
  rate(country: string): number {
    return country === "DE" ? 19 : 20;
  }
}

try {
  TaxTable.prototype.rate = () => 0;
} catch (error) {
  console.log(error instanceof TypeError, "patching refused");
}
console.log(new TaxTable().rate("DE"));`,
      compilerResult: `No errors.`,
      output: `true patching refused
19`,
      note: `Test tools that replace methods on the prototype will fail against such a class. Lock down only what really has to be locked.`
    }
  ]
};
