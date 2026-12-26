import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Designing factories for other people`,
  level: `advanced`,
  paragraphs: [
    `A factory that only you use can be sloppy. Once a team or a package depends on it, the settings layer becomes a public interface. Three things make life easier for the users: bad settings fail at once, simple cases stay simple, and the error messages name the place.`,
    `The settings layer runs at class definition, which means when the module is loaded. A check there reports a wrong number at the first start of the program and not at the first call, perhaps weeks later. The name of the method is known one layer further in, so checks that want to name it go into the decoration layer.`,
    `Types catch what they can. A percentage between 0 and 100 is not something TypeScript can express with number, so check it at runtime.`
  ],
  analogy: `The rental shop looks at your driving licence when you pick up the van. If they asked for it only when you return, both sides would have had an exciting day.`,
  code: `function discount(percent: number) {
  return function <This, Args extends unknown[]>(
    method: (this: This, ...args: Args) => number,
    context: ClassMethodDecoratorContext,
  ) {
    if (!(percent > 0 && percent < 100)) {
      throw new RangeError(\`@discount on \${String(context.name)}: \${percent} is not between 0 and 100\`);
    }
    return function (this: This, ...args: Args): number {
      return Math.round(method.call(this, ...args) * (100 - percent)) / 100;
    };
  };
}

class BoatRental {
  @discount(15)
  kayak(hours: number): number {
    return hours * 12;
  }
}
console.log(new BoatRental().kayak(3));

try {
  class BikeRental {
    @discount(150)
    tandem(hours: number): number {
      return hours * 9;
    }
  }
  console.log(new BikeRental().tandem(2));
} catch (error) {
  console.log(error instanceof RangeError ? error.message : error);
}`,
  compilerResult: `No errors.`,
  output: `30.6
@discount on tandem: 150 is not between 0 and 100`,
  note: `The condition is written with a positive test and a negation, so NaN is refused as well. percent <= 0 || percent >= 100 would let it through.`,
  mistakes: [
    `Correcting bad settings silently, for example by limiting 150 to 100. The author of the line never learns that the setting was wrong.`,
    `Reading environment variables deep inside the wrapper. Pass them in as settings, then the behaviour is visible and can be tested.`
  ],
  edgeCases: [
    `An exception in a decorator prevents the whole module from loading. That is right for programming errors and wrong for anything that depends on the network or on a user.`
  ],
  subsections: [
    {
      heading: `5.1 Making the parentheses optional`,
      level: `advanced`,
      paragraphs: [
        `Some decorators are convenient in both forms: @timed and @timed("label"). The function must find out how it was called. With a string it is being used as a factory. With a function and a context it is the decorator itself.`,
        `Overloads describe both forms for the compiler. The implementation behind them is a little ugly, and only the author ever sees it. Use this sparingly. One form that everybody knows is often better than two that have to be explained.`
      ],
      analogy: `A tap with a sensor gives you water when you hold your hands under it. It also has a lever for people who want it warmer. The designer had more work, the guest has less.`,
      code: `interface TextWrapper {
  <This>(method: (this: This) => string, context: ClassMethodDecoratorContext): (this: This) => string;
}

function framed(edge: string): TextWrapper;
function framed<This>(method: (this: This) => string, context: ClassMethodDecoratorContext): (this: This) => string;
function framed(first: string | (() => string), context?: ClassMethodDecoratorContext): TextWrapper | (() => string) {
  const wrapWith = (edge: string): TextWrapper => (method) =>
    function () {
      return \`\${edge} \${method.call(this)} \${edge}\`;
    };
  if (typeof first === "string") {
    return wrapWith(first);
  }
  if (context === undefined) {
    throw new TypeError("framed needs a context when used without parentheses");
  }
  return wrapWith("|")(first, context);
}

class Menu {
  @framed
  starter(): string {
    return "onion soup";
  }

  @framed("***")
  dessert(): string {
    return "plum cake";
  }
}

const menu = new Menu();
console.log(menu.starter());
console.log(menu.dessert());`,
      compilerResult: `No errors.`,
      output: `| onion soup |
*** plum cake ***`,
      note: `This trick only works if a setting can never be confused with a decorated value. A factory that takes a callback cannot be told apart from a method decorator so easily.`
    },
    {
      heading: `5.2 A factory that creates factories`,
      level: `advanced`,
      paragraphs: [
        `If several decorators should share settings or storage, put one more function around them. createMetrics() returns an object with decorators that all write to the same private storage. Two modules can have two sets that do not disturb each other, and a test gets a new one each time.`,
        `This removes the global map that so many decorator examples have, including some in this lesson. For an application one global is acceptable. For a library it is a source of strange effects.`
      ],
      analogy: `Each school class gets its own box of coloured pencils. The rule for how to use them is the same everywhere, but nobody has to look for the red one next door.`,
      code: `function createMetrics(group: string) {
  const counts = new Map<string, number>();
  return {
    counted<This, Args extends unknown[], Return>(
      method: (this: This, ...args: Args) => Return,
      context: ClassMethodDecoratorContext,
    ) {
      const name = String(context.name);
      return function (this: This, ...args: Args): Return {
        counts.set(name, (counts.get(name) ?? 0) + 1);
        return method.call(this, ...args);
      };
    },
    report(): string {
      return \`\${group}: \${[...counts].map(([name, count]) => \`\${name} \${count}x\`).join(", ") || "nothing"}\`;
    },
  };
}

const kitchenMetrics = createMetrics("kitchen");
const barMetrics = createMetrics("bar");

class Bistro {
  @kitchenMetrics.counted
  fry(dish: string): string {
    return \`\${dish} fried\`;
  }

  @barMetrics.counted
  pour(drink: string): string {
    return \`\${drink} poured\`;
  }
}

const bistro = new Bistro();
bistro.fry("perch");
bistro.fry("potatoes");
console.log(kitchenMetrics.report());
console.log(barMetrics.report());`,
      compilerResult: `No errors.`,
      output: `kitchen: fry 2x
bar: nothing`,
      note: `A dotted name after the @ is valid syntax. The object also gives the reader a hint where the numbers will end up.`
    },
    {
      heading: `5.3 One factory for both decorator systems`,
      level: `advanced`,
      paragraphs: [
        `A library may want to serve NestJS projects with the legacy flag and new projects without it. The two calls can be told apart at runtime: a legacy method decorator gets three arguments, the third being a descriptor. A standard one gets the method and a context object.`,
        `Two overloads make it compile in both worlds, each compiler run picks the one that matches. The types become looser, as the common wrapper has to work with any. This is a place where any is an honest price, hidden in one file. Compile and test your library once with and once without the flag.`
      ],
      analogy: `A travel adapter fits two kinds of sockets. Inside, both sets of pins lead to the same wire. It is thicker than a normal plug, and at home you would not use it.`,
      code: `type AnyMethod = (...args: any[]) => any;

function announced(label: string) {
  const wrap = (method: AnyMethod): AnyMethod =>
    function (this: unknown, ...args: unknown[]) {
      console.log(\`\${label} (\${args.length} arguments)\`);
      return method.apply(this, args);
    };

  function decorate(method: AnyMethod, context: ClassMethodDecoratorContext): any;
  function decorate(target: object, propertyKey: string, descriptor: PropertyDescriptor): void;
  function decorate(first: AnyMethod | object, _second: unknown, descriptor?: PropertyDescriptor): unknown {
    if (descriptor !== undefined) {
      descriptor.value = wrap(descriptor.value);
      return undefined;
    }
    return typeof first === "function" ? wrap(first as AnyMethod) : undefined;
  }
  return decorate;
}

class TrainStation {
  @announced("ding dong")
  depart(train: string, track: number): string {
    return \`\${train} from track \${track}\`;
  }
}

console.log(new TrainStation().depart("IC 204", 6));`,
      compilerResult: `No errors. This snippet was compiled without the flag. With experimentalDecorators the same source compiles as well and prints the same two lines.`,
      output: `ding dong (2 arguments)
IC 204 from track 6`,
      note: `Before you go this way, ask whether two entry points, such as mylib and mylib/legacy, would be simpler. Each then has exact types.`
    }
  ]
};
