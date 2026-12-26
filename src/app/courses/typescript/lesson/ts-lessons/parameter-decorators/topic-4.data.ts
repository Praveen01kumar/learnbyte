import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Filling handler arguments as NestJS does`,
  level: `intermediate`,
  paragraphs: [
    `Look at a NestJS controller: findOne(@Param("id") id: string, @Query("lang") lang: string). Who passes these arguments? Not you. The framework receives a request, looks up the notes for the method and builds the argument list. Each note says from which part of the request the value comes and under which name.`,
    `With the store you have built, this is short. The decorators share one factory, because they only differ in the source. The resolver creates an array, fills each noted position and calls the method.`,
    `The benefit is on the side of the method. It takes plain values and knows nothing about HTTP, so a test calls findOne("7", "en") and is done.`
  ],
  analogy: `A secretary reads the post and lays out what the boss needs: the number from the letterhead on the left, the date on the right. The boss never touches an envelope.`,
  code: `interface WebRequest {
  params: Record<string, string>;
  query: Record<string, string>;
}
type Source = keyof WebRequest;

const bindings = new Map<string, { index: number; source: Source; name: string }[]>();

const from = (source: Source) => (name: string) => (target: object, method: string, index: number): void => {
  const key = \`\${target.constructor.name}.\${method}\`;
  bindings.set(key, [...(bindings.get(key) ?? []), { index, source, name }]);
};
const Param = from("params");
const Query = from("query");

class MuseumController {
  room(@Param("id") id: string, @Query("lang") lang: string): string {
    return \`room \${id} in \${lang}\`;
  }
}

function handle(controller: MuseumController, method: "room", request: WebRequest): unknown {
  const args: string[] = [];
  for (const { index, source, name } of bindings.get(\`MuseumController.\${method}\`) ?? []) {
    args[index] = request[source][name] ?? "";
  }
  return Reflect.apply(controller[method], controller, args);
}

const museum = new MuseumController();
console.log(handle(museum, "room", { params: { id: "7" }, query: { lang: "fr" } }));
console.log(museum.room("8", "en"));`,
  compilerResult: `No errors.`,
  output: `room 7 in fr
room 8 in en`,
  note: `The last line is a plain call without any request. Decorated parameters do not get in the way of calling the method yourself.`,
  mistakes: [
    `Declaring id: number because it looks like a number in the URL. Everything in a URL is text, and the decorator converts nothing by itself.`,
    `Leaving a handler parameter without a decorator. The resolver has no value for it, and it arrives as undefined despite its type.`
  ],
  edgeCases: [
    `Class names as keys break when a minifier renames two classes to the same letter. Use the class itself as the key in real code, as in the metadata store above.`
  ],
  subsections: [
    {
      heading: `4.1 Converting raw input on the way`,
      level: `intermediate`,
      paragraphs: [
        `Since the resolver touches each value anyway, it is a good place to convert and check it. NestJS calls these steps pipes. The note gets one more part: a function from string to the wanted type.`,
        `TypeScript does not compare the result of the converter with the type of the parameter. Nothing stops you from writing @FromText(Number) on a string parameter. Keep such converters few and well tested, and let them throw on bad input instead of returning NaN.`
      ],
      analogy: `At the border your money is exchanged before you enter the shop. The shopkeeper never sees foreign coins, and a forged note is noticed at the exchange desk.`,
      code: `type Convert = (text: string) => unknown;
const converters = new Map<number, Convert>();

function FromText(convert: Convert) {
  return (_target: object, _method: string, index: number): void => {
    converters.set(index, convert);
  };
}

function wholeNumber(text: string): number {
  const value = Number(text);
  if (text.trim() === "" || !Number.isInteger(value)) {
    throw new Error(\`"\${text}" is not a whole number\`);
  }
  return value;
}

class CableCar {
  ride(@FromText(wholeNumber) passengers: number, @FromText((text) => text === "yes") bikes: boolean): string {
    return \`\${passengers + 1} people with conductor, bikes: \${bikes}\`;
  }
}

function callWithText(car: CableCar, texts: string[]): string {
  try {
    const args = texts.map((text, index) => converters.get(index)?.(text) ?? text);
    return String(Reflect.apply(car.ride, car, args));
  } catch (error) {
    return error instanceof Error ? error.message : "failed";
  }
}

console.log(callWithText(new CableCar(), ["14", "yes"]));
console.log(callWithText(new CableCar(), ["many", "no"]));`,
      compilerResult: `No errors.`,
      output: `15 people with conductor, bikes: true
"many" is not a whole number`,
      note: `passengers + 1 is 15 and not "141". That is the proof that a number arrived, not text that looks like one.`
    },
    {
      heading: `4.2 Modifiers on the same parameter`,
      level: `advanced`,
      paragraphs: [
        `Angular lets you put several decorators on a constructor parameter, for instance @Optional() next to @Inject(TOKEN). One names the thing, the other changes the rule for finding it. To support that, store an object per position and let each decorator fill in its part.`,
        `The order of the two does not matter if each decorator only writes its own property. That is a design goal worth having, because nobody remembers an order.`
      ],
      analogy: `On an order slip you tick "gift wrap" and "no substitute". It makes no difference which box you tick first, since each has its own line.`,
      code: `interface Slot {
  token?: string;
  optional?: boolean;
}
const slotTable = new Map<object, Slot[]>();

function patch(part: Slot) {
  return (target: object, _key: string | undefined, index: number): void => {
    const slots = slotTable.get(target) ?? [];
    slots[index] = { ...slots[index], ...part };
    slotTable.set(target, slots);
  };
}
const Need = (token: string) => patch({ token });
const Maybe = () => patch({ optional: true });

class Lighthouse {
  constructor(
    @Need("lamp") readonly lamp: string,
    @Maybe() @Need("foghorn") readonly foghorn: string | null,
  ) {}
}

function assemble(parts: Map<string, string>): Lighthouse {
  const args = (slotTable.get(Lighthouse) ?? []).map(({ token = "?", optional = false }) => {
    const part = parts.get(token);
    if (part === undefined && !optional) {
      throw new Error(\`missing \${token}\`);
    }
    return part ?? null;
  });
  return Reflect.construct(Lighthouse, args);
}

const tower = assemble(new Map([["lamp", "Fresnel lens"]]));
console.log(tower.lamp, tower.foghorn);
try {
  assemble(new Map([["foghorn", "bronze"]]));
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}`,
      compilerResult: `No errors.`,
      output: `Fresnel lens null
missing lamp`,
      note: `An optional dependency must have null or undefined in its type. The compiler will not remind you, because it does not know what @Maybe means.`
    }
  ]
};
