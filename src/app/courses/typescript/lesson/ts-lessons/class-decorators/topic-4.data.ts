import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Storing metadata about a class`,
  level: `intermediate`,
  paragraphs: [
    `Frameworks need to know things about your classes: the route prefix of a controller, the selector of a component, the table of an entity. A class decorator receives that information and has to put it somewhere. The cleanest place outside the class is a WeakMap with the class as key.`,
    `A WeakMap does not add visible properties, cannot collide with your static fields, and lets the class be garbage collected. NestJS and older Angular versions use the reflect-metadata package for this, whose storage works on the same principle. Building a small one yourself takes ten lines and shows that there is no magic.`,
    `The decorator here takes a settings object, so it is a factory: metadata without settings would be of little use. The snippets in this topic run in the legacy system to match the frameworks. For the standard system only the inner signature changes.`
  ],
  analogy: `The cloakroom keeps coats under numbers. Your coat has no idea about the number, no label is sewn into it, and yet the attendant finds it in a second.`,
  code: `// legacy system
interface ControllerInfo {
  prefix: string;
  version: number;
}

const controllerInfo = new WeakMap<Function, ControllerInfo>();

function ApiController(info: ControllerInfo) {
  return (constructor: Function): void => {
    controllerInfo.set(constructor, info);
  };
}

function baseUrl(constructor: Function): string {
  const info = controllerInfo.get(constructor);
  return info ? \`/v\${info.version}/\${info.prefix}\` : "(not a controller)";
}

@ApiController({ prefix: "recipes", version: 2 })
class RecipeController {}

class HelperWithoutRoute {}

console.log(baseUrl(RecipeController));
console.log(baseUrl(HelperWithoutRoute));`,
  compilerResult: `No errors.`,
  output: `/v2/recipes
(not a controller)`,
  note: `Decide what a missing entry means. Returning a clear answer or throwing with the class name beats an undefined that travels through five functions.`,
  mistakes: [
    `Writing metadata as a plain static property such as constructor.info. It shows up in autocomplete nowhere, and it is inherited by subclasses whether you want that or not.`,
    `Keeping instances in the metadata map. Metadata describes the class, instances belong to the running program.`
  ],
  edgeCases: [
    `A Map as storage keeps every class alive forever. That is harmless for a server that defines its classes once, and a leak in tests that create classes in a loop.`
  ],
  subsections: [
    {
      heading: `4.1 Building something from the metadata`,
      level: `intermediate`,
      paragraphs: [
        `Metadata is only worth something when another piece of code reads it. Normally there is one central function, a small framework, that takes a list of classes, looks up what the decorators stored and acts on it.`,
        `This separation is healthy. The decorator describes, the reader decides. The class can be constructed in a test without any framework at all.`
      ],
      analogy: `Price tags are written by one person and read by the scanner at the till. The one who writes the tag does not need to be there when it is scanned.`,
      code: `// legacy system
interface CommandHandler {
  run(input: string): string;
}
type CommandClass = new () => CommandHandler;

const commandNames = new WeakMap<Function, string>();
const Command = (name: string) => (constructor: CommandClass): void => {
  commandNames.set(constructor, name);
};

@Command("reverse")
class ReverseText implements CommandHandler {
  run(input: string): string {
    return [...input].reverse().join("");
  }
}

@Command("size")
class TextSize implements CommandHandler {
  run(input: string): string {
    return \`\${input.length} characters\`;
  }
}

function execute(line: string, commands: CommandClass[]): string {
  const [name = "", input = ""] = line.split(":");
  const found = commands.find((command) => commandNames.get(command) === name);
  return found ? new found().run(input) : \`unknown command \${name}\`;
}

const available = [ReverseText, TextSize];
console.log(execute("reverse:drawer", available));
console.log(execute("size:drawer", available));
console.log(execute("sort:drawer", available));`,
      compilerResult: `No errors.`,
      output: `reward
6 characters
unknown command sort`,
      note: `Passing the list of classes explicitly, as NestJS does with its modules, avoids the "nobody imported the file" problem of a global registry.`
    },
    {
      heading: `4.2 What subclasses inherit from a decorator`,
      level: `advanced`,
      paragraphs: [
        `A decorator runs for the class it is written on and for no other. A subclass is not decorated again. Whether it seems decorated depends on how you stored the result. An entry in a WeakMap belongs to exactly one constructor, so the subclass has none.`,
        `If inheriting is what you want, walk up the prototype chain in the reader. The prototype of a class constructor is its parent class, and the walk ends at Function.prototype, where nothing is found.`
      ],
      analogy: `A shop has a licence to sell wine. When it opens a branch across town, the inspector asks for the licence of the branch. Some towns accept the one of the main shop, but only because they decided to look there.`,
      code: `// legacy system
const audiences = new WeakMap<object, string>();
const ForAudience = (audience: string) => (constructor: Function): void => {
  audiences.set(constructor, audience);
};

function ownAudience(target: Function): string | undefined {
  return audiences.get(target);
}

function inheritedAudience(target: Function): string | undefined {
  let current: object | null = target;
  while (current !== null) {
    const audience = audiences.get(current);
    if (audience !== undefined) {
      return audience;
    }
    current = Object.getPrototypeOf(current);
  }
  return undefined;
}

@ForAudience("adults")
class Newsletter {}
class SummerNewsletter extends Newsletter {}

console.log(ownAudience(Newsletter), ownAudience(SummerNewsletter));
console.log(inheritedAudience(SummerNewsletter), inheritedAudience(Date));`,
      compilerResult: `No errors.`,
      output: `adults undefined
adults undefined`,
      note: `reflect-metadata offers both variants as getOwnMetadata and getMetadata. When a guard in NestJS seems to apply to a subclass or not, this difference is where to look.`
    }
  ]
};
