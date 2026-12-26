import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Methods that lose their object`,
  level: `intermediate`,
  paragraphs: [
    `Reading a method without calling it gives you the bare function. const press = button.press copies a reference, and the connection to button is not part of it. A later press() runs with this set to undefined. The same happens when you hand button.press to a timer, to map, or to an event emitter, and when you destructure an object.`,
    `TypeScript does not report this by default. For the compiler, a method without a this declaration can be called in any way. That is a deliberate decision, since many methods never touch this. The price is that one of the best-known JavaScript bugs passes a strict build.`,
    `By declaring this on the method you opt in to the check. The method then says: I need my object. A detached call becomes TS2684. The compiler still allows you to copy the reference, because copying it is harmless.`
  ],
  analogy: `A remote control works because it was paired with one television. Lend somebody only the remote, and pressing the button on the bus does nothing.`,
  wrongCode: `class ParkingMeter {
  private minutes = 0;
  insertCoin(cents: number): number {
    this.minutes += cents / 5;
    return this.minutes;
  }
}

const meter = new ParkingMeter();
const pay = meter.insertCoin;
console.log(pay(50));`,
  compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'minutes')`,
  code: `class ParkingMeter {
  private minutes = 0;
  insertCoin(this: ParkingMeter, cents: number): number {
    this.minutes += cents / 5;
    return this.minutes;
  }
}

const meter = new ParkingMeter();
const pay = (cents: number): number => meter.insertCoin(cents);
console.log(pay(50));
console.log(pay(100));
console.log(meter.insertCoin(5));`,
  compilerResult: `No errors.`,
  output: `10
30
31`,
  note: `The first version compiled without a word and crashed. With this: ParkingMeter in the second version, the detached call would have been an error in your editor.`,
  mistakes: [
    `Believing that strict catches detached methods. noImplicitThis checks functions whose this is unknown, and in a method it is known.`,
    `Declaring this on the method and then asserting the error away at the call.`
  ],
  edgeCases: [
    `The typescript-eslint rule unbound-method finds such places without declarations in the code. It needs type information and makes the lint run slower.`
  ],
  subsections: [
    {
      heading: `2.1 Three repairs and what they cost`,
      level: `intermediate`,
      paragraphs: [
        `You can wrap the call in an arrow function, bind the method, or define it as an arrow function property in the class. The wrapper is the most readable at the place where the callback is passed. bind gives you a new function with this fixed for good. The class property makes every use safe, and creates one function per instance, which is not on the prototype.`,
        `For a handful of objects the difference in memory is irrelevant. For ten thousand list items it is not. A second drawback counts more in practice: a subclass cannot call an arrow property through super.`
      ],
      analogy: `You can accompany a guest to the right door, give him a map with the route drawn in, or build a signpost in front of every house. All work. The third is quite a lot of wood.`,
      wrongCode: `class Doorbell {
  rings = 0;
  ring(this: Doorbell): number {
    this.rings += 1;
    return this.rings;
  }
}

const front = new Doorbell();
const pressed = front.ring;
pressed();`,
      compilerError: `index.ts(11,1): error TS2684: The 'this' context of type 'void' is not assignable to method's 'this' of type 'Doorbell'.`,
      code: `class Doorbell {
  rings = 0;
  ring(this: Doorbell): number {
    this.rings += 1;
    return this.rings;
  }
  readonly silent = (): number => this.rings;
}

const front = new Doorbell();
const wrapped = () => front.ring();
const bound = front.ring.bind(front);
const { silent } = front;

wrapped();
bound();
console.log(silent(), Object.keys(front));
console.log(Object.getOwnPropertyNames(Doorbell.prototype));`,
      compilerResult: `No errors.`,
      output: `2 [ 'rings', 'silent' ]
[ 'constructor', 'ring' ]`,
      note: `The two lists show the difference: silent sits on the instance, ring on the prototype.`
    },
    {
      heading: `2.2 Interfaces that demand their object`,
      level: `intermediate`,
      paragraphs: [
        `A this parameter can also stand in an interface. All implementations are then checked in the same way at the call, and whoever writes an object of that type gets this without annotating anything. For plugin interfaces this is a cheap protection, as you cannot know what plugin authors do with their methods.`,
        `Destructuring is where it proves itself. const { play } = track looks harmless in a code review.`
      ],
      analogy: `The lift inspector writes "to be operated only with the cabin door closed" on the plate. It applies to every lift with that plate, whoever built it.`,
      wrongCode: `interface Track {
  title: string;
  play(this: Track): string;
}

const song: Track = {
  title: "Low Tide",
  play() {
    return "playing " + this.title;
  },
};

const { play } = song;
play();`,
      compilerError: `index.ts(14,1): error TS2684: The 'this' context of type 'void' is not assignable to method's 'this' of type 'Track'.`,
      code: `interface Track {
  title: string;
  play(this: Track): string;
}

const song: Track = {
  title: "Low Tide",
  play() {
    return "playing " + this.title;
  },
};

const { title } = song;
console.log(title);
console.log(song.play());
console.log(song.play.call({ ...song, title: "High Tide" }));`,
      compilerResult: `No errors.`,
      output: `Low Tide
playing Low Tide
playing High Tide`,
      note: `Data properties may be destructured as before. Only the methods that declare this are guarded.`
    }
  ]
};
