import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. The accessor keyword: a pair without the typing`,
  level: `advanced`,
  paragraphs: [
    `TypeScript 4.9 introduced auto-accessors. Write accessor in front of a field and the compiler creates a private storage field, a getter and a setter. The result behaves like a plain property, and it is a real accessor on the prototype.`,
    `Why would you want a getter and setter that do nothing? There are two good reasons. Standard decorators can wrap an auto-accessor and add behaviour to reads and writes, which they cannot do for a normal field after its creation. And a subclass may override the property with its own get and set, because both are accessors.`,
    `If neither applies, use a normal field. The keyword follows a decorators proposal for JavaScript, so it is not a private invention of TypeScript, but engines do not run it natively and the compiler rewrites it.`
  ],
  analogy: `Some flats are built with an empty pipe in the wall. It does nothing on the day you move in. Two years later you want a cable there, and nobody has to open the wall.`,
  wrongCode: `class Speaker {
  volume = 5;
}

class LimitedSpeaker extends Speaker {
  override get volume(): number {
    return super.volume;
  }
  override set volume(value: number) {
    super.volume = Math.min(value, 7);
  }
}`,
  compilerError: `index.ts(6,16): error TS2611: 'volume' is defined as a property in class 'Speaker', but is overridden here in 'LimitedSpeaker' as an accessor.`,
  code: `class Speaker {
  accessor volume = 5;
}

class LimitedSpeaker extends Speaker {
  override get volume(): number {
    return super.volume;
  }
  override set volume(value: number) {
    super.volume = Math.min(value, 7);
  }
}

const speakers = [new Speaker(), new LimitedSpeaker()];
for (const speaker of speakers) {
  speaker.volume = 11;
  console.log(speaker.constructor.name, speaker.volume);
}`,
  compilerResult: `No errors.`,
  output: `Speaker 11
LimitedSpeaker 7`,
  note: `The only difference between the two blocks is one word in the parent class.`,
  mistakes: [
    `Sprinkling accessor over all fields "for later". You lose enumerability and gain nothing until a decorator or subclass needs it.`,
    `Combining accessor with readonly. An auto-accessor always has a setter, so the compiler rejects the pair with TS1243.`
  ],
  edgeCases: [
    `The storage is a #private field, so an auto-accessor needs target ES2015 or later. With older targets such as ES5 the compiler refuses.`
  ],
  subsections: [
    {
      heading: `6.1 What accessor turns into`,
      level: `advanced`,
      paragraphs: [
        `The emitted code answers most questions. There is a #private field with a generated name, and a getter and a setter that read and write it. Nothing else can reach the storage, not even other methods of your class. They go through the accessor like everyone else.`,
        `Static auto-accessors work as well and keep their storage on the class.`
      ],
      analogy: `A hotel minibar with a sensor looks like a fridge. The bottles stand on a plate that nobody touches directly, and every movement passes the sensor, also when housekeeping does it.`,
      wrongCode: `class Fridge {
  accessor bottles = 6;

  peek(): number {
    return this.#bottles;
  }
}`,
      compilerError: `index.ts(5,17): error TS2551: Property '#bottles' does not exist on type 'Fridge'. Did you mean 'bottles'?`,
      code: `class Fridge {
  accessor bottles = 6;

  takeOne(): number {
    this.bottles -= 1;
    return this.bottles;
  }
}

const fridge = new Fridge();
console.log(fridge.takeOne());
console.log(Object.keys(fridge), JSON.stringify(fridge));`,
      compilerResult: `No errors.`,
      emittedJs: `class Fridge {
    #bottles_accessor_storage = 6;
    get bottles() { return this.#bottles_accessor_storage; }
    set bottles(value) { this.#bottles_accessor_storage = value; }
    takeOne() {
        this.bottles -= 1;
        return this.bottles;
    }
}
const fridge = new Fridge();
console.log(fridge.takeOne());
console.log(Object.keys(fridge), JSON.stringify(fridge));`,
      output: `5
[] {}`,
      note: `The JSON is an empty object. With accessor even the storage is invisible, so classes that get serialised need a toJSON.`
    },
    {
      heading: `6.2 Decorating an auto-accessor`,
      level: `advanced`,
      paragraphs: [
        `A standard decorator (TypeScript 5.0) on an auto-accessor receives an object with the original get and set, and may return replacements. It can also return an init function that adjusts the initial value. The type parameters of the built-in helper types tie it to a certain class and value type, so you cannot put a number decorator on a string.`,
        `This is how a check can be written once and reused on ten properties. The accessor decorator types described here belong to standard decorators. With experimentalDecorators, which Angular 16 and NestJS use, decorators have a different signature.`
      ],
      analogy: `A parking barrier is the same product at every entrance. You order it with the maximum height, and the shop does not build a new barrier from scratch for each car park.`,
      wrongCode: `function atMost(limit: number) {
  return function <T>(
    target: ClassAccessorDecoratorTarget<T, number>,
    _context: ClassAccessorDecoratorContext<T, number>,
  ): ClassAccessorDecoratorResult<T, number> {
    return {
      set(value) {
        target.set.call(this, Math.min(value, limit));
      },
    };
  };
}

class ElevatorSign {
  @atMost(8) accessor floor = "ground";
}`,
      compilerError: `index.ts(15,4): error TS1240: Unable to resolve signature of property decorator when called as an expression.
  Argument of type 'ClassAccessorDecoratorTarget<ElevatorSign, string>' is not assignable to parameter of type 'ClassAccessorDecoratorTarget<ElevatorSign, number>'.
    Type 'string' is not assignable to type 'number'.
index.ts(15,4): error TS1270: Decorator function return type 'ClassAccessorDecoratorResult<ElevatorSign, number>' is not assignable to type 'void | ClassAccessorDecoratorResult<ElevatorSign, string>'.
  Type 'ClassAccessorDecoratorResult<ElevatorSign, number>' is not assignable to type 'ClassAccessorDecoratorResult<ElevatorSign, string>'.
    Type 'number' is not assignable to type 'string'.`,
      code: `function atMost(limit: number) {
  return function <T>(
    target: ClassAccessorDecoratorTarget<T, number>,
    context: ClassAccessorDecoratorContext<T, number>,
  ): ClassAccessorDecoratorResult<T, number> {
    return {
      init(value) {
        return Math.min(value, limit);
      },
      set(value) {
        if (value > limit) {
          console.log(\`\${String(context.name)}: \${value} lowered to \${limit}\`);
        }
        target.set.call(this, Math.min(value, limit));
      },
    };
  };
}

class Elevator {
  @atMost(8) accessor people = 0;
  @atMost(630) accessor kilos = 0;
}

const elevator = new Elevator();
elevator.people = 11;
elevator.kilos = 500;
console.log(elevator.people, elevator.kilos);`,
      compilerResult: `No errors.`,
      output: `people: 11 lowered to 8
8 500`,
      note: `No get is returned, so the original getter stays in place. Return only the parts you want to change.`
    }
  ]
};
