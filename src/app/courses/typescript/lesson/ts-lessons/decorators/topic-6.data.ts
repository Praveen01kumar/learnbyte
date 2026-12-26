import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. What it costs and when to skip it`,
  level: `advanced`,
  paragraphs: [
    `Decorators are one of the few TypeScript features that produce JavaScript. No current Node version runs the @ syntax itself, so tsc writes helper functions into your file and turns the decorator lines into calls. The legacy output is short and readable, and looking at it once removes a lot of mystery. The standard output is longer because it has more to keep track of.`,
    `The real cost is not the helper code. It is distance. A reader of the class sees @Something and has to go elsewhere to learn what that does, and stack traces gain extra frames. This is a good trade for concerns that repeat all over the program, such as routes, permissions or registration. It is a poor one for something that occurs twice.`
  ],
  analogy: `A house rule on the fridge saves you from repeating it to every guest. A rule that concerns one guest on one evening is better said aloud.`,
  code: `// legacy system
function listed(target: object, propertyKey: string, _descriptor: PropertyDescriptor): void {
  console.log(\`\${propertyKey} listed on \${target.constructor.name}\`);
}

class MuseumShop {
  @listed
  giftWrap(item: string): string {
    return \`\${item} in paper\`;
  }
}

console.log(new MuseumShop().giftWrap("print"));`,
  compilerResult: `No errors.`,
  emittedJs: `var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
// legacy system
function listed(target, propertyKey, _descriptor) {
    console.log(\`\${propertyKey} listed on \${target.constructor.name}\`);
}
class MuseumShop {
    giftWrap(item) {
        return \`\${item} in paper\`;
    }
}
__decorate([
    listed
], MuseumShop.prototype, "giftWrap", null);
console.log(new MuseumShop().giftWrap("print"));`,
  output: `giftWrap listed on MuseumShop
print in paper`,
  note: `Find the __decorate call after the class. It receives the array of decorators, the prototype and the name, which are the legacy arguments you have been typing.`,
  mistakes: [
    `Hiding business rules in decorators. If a discount depends on @Vip above a method, the next developer will search for hours.`,
    `Building a decorator for a single use. A direct call is shorter and can be stepped through in the debugger.`
  ],
  edgeCases: [
    `With target ESNext, TypeScript 5.0 leaves standard decorators in the output untouched. Node 20 then answers with a SyntaxError, so choose ES2022 or lower.`
  ],
  subsections: [
    {
      heading: `6.1 A decorator cannot change the visible type`,
      level: `intermediate`,
      paragraphs: [
        `Whatever a decorator does at runtime, the class keeps the type it was written with. If a decorator adds a method to a class, the type checker does not know about it. If a wrapper returned a Promise where the method promised a string, the compiler would reject the decorator.`,
        `This is deliberate, since otherwise each @ line could silently change a public API. It also draws a clear border: use decorators for behaviour around a member, and use inheritance, mixins or plain functions when you want to add members.`
      ],
      analogy: `Painting a van does not add a seat to its registration papers. If you bolt one in anyway, it exists, and nobody who reads the papers will know.`,
      wrongCode: `function withSerial(value: Function, _context: ClassDecoratorContext): void {
  Object.defineProperty(value.prototype, "serial", { value: "SN-77" });
}

@withSerial
class Projector {
  lumens = 3000;
}

console.log(new Projector().serial);`,
      compilerError: `index.ts(10,29): error TS2339: Property 'serial' does not exist on type 'Projector'.`,
      code: `interface HasSerial {
  readonly serial: string;
}

class ProjectorWithSerial implements HasSerial {
  readonly serial = "SN-77";
  lumens = 3000;
}

function label(device: HasSerial): string {
  return \`device \${device.serial}\`;
}

console.log(label(new ProjectorWithSerial()));`,
      compilerResult: `No errors.`,
      output: `device SN-77`,
      note: `Interface merging can declare the additional member, but then you promise something the compiler cannot verify. Remove the decorator later and the promise becomes a runtime crash.`
    },
    {
      heading: `6.2 Choosing between a decorator and a plain function`,
      level: `advanced`,
      paragraphs: [
        `Ask three questions. Does the same concern appear on many classes or methods? Is it independent of what the method does? Would the class still make sense if you removed the line? Three times yes, and a decorator fits.`,
        `If you hesitate, start with a function. A wrapper you call explicitly works on classes, objects and free functions, needs no flag, and is easy to test. You can still turn it into a decorator later, since the body hardly changes.`
      ],
      analogy: `Moving one sofa needs a friend and an afternoon. You buy a van with a tail lift when moving sofas is what you do all week.`,
      code: `interface Lookup {
  (code: string): string;
}

function remembered(lookup: Lookup): Lookup {
  const known = new Map<string, string>();
  return (code) => {
    const hit = known.get(code);
    if (hit !== undefined) {
      return \`\${hit} (remembered)\`;
    }
    const answer = lookup(code);
    known.set(code, answer);
    return answer;
  };
}

const airportName = remembered((code) => (code === "OPO" ? "Porto" : "unknown airport"));
console.log(airportName("OPO"));
console.log(airportName("OPO"));
console.log(airportName("QQQ"));`,
      compilerResult: `No errors.`,
      output: `Porto
Porto (remembered)
unknown airport`,
      note: `There is no class in this example, so a decorator would not even be possible. Many "should this be a decorator" debates end right there.`
    }
  ]
};
