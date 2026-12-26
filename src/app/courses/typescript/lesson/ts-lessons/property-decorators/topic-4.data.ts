import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Legacy property decorators get a name only`,
  level: `intermediate`,
  paragraphs: [
    `With experimentalDecorators a property decorator is called with two arguments: the prototype of the class, or the constructor for a static property, and the property name. There is no value, no descriptor and no context. The return value is ignored.`,
    `That sounds poor, and it is enough for the two things frameworks do with it. They either store metadata under class and name, as validation libraries and Angular's @Input do, or they define an accessor on the prototype. The first is reliable. The second has a trap that gets its own subtopic below.`,
    `The snippet notes the display labels of a form. Because target is the prototype, target.constructor is the class, available right away. You do not need the detour through an instance as in the standard system.`
  ],
  analogy: `A cloakroom attendant who only gets the ticket number cannot tell you what colour your coat is. She can still keep a perfect list of which numbers belong to which event.`,
  tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "strict": true,
    "experimentalDecorators": true
  }
}`,
  code: `// legacy system
const labels = new Map<Function, Map<string, string>>();

function Label(text: string) {
  return (target: object, propertyKey: string): void => {
    const own = labels.get(target.constructor) ?? new Map<string, string>();
    own.set(propertyKey, text);
    labels.set(target.constructor, own);
  };
}

class BookingForm {
  @Label("Arrival date") arrival = "2025-06-01";
  @Label("Number of guests") guests = 2;
}

function render(form: object): string {
  const own = labels.get(form.constructor);
  return Object.entries(form)
    .map(([key, value]) => \`\${own?.get(key) ?? key}: \${String(value)}\`)
    .join("\\n");
}

console.log(render(new BookingForm()));`,
  compilerResult: `No errors.`,
  output: `Arrival date: 2025-06-01
Number of guests: 2`,
  note: `The type for the key is string here. If somebody might decorate a property named by a symbol, use string | symbol, which is what the built-in type PropertyDecorator does.`,
  mistakes: [
    `Reading target[propertyKey] in the decorator. target is the prototype, the field will live on the instance, so you get undefined.`,
    `Returning a descriptor from a legacy property decorator. It is ignored.`
  ],
  edgeCases: [
    `Legacy decorators cannot be put on #private fields. TypeScript reports TS1206 there.`
  ],
  subsections: [
    {
      heading: `4.1 Validation rules in the style of class-validator`,
      level: `intermediate`,
      paragraphs: [
        `Validation is the classic example, since NestJS checks incoming requests this way. Each decorator adds a rule to a list under the class and the property. One function, validate, walks through the list for an object and collects the messages.`,
        `Rules as small functions with a message are easy to extend. Notice that the decorators do not check anything themselves. An object can be created with invalid values, and it is your job to call validate at the border of the system.`
      ],
      analogy: `The list of rules hangs at the entrance of the climbing hall. The list has never stopped anyone. The person who compares your shoes with the list does.`,
      code: `// legacy system
interface Rule {
  property: string;
  message: string;
  passes(value: unknown): boolean;
}
const rules = new Map<Function, Rule[]>();

function addRule(target: object, rule: Rule): void {
  rules.set(target.constructor, [...(rules.get(target.constructor) ?? []), rule]);
}

const MinLength = (length: number) => (target: object, property: string): void =>
  addRule(target, {
    property,
    message: \`needs at least \${length} characters\`,
    passes: (value) => typeof value === "string" && value.length >= length,
  });

const Positive = (target: object, property: string): void =>
  addRule(target, {
    property,
    message: "must be above zero",
    passes: (value) => typeof value === "number" && value > 0,
  });

function validate(target: object): string[] {
  return (rules.get(target.constructor) ?? [])
    .filter((rule) => !rule.passes(Reflect.get(target, rule.property)))
    .map((rule) => \`\${rule.property} \${rule.message}\`);
}

class RecipeDraft {
  @MinLength(5) title = "Pie";
  @Positive servings = 0;
}

const draft = new RecipeDraft();
console.log(validate(draft));
draft.title = "Plum pie";
draft.servings = 6;
console.log(validate(draft).length, "problems left");`,
      compilerResult: `No errors.`,
      output: `[ 'title needs at least 5 characters', 'servings must be above zero' ]
0 problems left`,
      note: `passes takes unknown on purpose. A validator that trusts the declared type would skip exactly the cases it exists for.`
    },
    {
      heading: `4.2 When class fields hide your accessor`,
      level: `advanced`,
      paragraphs: [
        `Older tutorials define a getter and setter on the prototype in a legacy property decorator. With a modern target this has no effect. The reason is useDefineForClassFields, which is on by default from target ES2022: fields are then created on the instance as own properties, and an own property hides the accessor on the prototype.`,
        `There is no error message and no warning, the decorator just seems to do nothing. The cure in legacy projects is "useDefineForClassFields": false. The field is then assigned with this.name = value, which goes through your setter. Angular CLI projects set this option to false for the same reason.`,
        `Mind the storage in such a decorator. The prototype is shared, so the values must be kept per instance, in a WeakMap for example.`
      ],
      analogy: `You put a sign on the main door of the building, asking visitors to ring. Then each flat gets its own entrance from the street. The sign is still there and nobody walks past it.`,
      wrongCode: `// legacy system, target ES2022: fields are defined on the instance
function upperCase(target: object, propertyKey: string): void {
  Object.defineProperty(target, propertyKey, {
    get: () => "FROM THE ACCESSOR",
    set: () => console.log("setter called"),
  });
}

class Passport {
  @upperCase surname = "nakamura";
}

console.log(new Passport().surname);`,
      compilerError: `No compiler error. At runtime:
nakamura`,
      code: `// legacy system with "useDefineForClassFields": false
function upperCase(target: object, propertyKey: string): void {
  const values = new WeakMap<object, string>();
  Object.defineProperty(target, propertyKey, {
    get(this: object): string | undefined {
      return values.get(this);
    },
    set(this: object, value: string) {
      values.set(this, value.toUpperCase());
    },
    configurable: true,
  });
}

class Passport {
  @upperCase surname = "nakamura";
}

const first = new Passport();
const second = new Passport();
second.surname = "da silva";
console.log(first.surname, "/", second.surname);`,
      compilerResult: `No errors.`,
      output: `NAKAMURA / DA SILVA`,
      note: `If a legacy property decorator does nothing, look at target and useDefineForClassFields in tsconfig before anything else.`
    }
  ]
};
