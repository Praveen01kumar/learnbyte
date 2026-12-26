import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Two decorator systems behind one syntax`,
  level: `intermediate`,
  paragraphs: [
    `TypeScript added decorators in 2015, long before JavaScript had agreed on a design. Angular adopted them, a whole ecosystem followed, and then the proposal in the standards committee changed completely. TypeScript 5.0 implemented the new design and kept the old one behind its flag. So the same @ line can mean two different calls.`,
    `In the standard system the function is called with (value, context). In the legacy system a method decorator is called with (target, propertyKey, descriptor), where target is the prototype of the class. Legacy decorators receive no value directly and no context, they get a place and a name and are expected to modify what they find there.`,
    `One compilation uses one system. The flag decides for all files in that tsconfig, and you cannot mix them in a single program. Which one is right for you is usually decided by the framework: with Angular 16 or NestJS you need the flag, in a new library or a plain Node project you leave it off.`
  ],
  analogy: `Two countries both use a card with a green cross. In one it is a pharmacy sign, in the other it marks a first aid room. The symbol is the same, but you need to know where you are standing before you walk in.`,
  tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "strict": true,
    "experimentalDecorators": true
  }
}`,
  code: `// legacy system: needs experimentalDecorators
function traceCall(target: object, propertyKey: string, descriptor: PropertyDescriptor): void {
  const original = descriptor.value;
  descriptor.value = function (...args: unknown[]) {
    console.log(\`\${target.constructor.name}.\${propertyKey} called\`);
    return original.apply(this, args);
  };
}

class TicketGate {
  private opened = 0;

  @traceCall
  open(ticket: string): string {
    this.opened += 1;
    return \`\${ticket} accepted, opened \${this.opened}x\`;
  }
}

const gate = new TicketGate();
console.log(gate.open("ZX-20"));
console.log(gate.open("ZX-21"));`,
  compilerResult: `No errors.`,
  output: `TicketGate.open called
ZX-20 accepted, opened 1x
TicketGate.open called
ZX-21 accepted, opened 2x`,
  note: `Compare it with the traced decorator from before. The idea is identical, the way in and the way out differ: this one edits a descriptor, that one returns a function.`,
  mistakes: [
    `Copying a decorator from a blog post without checking its year. Three parameters means legacy, a parameter called context means standard.`,
    `Turning experimentalDecorators on "to make decorators work". They work without it since 5.0, and the flag switches you to the old system.`
  ],
  edgeCases: [
    `descriptor.value has the type any in PropertyDescriptor, so the legacy version checks almost nothing inside the wrapper. TypedPropertyDescriptor improves that and appears in the method decorators lesson.`
  ],
  subsections: [
    {
      heading: `3.1 What experimentalDecorators and emitDecoratorMetadata do`,
      level: `intermediate`,
      paragraphs: [
        `The first flag picks the system. The second one only exists for the legacy system: emitDecoratorMetadata asks the compiler to write some of the erased types back into the JavaScript, next to each decorated member. NestJS uses this to find out which class a constructor wants.`,
        `Turn on the metadata flag without the first and the compiler stops you with TS5052. Turn it on correctly and still nothing visible happens, because the emitted code calls Reflect.metadata, a function that JavaScript does not have. The reflect-metadata package supplies it, which is why NestJS projects import that package at the very top.`
      ],
      analogy: `A radio needs a switch and an antenna. Flip the switch with no antenna attached and the lamp goes on, but the room stays silent.`,
      tsconfig: `{
  "compilerOptions": {
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true
  }
}`,
      wrongCode: `class Turnstile {
  passes = 0;
}

console.log(new Turnstile().passes);`,
      compilerError: `error TS5052: Option 'emitDecoratorMetadata' cannot be specified without specifying option 'experimentalDecorators'.`,
      code: `// legacy system
function noted(_target: object, propertyKey: string): void {
  console.log(\`noted \${propertyKey}\`);
}

class Turnstile {
  @noted passes = 0;
}

console.log("Reflect.metadata exists:", "metadata" in Reflect);
console.log("passes:", new Turnstile().passes);`,
      compilerResult: `No errors.`,
      output: `noted passes
Reflect.metadata exists: false
passes: 0`,
      note: `Without the package the generated code checks for Reflect.metadata and skips the call, so you get no error. An injection framework that suddenly sees no types is often missing that one import.`
    },
    {
      heading: `3.2 When a decorator meets the wrong system`,
      level: `intermediate`,
      paragraphs: [
        `Use a legacy decorator without the flag and the compiler compares the two calls. The message for a method is TS1241, and its second line is the helpful one: the runtime will invoke the decorator with 2 arguments, but the decorator expects 3. Now you know the author had the old system in mind.`,
        `It works the other way round too. A standard decorator under the flag gets the prototype where it wanted a function, and the message complains about types that make no sense until you remember the flag. When a decorator error looks absurd, check the flag before you check your code.`
      ],
      analogy: `You hand a cashier three coins at a machine that takes a card and a code. Nothing is wrong with your money. You are standing in front of the wrong machine.`,
      wrongCode: `// written for the legacy system, compiled without the flag
function deprecated(target: object, propertyKey: string, descriptor: PropertyDescriptor): void {
  console.log(\`\${propertyKey} is deprecated\`);
}

class Thermostat {
  @deprecated
  setFahrenheit(degrees: number): number {
    return degrees;
  }
}`,
      compilerError: `index.ts(7,3): error TS1241: Unable to resolve signature of method decorator when called as an expression.
  The runtime will invoke the decorator with 2 arguments, but the decorator expects 3.`,
      code: `// standard system: the same decorator rewritten
function deprecated(_method: Function, context: ClassMethodDecoratorContext): void {
  console.log(\`\${String(context.name)} is deprecated\`);
}

class Thermostat {
  @deprecated
  setFahrenheit(degrees: number): number {
    return Math.round(((degrees - 32) * 5) / 9);
  }
}

console.log(new Thermostat().setFahrenheit(68));`,
      compilerResult: `No errors.`,
      output: `setFahrenheit is deprecated
20`,
      note: `Editors read the nearest tsconfig.json. If the editor reports TS1241 and the build does not, the two are using different config files.`
    }
  ]
};
