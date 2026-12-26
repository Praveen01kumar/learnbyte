import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. The order in which decorators run`,
  level: `advanced`,
  paragraphs: [
    `Decorating a class happens in steps, and the order is fixed. In the standard system all decorator expressions are evaluated first, from top to bottom as they stand in the file, beginning with the one on the class. Evaluating means running the part after the @, for instance the call to a factory.`,
    `After that the resulting functions are applied. Methods, getters, setters and accessors come first, with static ones ahead of instance ones. Fields follow, again static before instance. The class decorator is applied at the very end, when all members are finished. Work scheduled with addInitializer happens later still, for instance members on every new.`,
    `You rarely need the full list by heart. Two facts do most of the work: expressions are evaluated before anything is applied, and the class comes last. A class decorator can therefore rely on everything its member decorators have collected.`
  ],
  analogy: `In a theatre all actors are called on stage and receive their costumes from left to right. Only when everybody has one does the dressing start, extras before leads, and the director's final look comes when the whole cast is dressed.`,
  diagram: `standard system
1. evaluate   @class, then every member, top to bottom
2. apply      static methods/accessors -> instance methods/accessors
              static fields            -> instance fields
              class
3. per new    addInitializer callbacks, then field values, then the constructor body`,
  code: `function step(label: string) {
  console.log(\`evaluate \${label}\`);
  return (_value: unknown, _context: DecoratorContext): void => {
    console.log(\`apply    \${label}\`);
  };
}

@step("class")
class Rehearsal {
  @step("field") scene = 1;

  @step("method")
  next(): number {
    return (this.scene += 1);
  }

  @step("static method")
  static open(): Rehearsal {
    return new Rehearsal();
  }
}

console.log("next scene", Rehearsal.open().next());`,
  compilerResult: `No errors.`,
  output: `evaluate class
evaluate field
evaluate method
evaluate static method
apply    static method
apply    method
apply    field
apply    class
next scene 2`,
  note: `When order confuses you, drop a small step factory like this into the class and read the console. It takes a minute and beats guessing.`,
  mistakes: [
    `Assuming that decorators are applied in the order they are written. A field at the top of the class is still applied after a method at the bottom.`,
    `Reading a registry filled by member decorators from another member decorator. Only the class decorator, or code after the class, sees the complete list.`
  ],
  edgeCases: [
    `All of this happens at import time. Heavy work in a decorator slows down the start of the program, even for classes that are never used.`
  ],
  subsections: [
    {
      heading: `5.1 Stacked decorators read from the bottom`,
      level: `intermediate`,
      paragraphs: [
        `Two decorators on one method are evaluated top to bottom and applied bottom to top. The one closest to the method wraps it first, the next one wraps the result. On a call you enter through the outermost, so the top decorator runs its code first.`,
        `This holds in both systems, and it matters. A cache above a permission check answers people who were never checked. Swap the two lines and the hole is closed.`
      ],
      analogy: `You put on a shirt, then a sweater, then a coat. Someone who greets you meets the coat first.`,
      code: `type TextMethod<This> = (this: This, text: string) => string;

function brackets<This>(method: TextMethod<This>, _context: ClassMethodDecoratorContext) {
  return function (this: This, text: string): string {
    return \`[\${method.call(this, text)}]\`;
  };
}

function stars<This>(method: TextMethod<This>, _context: ClassMethodDecoratorContext) {
  return function (this: This, text: string): string {
    return \`*\${method.call(this, text)}*\`;
  };
}

class SignPainter {
  @brackets
  @stars
  shop(text: string): string {
    return text;
  }

  @stars
  @brackets
  cafe(text: string): string {
    return text;
  }
}

const painter = new SignPainter();
console.log(painter.shop("OPEN"));
console.log(painter.cafe("OPEN"));`,
      compilerResult: `No errors.`,
      output: `[*OPEN*]
*[OPEN]*`,
      note: `Read a stack like nested calls: @a @b method means a(b(method)).`
    },
    {
      heading: `5.2 The legacy system uses another sequence`,
      level: `advanced`,
      paragraphs: [
        `With experimentalDecorators the members are handled one at a time. Expressions of one member are evaluated and applied before the next member starts. Instance members come first in the order of the file, fields and methods mixed, then static members, then constructor parameters together with the class.`,
        `For parameters of a method there is one more twist: their decorators are applied before the method's own decorator, from the last parameter to the first. NestJS depends on this. When a route decorator runs, the notes about its parameters are already there.`
      ],
      analogy: `One bakery reads all orders in the morning and then starts baking. The other takes an order, bakes it, and only then looks at the next slip. Both sell bread, but the ovens are busy at different times.`,
      code: `// legacy system
function mark(label: string) {
  console.log(\`evaluate \${label}\`);
  return (_target: object, _key?: string | symbol, _extra?: number | PropertyDescriptor): void => {
    console.log(\`apply    \${label}\`);
  };
}

@mark("class")
class Kiosk {
  @mark("static method")
  static city(): string {
    return "Ghent";
  }

  @mark("method")
  sell(@mark("first param") item: string, @mark("second param") count: number): string {
    return \`\${count} x \${item}\`;
  }

  @mark("field") open = true;
}

console.log(new Kiosk().sell("map", 2), "in", Kiosk.city());`,
      compilerResult: `No errors.`,
      output: `evaluate method
evaluate first param
evaluate second param
apply    second param
apply    first param
apply    method
evaluate field
apply    field
evaluate static method
apply    static method
evaluate class
apply    class
2 x map in Ghent`,
      note: `Compare the output with the standard version above. Here evaluate and apply alternate, there all evaluations come first. Code that depends on this order needs care when it moves between systems.`
    }
  ]
};
