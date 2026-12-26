import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Writing your first decorator`,
  level: `beginner`,
  paragraphs: [
    `Now the same wrapping with the @ syntax. This is a standard decorator: TypeScript 5.0 or newer, no flag in tsconfig. You write a function that receives the method and returns a replacement, then put its name with an @ in front of the method. When the class is created, the runtime calls your function once and stores whatever it returns as the method.`,
    `Notice the timing. The decorator body runs one time, during the class definition, even if nobody ever creates an instance. The function it returns runs on every call. Mixing up these two moments causes most of the confusion beginners have, so the example prints in both.`,
    `The signature looks heavier than the body. This is the type of the object the method belongs to, Args and Return describe the method itself. Copy the shape for now; the method decorators lesson takes it apart piece by piece.`
  ],
  analogy: `A building gets a doorbell camera fitted on one afternoon. The electrician comes once. From then on the camera does its work each time somebody rings, without the electrician.`,
  code: `function traced<This, Args extends unknown[], Return>(
  method: (this: This, ...args: Args) => Return,
  context: ClassMethodDecoratorContext,
) {
  const name = String(context.name);
  console.log(\`decorating \${name}\`);
  return function (this: This, ...args: Args): Return {
    console.log(\`-> \${name}(\${args.join(", ")})\`);
    return method.call(this, ...args);
  };
}

class Jukebox {
  @traced
  play(title: string, volume: number): string {
    return \`playing \${title} at \${volume}\`;
  }
}

console.log("class is ready");
const jukebox = new Jukebox();
console.log(jukebox.play("Blue Lantern", 7));
console.log(jukebox.play("Slow Ferry", 3));`,
  compilerResult: `No errors. Arguments of play are still checked as string and number after decoration.`,
  output: `decorating play
class is ready
-> play(Blue Lantern, 7)
playing Blue Lantern at 7
-> play(Slow Ferry, 3)
playing Slow Ferry at 3`,
  note: `"decorating play" appears before "class is ready" and only once. If you expected it on every call, you put the code in the outer function instead of the returned one.`,
  mistakes: [
    `Doing work in the decorator body that belongs in the replacement. The body has no instance and no arguments, it only sees the method.`,
    `Writing the returned wrapper as an arrow function. It cannot receive this from the call, so every method that touches a field breaks.`
  ],
  edgeCases: [
    `A decorator that returns nothing leaves the method as it was. That is legal and useful for decorators that only take notes.`
  ],
  subsections: [
    {
      heading: `2.1 The two arguments of a standard decorator`,
      level: `beginner`,
      paragraphs: [
        `Every standard decorator, whatever it is attached to, is called with exactly two arguments. The first is the thing being decorated: the method function, the class, or undefined in the case of a field, which has no value yet. The second is a context object that describes the target.`,
        `The context always has kind and name. Class members add static, private and an access object, and addInitializer lets you schedule code for later. Since the context is a union tagged by kind, a check on context.kind narrows it like any discriminated union.`
      ],
      analogy: `A parcel arrives with a delivery slip. The parcel is what you work on. The slip says what it is, who it belongs to and how it was sent.`,
      code: `function describe(_value: unknown, context: DecoratorContext): void {
  if (context.kind === "class") {
    console.log(\`class \${context.name}\`);
    return;
  }
  const flags = [context.static ? "static" : "instance", context.private ? "private" : "public"];
  console.log(\`\${context.kind} \${String(context.name)} (\${flags.join(", ")})\`);
}

@describe
class Observatory {
  @describe static location = "Hill 9";
  @describe dome = "closed";
  @describe #battery = 80;

  @describe
  open(): string {
    this.dome = "open";
    return \`\${this.dome}, battery \${this.#battery}\`;
  }
}

console.log(new Observatory().open());`,
      compilerResult: `No errors.`,
      output: `method open (instance, public)
field location (static, public)
field dome (instance, public)
field #battery (instance, private)
class Observatory
open, battery 80`,
      note: `context.name can be a symbol, so wrap it in String() before you put it in a message. A template literal with a symbol would throw a TypeError.`
    },
    {
      heading: `2.2 Where an @ sign is allowed`,
      level: `beginner`,
      paragraphs: [
        `Decorators belong to classes. You can put them on a class, a method, a getter, a setter, a field, and on a field marked with the accessor keyword. Everything else is refused with TS1206: plain functions, variables, interfaces, constructors. Parameters are refused in the standard system and allowed only with the old flag.`,
        `Functions were left out on purpose. A function declaration is hoisted, meaning it can be called above the line where it is written, and nobody found a clean answer to what a decorator should do in the meantime. For a plain function you wrap by hand, as in the first topic.`
      ],
      analogy: `A parking permit is made for windscreens. Stick it on a bicycle and the warden will not give you a discount, he will tell you it does not belong there.`,
      wrongCode: `function audited(_value: unknown, _context: DecoratorContext): void {
  console.log("audited");
}

@audited
function closeRegister(): string {
  return "register closed";
}`,
      compilerError: `index.ts(5,1): error TS1206: Decorators are not valid here.`,
      code: `function audited<Args extends unknown[], Result>(label: string, task: (...args: Args) => Result) {
  return (...args: Args): Result => {
    console.log(\`audit: \${label}\`);
    return task(...args);
  };
}

const closeRegister = audited("close register", (cash: number) => \`register closed with \${cash}\`);
console.log(closeRegister(312));`,
      compilerResult: `No errors.`,
      output: `audit: close register
register closed with 312`,
      note: `After the @ you may write a name, a dotted path or a call, such as @rules.audited or @audited("x"). Anything more exotic, for example picking from an array, must stand in parentheses.`
    }
  ]
};
