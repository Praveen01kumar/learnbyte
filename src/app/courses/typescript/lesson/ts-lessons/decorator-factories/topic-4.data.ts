import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Combining several decorators into one`,
  level: `intermediate`,
  paragraphs: [
    `After a while the same three lines stand above every method: check, log, cache. Copying them invites mistakes, since one place will have them in a different order. Since decorators are functions, you can write a factory that applies several and returns one.`,
    `The combined decorator must keep the usual rule: the first in the list is the outermost, as if it stood on top. You get that by going through the list from the end, handing the result of one decorator to the next. reduceRight does precisely this.`,
    `For the types, describe a wrapper as an interface with a generic call signature. Any wrapper that fits every method matches it, and so does the combination.`
  ],
  analogy: `The cinema sells a ticket, a drink and popcorn as an evening package. You get the same three things. You say one word instead of three, and nobody forgets the drink.`,
  code: `interface Wrapper {
  <This, Args extends unknown[], Return>(
    method: (this: This, ...args: Args) => Return,
    context: ClassMethodDecoratorContext,
  ): (this: This, ...args: Args) => Return;
}

function combine(...wrappers: Wrapper[]): Wrapper {
  return (method, context) => wrappers.reduceRight((inner, wrapper) => wrapper(inner, context), method);
}

const says = (text: string): Wrapper => (method, context) =>
  function (...args) {
    console.log(\`\${text} \${String(context.name)}\`);
    return method.call(this, ...args);
  };

const guided = combine(says("checking ticket for"), says("switching on audio for"));

class CastleTour {
  @guided
  tower(steps: number): string {
    return \`\${steps} steps up\`;
  }
}

console.log(new CastleTour().tower(212));`,
  compilerResult: `No errors.`,
  output: `checking ticket for tower
switching on audio for tower
212 steps up`,
  note: `guided is written without parentheses, because combine has already been called. It is a finished decorator with a name from your own domain.`,
  mistakes: [
    `Using reduce instead of reduceRight. Everything works, and the order is the reverse of what the list suggests.`,
    `Combining things that do not belong together to save a line. A combined decorator needs a name that says what it means, not what it contains.`
  ],
  edgeCases: [
    `The combination is one decorator for the runtime. A decorator above it wraps the whole package, never something in the middle.`
  ],
  subsections: [
    {
      heading: `4.1 The legacy version, known as applyDecorators`,
      level: `intermediate`,
      paragraphs: [
        `NestJS has a function applyDecorators for this purpose. The version for legacy method decorators has to respect that a decorator may return a new descriptor. If it does, the next one must get that one. If it returns nothing, the current descriptor goes on.`,
        `Combined metadata decorators are very common there: one line @Endpoint(...) instead of a route, a permission and a description. The settings of the combination are passed on to the parts.`
      ],
      analogy: `A form goes through three offices. Each may exchange the sheet for a new one or just put a stamp on it. The next office works with whatever sheet arrives.`,
      code: `// legacy system
type LegacyMethodDecorator = (
  target: object,
  propertyKey: string,
  descriptor: PropertyDescriptor,
) => PropertyDescriptor | void;

function applyAll(...decorators: LegacyMethodDecorator[]): LegacyMethodDecorator {
  return (target, propertyKey, descriptor) =>
    decorators.reduceRight((current, decorate) => decorate(target, propertyKey, current) ?? current, descriptor);
}

const facts: string[] = [];
const Fact = (label: string, value: string): LegacyMethodDecorator => (_target, propertyKey) => {
  facts.push(\`\${propertyKey} \${label}=\${value}\`);
};
const Hidden: LegacyMethodDecorator = (_target, _key, descriptor) => ({ ...descriptor, enumerable: false, writable: false });

function Endpoint(path: string, role: string): LegacyMethodDecorator {
  return applyAll(Fact("path", path), Fact("role", role), Hidden);
}

class BeehiveController {
  @Endpoint("/honey", "keeper")
  harvest(): string {
    return "4 kg";
  }
}

console.log(facts.join("\\n"));
console.log(Object.getOwnPropertyDescriptor(BeehiveController.prototype, "harvest")?.writable);
console.log(new BeehiveController().harvest());`,
      compilerResult: `No errors.`,
      output: `harvest role=keeper
harvest path=/honey
false
4 kg`,
      note: `The role was noted before the path, because the list is processed from the end, as with a stack of @ lines. If your reader depends on the order, sort there.`
    },
    {
      heading: `4.2 Switching a decorator off`,
      level: `intermediate`,
      paragraphs: [
        `Tracing is useful in development and unwanted in production. A factory can decide that when the class is defined and return a decorator that does nothing. The switched-off version has no cost per call at all, because the method is not wrapped.`,
        `Keep the reason in mind that this is decided only once. If the switch must work while the program is running, check it inside the wrapper instead.`
      ],
      analogy: `In summer you take the snow chains off the car. You do not drive with them and hope that they will not touch the road.`,
      code: `interface TraceSwitch {
  readonly enabled: boolean;
}

function traceIf(config: TraceSwitch) {
  return function <This, Args extends unknown[], Return>(
    method: (this: This, ...args: Args) => Return,
    context: ClassMethodDecoratorContext,
  ) {
    if (!config.enabled) {
      return method;
    }
    return function (this: This, ...args: Args): Return {
      console.log(\`trace \${String(context.name)}(\${args.join(", ")})\`);
      return method.call(this, ...args);
    };
  };
}

const development: TraceSwitch = { enabled: true };
const production: TraceSwitch = { enabled: false };

class Loom {
  @traceIf(development)
  weave(rows: number): string {
    return \`\${rows} rows\`;
  }

  @traceIf(production)
  cut(centimetres: number): string {
    return \`\${centimetres} cm\`;
  }
}

const loom = new Loom();
console.log(loom.weave(120));
console.log(loom.cut(80));`,
      compilerResult: `No errors.`,
      output: `trace weave(120)
120 rows
80 cm`,
      note: `Returning the method itself is allowed and keeps the return type simple. The effect is the same as returning nothing.`
    }
  ]
};
