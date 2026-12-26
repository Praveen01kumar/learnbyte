import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Visibility, statics and accessors`,
  level: `intermediate`,
  paragraphs: [
    `A subclass may open a protected method up by making it public. The other direction is an error, TS2415. The reason is substitution again: whoever holds the base type may call the public method, and the subclass cannot take that right away.`,
    `Private methods are not overridden at all. A subclass that declares a method with the same name does not compile, as the two are separate declarations of a private member. With #private names it is allowed, and the two methods live side by side without knowing of each other.`,
    `Accessors and fields are different kinds of members and cannot replace each other. TypeScript reports TS2610 and TS2611. At runtime a field sits on the object and an accessor on the prototype, and mixing them would hide one of them in ways that surprise everybody.`
  ],
  analogy: `A tenant may invite guests into the living room even if the landlord never did. He may not lock the staircase that all the others use.`,
  wrongCode: `class Archive {
  search(term: string): string {
    return \`results for \${term}\`;
  }
}

class SecretArchive extends Archive {
  protected override search(term: string): string {
    return \`hidden results for \${term}\`;
  }
}`,
  compilerError: `index.ts(7,7): error TS2415: Class 'SecretArchive' incorrectly extends base class 'Archive'.
  Property 'search' is protected in type 'SecretArchive' but public in type 'Archive'.`,
  code: `class Archive {
  protected normalize(term: string): string {
    return term.trim();
  }
  search(term: string): string {
    return \`results for "\${this.normalize(term)}"\`;
  }
}

class CaseFreeArchive extends Archive {
  override normalize(term: string): string {
    return super.normalize(term).toLowerCase();
  }
}

const archive = new CaseFreeArchive();
console.log(archive.normalize("  Harbour "), "/", archive.search("  Harbour "));`,
  compilerResult: `No errors.`,
  output: `harbour / results for "harbour"`,
  note: `Leaving out the modifier in the subclass makes the method public, as here. If you did not intend that, repeat protected.`,
  mistakes: [
    `Making a method private to "protect" it and then wondering why a subclass cannot adapt it. Use protected for methods meant for overriding.`,
    `Opening up a protected method without need. Afterwards strangers can call it, and you cannot take it back.`
  ],
  edgeCases: [
    `JavaScript has no final keyword and neither has TypeScript. A #private method is the closest thing to a method that cannot be overridden.`
  ],
  subsections: [
    {
      heading: `4.1 Overriding static methods`,
      level: `intermediate`,
      paragraphs: [
        `Static methods are inherited too, because the constructor of the subclass has the constructor of the base as its prototype. They can be overridden with the same keyword, and super works in them as well. An incompatible signature is reported as TS2417, with "class static side" in the message.`,
        `Inside a static method, this refers to the class on which the call was made. That allows factories in the base class that create instances of the subclass.`
      ],
      analogy: `The headquarters publishes a standard letter. Each branch may print its own version, and a letter ordered at the branch comes from the branch.`,
      wrongCode: `class Voucher {
  static prefix(): string {
    return "V";
  }
}

class GiftVoucher extends Voucher {
  static override prefix(): number {
    return 7;
  }
}`,
      compilerError: `index.ts(7,7): error TS2417: Class static side 'typeof GiftVoucher' incorrectly extends base class static side 'typeof Voucher'.
  The types returned by 'prefix()' are incompatible between these types.
    Type 'number' is not assignable to type 'string'.`,
      code: `class Voucher {
  static prefix(): string {
    return "V";
  }
  static nextCode(counter: number): string {
    return \`\${this.prefix()}-\${String(counter).padStart(4, "0")}\`;
  }
}

class GiftVoucher extends Voucher {
  static override prefix(): string {
    return \`\${super.prefix()}G\`;
  }
}

console.log(Voucher.nextCode(12), GiftVoucher.nextCode(12));`,
      compilerResult: `No errors.`,
      output: `V-0012 VG-0012`,
      note: `If the base class wrote Voucher.prefix() instead of this.prefix(), the override would be ignored.`
    },
    {
      heading: `4.2 Overriding getters and setters`,
      level: `intermediate`,
      paragraphs: [
        `Getters may be overridden by getters, and super.name reads the inherited one. Watch out when the base has a pair of getter and setter. Override only the getter, and the setter disappears for the subclass. Assignments then fail with a TypeError in strict mode code.`,
        `The lookup finds the accessor property of the subclass, which consists of a getter only, and does not look further.`
      ],
      analogy: `Someone replaces a door handle and mounts a knob on the outside only. From inside, the door can still be pushed. From outside it no longer opens.`,
      wrongCode: `class Heater {
  protected level = 2;
  get power(): number {
    return this.level;
  }
}

class EcoHeater extends Heater {
  override power = 1;
}`,
      compilerError: `index.ts(9,12): error TS2610: 'power' is defined as an accessor in class 'Heater', but is overridden here in 'EcoHeater' as an instance property.`,
      code: `class Heater {
  protected level = 2;
  get power(): number {
    return this.level;
  }
  set power(value: number) {
    this.level = value;
  }
}

class EcoHeater extends Heater {
  override get power(): number {
    return super.power;
  }
  override set power(value: number) {
    super.power = Math.min(value, 3);
  }
}

const heater = new EcoHeater();
heater.power = 9;
console.log(heater.power);`,
      compilerResult: `No errors.`,
      output: `3`,
      note: `Always override both halves of a pair, even if one of them only passes the call on to super.`
    }
  ]
};
