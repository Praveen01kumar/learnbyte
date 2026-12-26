import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. How it is built and what it cannot read`,
  level: `advanced`,
  paragraphs: [
    `The definition in lib.es5.d.ts is short. A constraint demands something constructable, and a conditional type with infer picks the arguments. Writing it yourself once takes the mystery out of the error messages, and shows that you can extend the idea, for example to get arguments and instance together.`,
    `The word abstract in the pattern has been there since TypeScript 4.2. An abstract constructor type matches both ordinary and abstract classes. Without it, abstract classes would be refused, although their parameters are perfectly known.`,
    `Private and protected constructors are refused, and rightly so. If nobody outside may call new, the argument list is not public either. The compiler reports TS2344 and explains that a private constructor type cannot be assigned to a public one.`
  ],
  analogy: `With an X-ray you can see how the lock works, and also why it does not open for a key that belongs to another manufacturer.`,
  wrongCode: `class License {
  private constructor(readonly code: string) {}

  static issue(owner: string): License {
    return new License(owner.toUpperCase() + "-01");
  }
}

type LicenseArgs = ConstructorParameters<typeof License>;`,
  compilerError: `index.ts(9,42): error TS2344: Type 'typeof License' does not satisfy the constraint 'abstract new (...args: any) => any'.
  Cannot assign a 'private' constructor type to a 'public' constructor type.`,
  code: `type MyConstructorParameters<C extends abstract new (...args: any) => any> =
  C extends abstract new (...args: infer Args) => any ? Args : never;

abstract class Report {
  constructor(readonly title: string, readonly year: number) {}
  abstract render(): string;
}

class SalesReport extends Report {
  render(): string {
    return \`\${this.title} \${this.year}\`;
  }
}

const args: MyConstructorParameters<typeof Report> = ["Sales", 2024];
const same: ConstructorParameters<typeof Report> = args;
console.log(new SalesReport(...same).render());`,
  compilerResult: `No errors.`,
  output: `Sales 2024`,
  note: `For a class with a private constructor, take the parameters of its factory method instead: Parameters<typeof License.issue>.`,
  mistakes: [
    `Making a constructor public only so that a helper type can read it. The factory method was put there for a reason.`,
    `Confusing it with Parameters. That one is for functions and methods and refuses a class.`
  ],
  edgeCases: [
    `Passing any gives unknown[], and passing never gives never. If one of these appears in a hover, look for a lost type earlier in the chain.`
  ],
  subsections: [
    {
      heading: `6.1 Arguments and instance in one type`,
      level: `advanced`,
      paragraphs: [
        `Helpers often need both the arguments and the instance type. You can use two utility types side by side, or infer both at once and return an object type. The second way is easier to read when the pair travels through several functions.`
      ],
      analogy: `A theatre ticket has the price and the seat on one piece of paper. Two separate slips would hold the same information and get separated by the time you reach the door.`,
      wrongCode: `type Blueprint<C> = C extends abstract new (...args: infer Args) => infer Instance
  ? { args: Args; instance: Instance }
  : never;

class Mural {
  constructor(readonly wall: string, readonly squareMetres: number) {}
}

const plan: Blueprint<typeof Mural>["args"] = ["north", "24"];`,
      compilerError: `index.ts(9,57): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `type Blueprint<C> = C extends abstract new (...args: infer Args) => infer Instance
  ? { args: Args; instance: Instance }
  : never;

class Mural {
  constructor(readonly wall: string, readonly squareMetres: number) {}
}

type MuralPlan = Blueprint<typeof Mural>;

function estimate(mural: MuralPlan["instance"], pricePerMetre: number): number {
  return mural.squareMetres * pricePerMetre;
}

const plan: MuralPlan["args"] = ["north", 24];
console.log(estimate(new Mural(...plan), 35));`,
      compilerResult: `No errors.`,
      output: `840`,
      note: `Without a constraint on C, a wrong argument such as an interface gives never and no error at all. Add the constraint when others will use the type.`
    },
    {
      heading: `6.2 Subclasses with extra arguments`,
      level: `advanced`,
      paragraphs: [
        `A subclass that adds a parameter usually has to repeat those of its parent and pass them to super. With ConstructorParameters the subclass can take its own argument first and the rest as a tuple. Changes in the parent then need no edit in the child.`,
        `The price is readability. Someone who opens the subclass sees ...base and has to look up what that means. Use it for deep parameter lists or parents you do not control, and write ordinary parameters for short ones.`
      ],
      analogy: `A franchise café adds one item to the standard contract and staples the original behind it. If head office changes the original, the extra page still fits.`,
      wrongCode: `class Parcel {
  constructor(readonly to: string, readonly grams: number) {}
}

class InsuredParcel extends Parcel {
  constructor(readonly value: number, ...base: ConstructorParameters<typeof Parcel>) {
    super(value, ...base);
  }
}`,
      compilerError: `index.ts(7,18): error TS2554: Expected 2 arguments, but got 3.`,
      code: `class Parcel {
  constructor(readonly to: string, readonly grams: number) {}
}

class InsuredParcel extends Parcel {
  constructor(readonly value: number, ...base: ConstructorParameters<typeof Parcel>) {
    super(...base);
  }
}

const parcel = new InsuredParcel(250, "Tromso", 800);
console.log(parcel.to, parcel.grams, parcel.value);

const signature: ConstructorParameters<typeof InsuredParcel> = [90, "Bergen", 300];
console.log(signature.length);`,
      compilerResult: `No errors.`,
      output: `Tromso 800 250
3`,
      note: `The tuple of the subclass is flattened: [value: number, to: string, grams: number]. Callers never notice that it was assembled from two parts.`
    }
  ]
};
