import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Legacy method decorators and descriptors`,
  level: `advanced`,
  paragraphs: [
    `Now switch on experimentalDecorators. The legacy decorator is called with three arguments: target, which is the prototype for instance methods and the constructor for static ones, the name of the member, and its property descriptor. The method itself is descriptor.value.`,
    `You have two ways to change it. Assign a new function to descriptor.value, or return a new descriptor. In both cases the runtime writes the descriptor back onto the target after all decorators have run. If you do neither, nothing changes.`,
    `A plain PropertyDescriptor has value: any, so types end at the door. TypedPropertyDescriptor<T> is the better parameter type. With it value has the type of the method, may be undefined, and the decorator is checked against the method it decorates. Angular's @HostListener and NestJS's @Get have this three-argument form.`
  ],
  analogy: `Every instrument in the orchestra has a file with its owner, its case and its permission to travel. You do not touch the violin, you exchange a page in the file, and the next person who asks for the violin gets what the file says.`,
  tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "strict": true,
    "experimentalDecorators": true
  }
}`,
  code: `// legacy system
function polite<Args extends unknown[]>(
  _target: object,
  _propertyKey: string,
  descriptor: TypedPropertyDescriptor<(...args: Args) => string>,
): void {
  const original = descriptor.value;
  if (original === undefined) {
    return;
  }
  descriptor.value = function (this: unknown, ...args: Args): string {
    return \`\${original.apply(this, args)}, please\`;
  };
}

class StageManager {
  constructor(private readonly hall: string) {}

  @polite
  call(actor: string, minutes: number): string {
    return \`\${actor} to \${this.hall} in \${minutes} minutes\`;
  }
}

console.log(new StageManager("hall 2").call("Juliet", 5));`,
  compilerResult: `No errors.`,
  output: `Juliet to hall 2 in 5 minutes, please`,
  note: `The variable original is needed. Reading descriptor.value inside the wrapper would find the wrapper itself and recurse until the stack is full.`,
  mistakes: [
    `Writing descriptor.value inside the replacement instead of a saved copy, which ends in a RangeError: Maximum call stack size exceeded.`,
    `Changing target[propertyKey] directly. The descriptor is written back afterwards and overwrites your change.`
  ],
  edgeCases: [
    `Legacy decorators run per member, so a decorator may already see results of members above it. Do not build on that if you plan to migrate.`
  ],
  subsections: [
    {
      heading: `5.1 Returning a new descriptor`,
      level: `intermediate`,
      paragraphs: [
        `Returning a descriptor is the cleaner variant when you want to change more than the function. A descriptor also controls whether the member can be reassigned (writable), listed (enumerable) or redefined (configurable).`,
        `Methods of a class are writable by default. In the example a decorator locks one of them, so nobody can replace it from outside.`
      ],
      analogy: `The key to the server room exists in two copies. Marking it "do not duplicate" does not change what it opens. It changes what others may do with it.`,
      code: `// legacy system
function locked(_target: object, _propertyKey: string, descriptor: PropertyDescriptor): PropertyDescriptor {
  return { ...descriptor, writable: false, configurable: false };
}

class VotingBooth {
  readonly #votes: string[] = [];

  @locked
  cast(option: string): number {
    return this.#votes.push(option);
  }
}

const booth = new VotingBooth();
booth.cast("yes");
try {
  booth.cast = () => 999;
} catch (error) {
  console.log(error instanceof TypeError ? "cast cannot be replaced" : error);
}
console.log(booth.cast("no"));`,
      compilerResult: `No errors.`,
      output: `cast cannot be replaced
2`,
      note: `The assignment on the instance fails although the lock is on the prototype. JavaScript refuses to create an own property when an inherited one is read-only.`
    },
    {
      heading: `5.2 Collecting routes the NestJS way`,
      level: `intermediate`,
      paragraphs: [
        `Many framework decorators do not wrap at all. They write down that a method exists and what it is for. The key for the map is target.constructor, because target is the prototype and readers usually have the class.`,
        `A separate function reads the notes and does the calling. The method keeps its normal behaviour, which makes it easy to test: create the class, call the method, no server involved.`
      ],
      analogy: `A conference programme lists rooms, times and speakers. The speaker does not need to know the programme, and printing it does not change the talk.`,
      code: `// legacy system
interface Route {
  path: string;
  handler: string;
}
const routes = new Map<Function, Route[]>();

function OnPath(path: string) {
  return (target: object, propertyKey: string, _descriptor: TypedPropertyDescriptor<() => string>): void => {
    const list = routes.get(target.constructor) ?? [];
    list.push({ path, handler: propertyKey });
    routes.set(target.constructor, list);
  };
}

class HikingController {
  @OnPath("/trails")
  listTrails(): string {
    return "ridge walk, lake loop";
  }

  @OnPath("/huts")
  listHuts(): string {
    return "north hut";
  }
}

function dispatch(controller: object, path: string): string {
  const route = routes.get(controller.constructor)?.find((item) => item.path === path);
  if (route === undefined) {
    return "404";
  }
  const handler: unknown = Reflect.get(controller, route.handler);
  return typeof handler === "function" ? String(handler.call(controller)) : "500";
}

const hiking = new HikingController();
console.log(dispatch(hiking, "/huts"), "|", dispatch(hiking, "/boats"));`,
      compilerResult: `No errors.`,
      output: `north hut | 404`,
      note: `handler is read by name, so it is unknown until the typeof check. That is the honest type for something found through a string.`
    }
  ]
};
