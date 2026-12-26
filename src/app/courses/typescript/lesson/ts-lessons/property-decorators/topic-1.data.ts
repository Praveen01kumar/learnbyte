import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What a field decorator can see and return`,
  level: `beginner`,
  paragraphs: [
    `This is the standard system, no flag needed. A field decorator is called with undefined as its first argument, since there is nothing to hand over, and with a ClassFieldDecoratorContext as its second. If it returns a function, that function is an initializer. It runs for every new object, receives the initial value from the source and returns the value that is actually stored.`,
    `So the decorator body runs once per class and the initializer once per object. Inside the initializer this is the new object, which may still be incomplete, because fields are filled from top to bottom.`,
    `What you cannot do is react to a later assignment. After the initial value is stored the field is a plain data property, and the decorator is out of the picture.`
  ],
  analogy: `A stationery shop prints your name on a notebook before handing it over. What you write into the notebook afterwards is none of the shop's business.`,
  code: `function slug(_value: undefined, _context: ClassFieldDecoratorContext) {
  return (initial: string): string => initial.toLowerCase().replaceAll(" ", "-");
}

class BlogPost {
  @slug path = "Ten Days In Iceland";
}

const post = new BlogPost();
console.log(post.path);
post.path = "Another Title";
console.log(post.path);`,
  compilerResult: `No errors.`,
  output: `ten-days-in-iceland
Another Title`,
  note: `The second line of the output shows the limit. The new value is stored as it is, spaces and capitals included.`,
  mistakes: [
    `Expecting a field decorator to validate assignments. It sees the initial value and nothing after that.`,
    `Forgetting that constructor assignments are assignments. A value set in the constructor body replaces the one your initializer produced.`
  ],
  edgeCases: [
    `If the field has no initial value in the source, the initializer is still called, with undefined.`
  ],
  subsections: [
    {
      heading: `1.1 Accepting only certain field types`,
      level: `beginner`,
      paragraphs: [
        `The initializer function carries the type. If it takes and returns a string, the decorator fits on string fields. Put it on a field of another type and the compiler reports TS1270 at the @ line: the return type of the decorator does not fit. The last line of that message names the two types that clash, so read it first.`,
        `To write a decorator that fits many types, make the returned function generic, and let it return the same type it received. The compiler then checks the field against it at each place.`
      ],
      analogy: `An ironing service takes shirts and trousers. Bring a frying pan and the refusal comes at the counter, not after the iron is hot.`,
      wrongCode: `function roundedUp(_value: undefined, _context: ClassFieldDecoratorContext) {
  return (initial: number): number => Math.ceil(initial);
}

class PaintBucket {
  @roundedUp colour = "ochre";
}`,
      compilerError: `index.ts(6,4): error TS1270: Decorator function return type '(initial: number) => number' is not assignable to type 'void | ((this: PaintBucket, value: string) => string)'.
  Type '(initial: number) => number' is not assignable to type '(this: PaintBucket, value: string) => string'.
    Types of parameters 'initial' and 'value' are incompatible.
      Type 'string' is not assignable to type 'number'.`,
      code: `function roundedUp(_value: undefined, _context: ClassFieldDecoratorContext) {
  return (initial: number): number => Math.ceil(initial);
}

function frozenValue(_value: undefined, _context: ClassFieldDecoratorContext) {
  return <Value extends object>(initial: Value): Readonly<Value> => Object.freeze(initial);
}

class PaintBucket {
  @roundedUp litres = 2.3;
  @frozenValue mixture = { ochre: 3, white: 1 };
}

const bucket = new PaintBucket();
console.log(bucket.litres, Object.isFrozen(bucket.mixture));`,
      compilerResult: `No errors.`,
      output: `3 true`,
      note: `In the source the type of mixture stays mutable, since a decorator cannot change declared types. If the object must not change, say so with readonly as well.`
    },
    {
      heading: `1.2 Several initialisers on one field`,
      level: `intermediate`,
      paragraphs: [
        `Stack two field decorators and their initializers form a chain. The one next to the field gets the original value, the one above gets its result. That is the usual rule from bottom to top.`,
        `Order changes the outcome as soon as the steps are not independent. Read the stack upwards like a recipe, and keep each decorator to one step, so that the result remains predictable.`
      ],
      analogy: `First peel the potatoes, then slice them. Peeling slices is possible and you will regret it.`,
      code: `type TextStep = (initial: string) => string;

function shortened(_value: undefined, _context: ClassFieldDecoratorContext): TextStep {
  return (initial) => initial.slice(0, 8);
}

function squeezed(_value: undefined, _context: ClassFieldDecoratorContext): TextStep {
  return (initial) => initial.replaceAll(" ", "");
}

class LuggageTag {
  @shortened
  @squeezed
  owner = "Ana Maria Lopes";

  @squeezed
  @shortened
  backup = "Ana Maria Lopes";
}

const tag = new LuggageTag();
console.log(tag.owner, "|", tag.backup);`,
      compilerResult: `No errors.`,
      output: `AnaMaria | AnaMari`,
      note: `Both fields start with the same text and end up different. When a stacked result looks wrong, start reading at the field and move up.`
    }
  ]
};
