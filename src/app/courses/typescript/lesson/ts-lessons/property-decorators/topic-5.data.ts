import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Choosing a tool and moving between systems`,
  level: `advanced`,
  paragraphs: [
    `You now have four tools: a field decorator that changes the initial value, an accessor decorator that sees each access, a marker that only takes notes, and the legacy accessor on the prototype. Pick by asking what has to happen after construction. Nothing? Field decorator or marker. Each write? Accessor.`,
    `Also ask whether you need a decorator at all. A setter written by hand is clearer when only one property is involved, and a union type prevents a wrong value without any runtime code.`,
    `When moving from legacy to standard, markers move easily, you change the parameters and where you find the class. Decorators that define accessors on the prototype have to become accessor decorators, and that means touching each class to add the keyword.`
  ],
  analogy: `Moving house is a good moment to look at each box. Some go as they are, some need new packing, and one or two you no longer need.`,
  code: `function neverBelow(minimum: number) {
  const lift = (value: number): number => Math.max(minimum, value);
  return {
    atStart: (_value: undefined, _context: ClassFieldDecoratorContext) => lift,
    always: <This>(
      target: ClassAccessorDecoratorTarget<This, number>,
      _context: ClassAccessorDecoratorContext<This, number>,
    ): ClassAccessorDecoratorResult<This, number> => ({
      init: lift,
      set(value) {
        target.set.call(this, lift(value));
      },
    }),
  };
}

const wage = neverBelow(14);

class Contract {
  @wage.atStart hourly = 9;
  @wage.always accessor overtime = 9;
}

const contract = new Contract();
console.log(contract.hourly, contract.overtime);
contract.hourly = 5;
contract.overtime = 5;
console.log(contract.hourly, contract.overtime);`,
  compilerResult: `No errors.`,
  output: `14 14
5 14`,
  note: `Same rule, two strengths. The name at the @ line should tell the reader which one applies, otherwise people assume the stronger one.`,
  mistakes: [
    `Turning every field into an accessor "to be safe". Each access becomes a function call, and the property no longer shows up in Object.keys.`,
    `Migrating a decorator and its users in one big step. Put the standard version in a new file and move class by class in a package that no longer has the flag.`
  ],
  edgeCases: [
    `One tsconfig means one system. Migration therefore usually happens per package, not per file.`
  ],
  subsections: [
    {
      heading: `5.1 The declared type at runtime with design:type`,
      level: `advanced`,
      paragraphs: [
        `In the legacy system emitDecoratorMetadata makes the compiler write down the declared type of each decorated property under the key design:type. A string field gives String, a class gives the class. An interface or a union of different types gives Object, because nothing better exists at runtime.`,
        `This only works through Reflect.metadata, which the reflect-metadata package provides. For the example a few lines take its place, so you can see what the compiler passes. In a real project you would install the package.`
      ],
      analogy: `The packing list says "glass", "book" or "other". It is written before departure, and for anything unusual it only says "other".`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "strict": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true
  }
}`,
      code: `// legacy system
const noted: string[] = [];
Object.assign(Reflect, {
  metadata: (key: string, value: Function) => (target: object, property: string): void => {
    noted.push(\`\${target.constructor.name}.\${property} \${key} = \${value.name}\`);
  },
});

function Field(_target: object, _property: string): void {}

interface Address {
  city: string;
}
class Money {
  constructor(readonly cents: number) {}
}

class Donation {
  @Field donor = "anonymous";
  @Field amount: Money = new Money(500);
  @Field address: Address = { city: "Gent" };
  @Field reference: string | number = 17;
}

console.log(noted.join("\\n"));
console.log(new Donation().amount.cents);`,
      compilerResult: `No errors.`,
      output: `Donation.donor design:type = Object
Donation.amount design:type = Money
Donation.address design:type = Object
Donation.reference design:type = Object
500`,
      note: `The first line may surprise you. donor has no annotation, only an inferred type, and the compiler emits Object for it. Write the type down when a framework reads this metadata.`
    },
    {
      heading: `5.2 Rewriting a legacy marker as a standard one`,
      level: `advanced`,
      paragraphs: [
        `Here is a marker in its standard form, built so that the reader function hardly differs from the legacy one. The differences are all in the decorator: a context for the name, and the class through addInitializer, because no prototype is passed.`,
        `One difference in behaviour remains. The legacy marks exist as soon as the class does. These exist after the first object was created. If your reader works on classes without instances, for example to generate documentation, let a class decorator collect the marks.`
      ],
      analogy: `The old guest book was filled in by the hotel before you arrived. The new one waits until the first guest stands at the desk. In the evening they contain the same names.`,
      code: `const required = new WeakMap<Function, Set<string>>();

function mustBeFilled<This extends object>(_value: undefined, context: ClassFieldDecoratorContext<This>): void {
  const name = String(context.name);
  context.addInitializer(function () {
    const names = required.get(this.constructor) ?? new Set<string>();
    required.set(this.constructor, names.add(name));
  });
}

function missing(target: object): string[] {
  return [...(required.get(target.constructor) ?? [])].filter((name) => Reflect.get(target, name) === "");
}

class ClubApplication {
  @mustBeFilled fullName = "";
  @mustBeFilled street = "";
  nickname = "";
}

console.log("before the first object:", required.has(ClubApplication));
const application = new ClubApplication();
application.fullName = "Noor Haddad";
console.log(missing(application));`,
      compilerResult: `No errors.`,
      output: `before the first object: false
[ 'street' ]`,
      note: `Test such a migration with a class that has no instance yet. That is the one place where old and new differ.`
    }
  ]
};
