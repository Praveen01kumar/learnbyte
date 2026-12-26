import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Detached methods and the lost this`,
  level: `intermediate`,
  paragraphs: [
    `A method finds its data through this, and this is decided at the call. Store the method in a variable, or pass it as a callback, and the object in front of the dot is gone. In strict mode code this is then undefined and the call fails.`,
    `TypeScript does not report it by default. A method's type records parameters and return value, not the object it belongs to. The compiler only complains if the method declares what this has to be.`,
    `The fix is short. Pass an arrow function that performs the call on the object, or bind the method. Both keep the dot and the object together.`
  ],
  analogy: `A waiter who knows your table can bring "the same again". Send a stranger with those words into the kitchen and nobody knows what he is talking about.`,
  wrongCode: `const volumeKnob = {
  level: 3,
  describe() {
    return \`volume \${this.level}\`;
  },
};

const describe = volumeKnob.describe;
console.log(describe());`,
  compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'level')`,
  code: `const volumeKnob = {
  level: 3,
  describe() {
    return \`volume \${this.level}\`;
  },
};

const viaArrow = () => volumeKnob.describe();
const viaBind = volumeKnob.describe.bind(volumeKnob);

volumeKnob.level = 7;
console.log(viaArrow());
console.log(viaBind());`,
  compilerResult: `No errors.`,
  output: `volume 7
volume 7`,
  note: `typescript-eslint has a rule named unbound-method that finds these cases, since the compiler does not.`,
  mistakes: [
    `Passing object.method to setTimeout, addEventListener or then without an arrow function.`,
    `"Fixing" it by turning the method into an arrow function inside an object literal. There, this refers to the surrounding scope and not to the object.`
  ],
  edgeCases: [
    `bind creates a new function on every call. Removing an event listener needs the very same function, so keep the bound one in a variable.`
  ],
  subsections: [
    {
      heading: `5.1 Declaring what this must be`,
      level: `intermediate`,
      paragraphs: [
        `A function can state its expected receiver with a first parameter named this. It is not a real parameter. It disappears from the emitted JavaScript and callers do not pass it. Its only purpose is to let the compiler compare the object in front of the dot with the declared type.`,
        `With this in place, the detached call no longer compiles. The method is still an ordinary method, just with better documentation.`
      ],
      analogy: `A key labelled "only for the boiler room" is as easy to steal as any other. But the label makes you stop before trying it on the front door.`,
      wrongCode: `interface Mixer {
  gain: number;
  boost(this: Mixer, by: number): number;
}

const mixer: Mixer = {
  gain: 2,
  boost(by) {
    return this.gain + by;
  },
};

const boost = mixer.boost;
boost(3);`,
      compilerError: `index.ts(14,1): error TS2684: The 'this' context of type 'void' is not assignable to method's 'this' of type 'Mixer'.`,
      code: `interface Mixer {
  gain: number;
  boost(this: Mixer, by: number): number;
}

const mixer: Mixer = {
  gain: 2,
  boost(this: Mixer, by: number): number {
    return this.gain + by;
  },
};

console.log(mixer.boost(3));
console.log(mixer.boost.call({ gain: 10, boost: mixer.boost }, 3));`,
      compilerResult: `No errors.`,
      emittedJs: `const mixer = {
    gain: 2,
    boost(by) {
        return this.gain + by;
    },
};
console.log(mixer.boost(3));
console.log(mixer.boost.call({ gain: 10, boost: mixer.boost }, 3));`,
      output: `5
13`,
      note: `Look at the emitted JavaScript: boost has one parameter, by. The this entry was only for the checker.`
    },
    {
      heading: `5.2 Built-in methods as callbacks`,
      level: `intermediate`,
      paragraphs: [
        `Handing a function straight to map looks elegant, and it goes wrong when the function has optional parameters. map passes three arguments: element, index and the array. parseInt takes two, text and radix, so the index lands in the radix.`,
        `The types line up perfectly. An index is a number and a radix is a number. No compiler can know that you did not mean it. An arrow function that passes exactly one argument removes the doubt.`
      ],
      analogy: `You tell a helper "stamp whatever I hand you". You hand over a letter together with a page number, and he sets the date on the stamp to that number.`,
      wrongCode: `const channelTexts = ["10", "10", "10"];
console.log(channelTexts.map(parseInt).join(" "));`,
      compilerError: `No compiler error. At runtime:
10 NaN 2`,
      code: `const channelTexts = ["10", "10", "10"];

console.log(channelTexts.map((text) => parseInt(text, 10)).join(" "));
console.log(channelTexts.map(Number).join(" "));`,
      compilerResult: `No errors.`,
      output: `10 10 10
10 10 10`,
      note: `Number is safe to pass directly, because it ignores everything after its first argument. When you are not sure about a function, write the arrow.`
    }
  ]
};
