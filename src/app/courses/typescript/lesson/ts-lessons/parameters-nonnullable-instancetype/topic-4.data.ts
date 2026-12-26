import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. InstanceType: from the class to its objects`,
  level: `intermediate`,
  paragraphs: [
    `A class name has two meanings. Used as a type, it describes the objects. Used as a value, it is the constructor, and typeof Class is the type of that. InstanceType<typeof Class> goes from the second to the first.`,
    `For a class you can name directly this is a detour: InstanceType<typeof Kettle> is the same as Kettle. The helper becomes useful when there is a class value but no class name that could serve as a type. That happens when a function returns a class, when classes sit in a table, or when a function receives a class as an argument.`,
    `In the example a function builds a class for a given unit. The constant Barrel holds that class. It is a value, not a type, and the compiler says so if you try to use it as one.`
  ],
  analogy: `A cookie cutter and a cookie are different things, even if both are called "the star". From the cutter you can tell what the cookies will look like, even without a cookie on the table.`,
  wrongCode: `function defineGauge(unit: string) {
  return class {
    level = 0;
    read(): string {
      return \`\${this.level} \${unit}\`;
    }
  };
}

const Barrel = defineGauge("litres");
const cellar: Barrel[] = [new Barrel()];`,
  compilerError: `index.ts(11,15): error TS2749: 'Barrel' refers to a value, but is being used as a type here. Did you mean 'typeof Barrel'?`,
  code: `function defineGauge(unit: string) {
  return class {
    level = 0;
    fill(amount: number): this {
      this.level += amount;
      return this;
    }
    read(): string {
      return \`\${this.level} \${unit}\`;
    }
  };
}

const Barrel = defineGauge("litres");
type Barrel = InstanceType<typeof Barrel>;

const cellar: Barrel[] = [new Barrel().fill(40), new Barrel()];
console.log(cellar.map((barrel) => barrel.read()));`,
  compilerResult: `No errors.`,
  output: `[ '40 litres', '0 litres' ]`,
  note: `A type and a const may share a name, since types and values live in separate spaces. After the alias, Barrel can be used like a normal class name in both roles.`,
  mistakes: [
    `Writing InstanceType<Kettle>. Kettle is already the instance, and the helper wants the constructor. You get TS2344.`,
    `Using InstanceType<typeof X> for an ordinary class X. The class name alone says the same thing and shows up shorter in errors.`
  ],
  edgeCases: [
    `Nothing is created and nothing is checked at runtime. For a runtime question you need instanceof with the class itself.`
  ],
  subsections: [
    {
      heading: `4.1 A list of classes in, a list of objects out`,
      level: `advanced`,
      paragraphs: [
        `InstanceType can be used inside a mapped type. If you map over a tuple of classes, you get a tuple with the matching objects. A setup function can then accept any number of classes, create one object of each, and return them with their exact types in the right order.`,
        `The constraint uses a constructor without parameters, because the function calls new without arguments. The assertion at the end is needed, since map returns an array and the compiler does not follow it element by element.`
      ],
      analogy: `You hand in three film rolls at the counter and get three envelopes back, in the same order. Nobody has to open them to know which is which.`,
      wrongCode: `class Whistle { blow(): string { return "tweet"; } }
class Drum { hit(): string { return "boom"; } }

type Constructor = new () => object;
type Made<Classes extends readonly Constructor[]> = { [I in keyof Classes]: InstanceType<Classes[I]> };

const kit: Made<[typeof Whistle, typeof Drum]> = [new Drum(), new Whistle()];`,
      compilerError: `index.ts(7,51): error TS2741: Property 'blow' is missing in type 'Drum' but required in type 'Whistle'.
index.ts(7,63): error TS2741: Property 'hit' is missing in type 'Whistle' but required in type 'Drum'.`,
      code: `class Whistle { blow(): string { return "tweet"; } }
class Drum { hit(): string { return "boom"; } }

type Constructor = new () => object;
type Made<Classes extends readonly Constructor[]> = { [I in keyof Classes]: InstanceType<Classes[I]> };

function createAll<Classes extends Constructor[]>(...classes: Classes): Made<Classes> {
  return classes.map((Class) => new Class()) as Made<Classes>;
}

const [whistle, drum, spare] = createAll(Whistle, Drum, Whistle);
console.log(whistle.blow(), drum.hit(), spare.blow());
console.log(drum instanceof Drum);`,
      compilerResult: `No errors.`,
      output: `tweet boom tweet
true`,
      note: `Rest parameters are what makes TypeScript infer a tuple here. Pass the classes as one array argument and you get an array of a union.`
    },
    {
      heading: `4.2 Abstract, private and generic classes`,
      level: `advanced`,
      paragraphs: [
        `Abstract classes are fine as input. The constraint is written with abstract new, so you can name the objects of a class that you could not instantiate directly.`,
        `A class with a private or protected constructor is refused with TS2344. From outside there is no public way to construct it, therefore typeof that class does not fit the constraint. The class name itself still works as a type, so you lose nothing.`,
        `For a generic class the type parameter is filled with unknown or with the constraint, just as for generic functions. Again an instantiation expression names the argument.`
      ],
      analogy: `A job title such as "vehicle" on a parking permit is valid although no factory builds a plain "vehicle". A car from a private collection exists, but you will not find it in any catalogue.`,
      wrongCode: `class Vault {
  private constructor(readonly room: number) {}
  static open(room: number): Vault {
    return new Vault(room);
  }
}

type VaultObject = InstanceType<typeof Vault>;`,
      compilerError: `index.ts(8,33): error TS2344: Type 'typeof Vault' does not satisfy the constraint 'abstract new (...args: any) => any'.
  Cannot assign a 'private' constructor type to a 'public' constructor type.`,
      code: `abstract class Ride {
  abstract readonly title: string;
  sign(): string {
    return \`== \${this.title} ==\`;
  }
}

class Carousel extends Ride {
  readonly title = "Carousel";
}

class Basket<Thing> {
  readonly things: Thing[] = [];
}

type AnyRide = InstanceType<typeof Ride>;
type ShellBasket = InstanceType<typeof Basket<string>>;

const rides: AnyRide[] = [new Carousel()];
const shells: ShellBasket = new Basket();
shells.things.push("cockle");
console.log(rides[0].sign(), shells.things[0].length);`,
      compilerResult: `No errors.`,
      output: `== Carousel == 6`,
      note: `In both cases the plain names Ride and Basket<string> would do. Use the long form when only the class value is at hand.`
    }
  ]
};
