import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Parameter properties and inheritance`,
  level: `intermediate`,
  paragraphs: [
    `A subclass inherits the fields its parent created through the shorthand, private ones included, although it cannot access those. The important habit is this: in the child, do not repeat the modifier for a value you only pass on. Take it as a plain parameter and give it to super.`,
    `Repeat the modifier and the child declares a second property of the same name. With public or readonly members that compiles and assigns the same value twice, which is wasteful and confusing. With private members the compiler refuses, because two classes in one chain may not both own a private member with one name.`,
    `Values that are new in the child use the shorthand as usual.`
  ],
  analogy: `When you join a club through your sister's family membership, the club has her address already. You add your own phone number. Writing the address on a second card only creates the chance that the two will differ.`,
  wrongCode: `class Membership {
  constructor(private readonly holder: string) {}
}

class FamilyMembership extends Membership {
  constructor(private readonly holder: string, readonly children: number) {
    super(holder);
  }
}`,
  compilerError: `index.ts(5,7): error TS2415: Class 'FamilyMembership' incorrectly extends base class 'Membership'.
  Types have separate declarations of a private property 'holder'.`,
  code: `class Membership {
  constructor(protected readonly holder: string, readonly yearlyFee: number) {}

  card(): string {
    return \`\${this.holder}, fee \${this.yearlyFee}\`;
  }
}

class FamilyMembership extends Membership {
  constructor(holder: string, readonly children: number) {
    super(holder, 60 + children * 10);
  }

  override card(): string {
    return \`\${super.card()}, \${this.children} children\`;
  }
}

console.log(new Membership("Ola Berg", 40).card());
console.log(new FamilyMembership("Mina Falk", 3).card());`,
  compilerResult: `No errors.`,
  output: `Ola Berg, fee 40
Mina Falk, fee 90, 3 children`,
  note: `Read the child's constructor aloud: holder passes through, children stays here. The modifiers tell the story.`,
  mistakes: [
    `Copying the parent's constructor with all modifiers into the child. Keep the modifier only on what is new.`,
    `Changing private to protected in the parent just so the child can redeclare it. Pass it to super and use the inherited one.`
  ],
  edgeCases: [
    `If the child adds nothing, leave its constructor out completely. JavaScript forwards the arguments to the parent.`
  ],
  subsections: [
    {
      heading: `4.1 super comes before the assignments`,
      level: `intermediate`,
      paragraphs: [
        `The generated assignments write to this, and in a subclass this does not exist until super has returned. The compiler therefore places them directly after the super call. Your own code before super may prepare arguments, as long as it stays away from this. That freedom came with TypeScript 4.6; earlier versions wanted super to be the very first statement.`,
        `super must be a statement at the top level of the constructor. Hide it in an if block and TypeScript reports TS2401, because it would no longer know where to put the assignments.`
      ],
      analogy: `You may pack your suitcase before the hotel has a room for you. You cannot hang your shirts in the wardrobe until the key works.`,
      wrongCode: `class Voucher {
  constructor(readonly code: string) {}
}

class GiftVoucher extends Voucher {
  constructor(code: string, readonly sender: string) {
    if (code.length > 3) {
      super(code);
    } else {
      super("GIFT-" + code);
    }
  }
}`,
      compilerError: `index.ts(8,7): error TS2401: A 'super' call must be a root-level statement within a constructor of a derived class that contains initialized properties, parameter properties, or private identifiers.`,
      code: `class Voucher {
  constructor(readonly code: string) {}
}

class GiftVoucher extends Voucher {
  constructor(code: string, readonly sender: string) {
    const fullCode = code.length > 3 ? code : "GIFT-" + code;
    super(fullCode);
  }
}

const voucher = new GiftVoucher("77", "Aunt Vera");
console.log(voucher.code, "from", voucher.sender);`,
      compilerResult: `No errors.`,
      emittedJs: `class Voucher {
    code;
    constructor(code) {
        this.code = code;
    }
}
class GiftVoucher extends Voucher {
    sender;
    constructor(code, sender) {
        const fullCode = code.length > 3 ? code : "GIFT-" + code;
        super(fullCode);
        this.sender = sender;
    }
}
const voucher = new GiftVoucher("77", "Aunt Vera");
console.log(voucher.code, "from", voucher.sender);`,
      output: `GIFT-77 from Aunt Vera`,
      note: `In the emitted code you can see the assignment of sender sitting right below super(fullCode).`
    },
    {
      heading: `4.2 override on a parameter property`,
      level: `advanced`,
      paragraphs: [
        `Once in a while you do want to redeclare an inherited property, usually to give it a more specific type. The shorthand supports override for that purpose. With the compiler option noImplicitOverride the word is required.`,
        `Both classes then assign the field: the parent through its own shorthand, the child afterwards. They store the same value, so nothing breaks. The child merely knows more about it.`
      ],
      analogy: `The hotel lists you as "guest, vegetarian". The kitchen keeps its own card on the same guest with the exact allergies. Same person, more detail for the people who need it.`,
      wrongCode: `interface Contact {
  email: string;
}

class Subscriber {
  constructor(readonly contact: Contact) {}
}

class PressSubscriber extends Subscriber {
  constructor(readonly contact: Contact & { outlet: string }) {
    super(contact);
  }
}`,
      compilerError: `index.ts(10,15): error TS4115: This parameter property must have an 'override' modifier because it overrides a member in base class 'Subscriber'.`,
      code: `interface Contact {
  email: string;
}

interface PressContact extends Contact {
  outlet: string;
}

class Subscriber {
  constructor(readonly contact: Contact) {}
  address(): string {
    return this.contact.email;
  }
}

class PressSubscriber extends Subscriber {
  constructor(override readonly contact: PressContact) {
    super(contact);
  }
  greeting(): string {
    return \`Dear \${this.contact.outlet} (\${this.address()})\`;
  }
}

const press = new PressSubscriber({ email: "desk@example.com", outlet: "Coast Weekly" });
console.log(press.greeting());`,
      compilerResult: `No errors.`,
      output: `Dear Coast Weekly (desk@example.com)`,
      note: `If the child only needs the type and not a second assignment, a declare field above the constructor does the same without extra output.`
    }
  ]
};
