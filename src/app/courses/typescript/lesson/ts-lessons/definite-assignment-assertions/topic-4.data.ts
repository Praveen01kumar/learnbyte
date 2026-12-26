import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. What ends up in the JavaScript`,
  level: `advanced`,
  paragraphs: [
    `The mark is erased. The field declaration is not necessarily. That is a difference between variables and class fields which is worth a careful look.`,
    `With a target of ES2022 or later, TypeScript emits class fields as real JavaScript fields. name!: string becomes name; in the class body, and that line does something: it creates an own property with the value undefined when the object is constructed. With older targets the default is to emit nothing, and the property appears only once you assign it.`,
    `The option in charge is useDefineForClassFields. Its default depends on the target, which is why the same class can behave differently in two projects.`
  ],
  analogy: `A form with an empty box "Middle name" and a form without that box both say nothing about your middle name. A clerk who counts the boxes gets two different answers.`,
  tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "strict": true,
    "useDefineForClassFields": true
  }
}`,
  code: `class Telescope {
  lens!: string;
  mirrorMm = 200;
}

const dome = new Telescope();
console.log("lens" in dome, dome.lens);
console.log(Object.keys(dome));`,
  compilerResult: `No errors.`,
  emittedJs: `class Telescope {
    lens;
    mirrorMm = 200;
}
const dome = new Telescope();
console.log("lens" in dome, dome.lens);
console.log(Object.keys(dome));`,
  output: `true undefined
[ 'lens', 'mirrorMm' ]`,
  note: `The field lens exists on the object, with undefined in it. Code that tests with in or loops over the keys will see it.`,
  mistakes: [
    `Concluding from the word "erased" that the field declaration has no effect at runtime.`,
    `Copying a tsconfig with another target into an existing project without testing classes that rely on this behaviour.`
  ],
  edgeCases: [
    `Angular projects often set useDefineForClassFields to false because older patterns rely on the previous order of initialisation. Look at the tsconfig before you reason about fields.`
  ],
  subsections: [
    {
      heading: `4.1 A subclass field that wipes data`,
      level: `advanced`,
      paragraphs: [
        `Now combine this with inheritance. A base class fills properties in its constructor, for example by copying a database row with Object.assign. The subclass lists the columns with exclamation marks to get types. In JavaScript the fields of the subclass are initialised after the base constructor has returned. So lens; runs last and overwrites the freshly copied value with undefined.`,
        `There is no compiler error. Users of ORMs know this one well: queries work, the log shows the row, and every property on the model is undefined.`
      ],
      analogy: `Movers carry your furniture into the new flat, and then the cleaners arrive with the instruction "empty all rooms". Each team did precisely what it was told.`,
      wrongCode: `class Row {
  constructor(data: object) {
    Object.assign(this, data);
  }
}

class Guitar extends Row {
  maker!: string;
  strings!: number;
}

const guitar = new Guitar({ maker: "Hopf", strings: 6 });
console.log(guitar.maker, guitar.strings);`,
      compilerError: `No compiler error. At runtime:
undefined undefined`,
      code: `class Row {
  constructor(data: object) {
    Object.assign(this, data);
  }
}

class Guitar extends Row {
  declare maker: string;
  declare strings: number;
}

const guitar = new Guitar({ maker: "Hopf", strings: 6 });
console.log(guitar.maker, guitar.strings);`,
      compilerResult: `No errors.`,
      emittedJs: `class Row {
    constructor(data) {
        Object.assign(this, data);
    }
}
class Guitar extends Row {
}
const guitar = new Guitar({ maker: "Hopf", strings: 6 });
console.log(guitar.maker, guitar.strings);`,
      output: `Hopf 6`,
      note: `With declare the emitted subclass is empty, so there is nothing left that could overwrite the data. That keyword needs TypeScript 3.7 or later.`
    },
    {
      heading: `4.2 Choosing between declare and the mark`,
      level: `advanced`,
      paragraphs: [
        `Both silence the initialisation check, but they mean different things. The mark says: this class owns the field, and it will be assigned in time. declare says: the field is created elsewhere, I only describe its type.`,
        `As a rule, use declare when a base class or a foreign mechanism has already created the property at construction, and the mark when the assignment comes later. The two cannot be combined on one field.`
      ],
      analogy: `"I will get a dog" and "there is a dog here already" lead to different purchases, even if both sentences explain the bowl on the floor.`,
      wrongCode: `class Lamp {
  declare watts!: number;
}`,
      compilerError: `index.ts(2,16): error TS1255: A definite assignment assertion '!' is not permitted in this context.`,
      code: `class Fixture {
  constructor(settings: Record<string, number>) {
    Object.assign(this, settings);
  }
}

class Lamp extends Fixture {
  declare watts: number;
  room!: string;

  installIn(room: string): string {
    this.room = room;
    return \`\${this.watts} W in the \${this.room}\`;
  }
}

const lamp = new Lamp({ watts: 9 });
console.log(Object.keys(lamp));
console.log(lamp.installIn("hall"));`,
      compilerResult: `No errors.`,
      output: `[ 'watts', 'room' ]
9 W in the hall`,
      note: `The printed keys show both effects: watts came from the base class and survived, room was created by the field declaration and is still undefined at that time.`
    }
  ]
};
