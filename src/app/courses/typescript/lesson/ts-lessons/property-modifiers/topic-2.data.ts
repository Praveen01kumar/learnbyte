import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. readonly: set once, then leave it alone`,
  level: `beginner`,
  paragraphs: [
    `A readonly property can be assigned in two places: at its declaration, and inside the constructor of the class that declares it. Every other assignment is refused with TS2540, including one in another method of the same class. The rule makes fields trustworthy. If you know the id was set at creation, you never have to search for the line that changed it.`,
    `The check looks at the declared type through which you write. That has a consequence worth knowing: the compiler allows you to pass an object with a readonly property to code that sees the same property as writable. readonly is a promise about this path to the value, and not about the value itself.`,
    `There is no cost at runtime, since the word is removed.`
  ],
  analogy: `The date of birth on an identity card is printed when the card is made. The address on the back can be updated with a sticker. Both are fields, only one of them has a "change" procedure.`,
  wrongCode: `class LibraryCard {
  readonly number: string;

  constructor(number: string) {
    this.number = number;
  }

  replace(newNumber: string): void {
    this.number = newNumber;
  }
}`,
  compilerError: `index.ts(9,10): error TS2540: Cannot assign to 'number' because it is a read-only property.`,
  code: `class LibraryCard {
  readonly number: string;
  readonly issuedIn = 2024;
  branch: string;

  constructor(number: string, branch: string) {
    this.number = number.padStart(6, "0");
    this.branch = branch;
  }

  replace(newNumber: string): LibraryCard {
    return new LibraryCard(newNumber, this.branch);
  }
}

const card = new LibraryCard("4821", "Harbour");
card.branch = "Old Town";
const replacement = card.replace("5507");
console.log(card.number, card.branch, card.issuedIn);
console.log(replacement.number, replacement.branch);`,
  compilerResult: `No errors.`,
  output: `004821 Old Town 2024
005507 Old Town`,
  note: `When a method seems to need a write to a readonly field, returning a new object is often the better design anyway.`,
  mistakes: [
    `Expecting readonly to freeze the object at runtime. Code compiled from JavaScript, or a caller using any, can still write.`,
    `Assigning a readonly field in a helper method called from the constructor. The compiler only accepts the assignment in the constructor body itself.`
  ],
  edgeCases: [
    `A subclass constructor cannot assign a readonly field declared in the parent. Pass the value up through super.`
  ],
  subsections: [
    {
      heading: `2.1 The container is fixed, the contents are not`,
      level: `intermediate`,
      paragraphs: [
        `readonly protects the reference stored in the field. If that reference points to an array, nobody can replace the array, yet everybody can push into it. For arrays you want the word twice: once in front of the property, once in front of the type.`,
        `For maps and sets the types ReadonlyMap and ReadonlySet play the same part. For nested objects, mark the inner properties too, or accept that only the outer level is guarded.`
      ],
      analogy: `Your parking space is assigned for the whole year and nobody may give it to someone else. What stands in it changes every morning.`,
      wrongCode: `class Expedition {
  readonly members: readonly string[] = ["Sora", "Leif"];
}

const arctic = new Expedition();
arctic.members.push("Stowaway");`,
      compilerError: `index.ts(6,16): error TS2339: Property 'push' does not exist on type 'readonly string[]'.`,
      code: `class Expedition {
  readonly gear: string[] = ["rope"];
  readonly members: readonly string[] = ["Sora", "Leif"];
}

const arctic = new Expedition();
arctic.gear.push("ice axe");

console.log(arctic.gear);
console.log([...arctic.members, "Ingrid"]);
console.log(arctic.members.length);`,
      compilerResult: `No errors.`,
      output: `[ 'rope', 'ice axe' ]
[ 'Sora', 'Leif', 'Ingrid' ]
2`,
      note: `The push into gear compiles, because its type is a normal array. That may be what you want. Just make it a decision.`
    },
    {
      heading: `2.2 readonly makes the inferred type narrower`,
      level: `intermediate`,
      paragraphs: [
        `Without an annotation, a writable field initialised with "metric" gets the type string, because you might assign something else later. A readonly field cannot change, so TypeScript keeps the literal type "metric". That is the same distinction you know from let and const.`,
        `Such literal fields are useful as tags. A class with readonly kind = "email" can take part in a discriminated union, and a switch on kind narrows to the right class.`
      ],
      analogy: `"We will meet somewhere in town" leaves the options open. A brass plate on the door that says "Room 12" is as specific as it gets, because nobody expects it to move.`,
      wrongCode: `class EmailAlert {
  kind = "email";
}

const channel: "email" | "siren" = new EmailAlert().kind;`,
      compilerError: `index.ts(5,7): error TS2322: Type 'string' is not assignable to type '"email" | "siren"'.`,
      code: `class EmailAlert {
  readonly kind = "email";
  constructor(readonly address: string) {}
}

class SirenAlert {
  readonly kind = "siren";
  constructor(readonly decibel: number) {}
}

function explain(alert: EmailAlert | SirenAlert): string {
  switch (alert.kind) {
    case "email":
      return \`mail to \${alert.address}\`;
    case "siren":
      return \`noise at \${alert.decibel} dB\`;
  }
}

console.log(explain(new EmailAlert("duty@example.com")));
console.log(explain(new SirenAlert(105)));`,
      compilerResult: `No errors.`,
      output: `mail to duty@example.com
noise at 105 dB`,
      note: `Adding : string to the readonly field throws the literal type away again. Leave the annotation out when you want the tag.`
    }
  ]
};
