import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Shared state, registries and static blocks`,
  level: `intermediate`,
  paragraphs: [
    `Static methods often work together with a private static field. One collects things, the other looks them up. A registry of exporters, a pool of connections, a table of units: all of them exist once per class.`,
    `The field is created when the class definition runs, at the time the module is first loaded, and it lives until the process ends. Modules are cached, so all importers share the same class and the same state.`,
    `This is convenient and it has a price. Hidden shared state couples parts of the program that seem unrelated. Tests influence one another through it. In a server, all users share it. Prefer an ordinary object that you create once and pass around, unless the data really is constant or belongs to the program as a whole.`
  ],
  analogy: `The whiteboard in the staff kitchen is handy for "who has the van today". It is a poor place for customer files, because everybody writes on it and nobody owns it.`,
  wrongCode: `class UnitTable {
  private static readonly metres = new Map([["ft", 0.3048], ["mi", 1609.344]]);

  static add(unit: string, inMetres: number): void {
    this.metres.set(unit, inMetres);
  }
}

UnitTable.metres.clear();`,
  compilerError: `index.ts(9,11): error TS2341: Property 'metres' is private and only accessible within class 'UnitTable'.`,
  code: `class UnitTable {
  private static readonly metres = new Map([["ft", 0.3048], ["mi", 1609.344]]);

  static add(unit: string, inMetres: number): void {
    if (UnitTable.metres.has(unit)) {
      throw new Error(\`unit \${unit} already exists\`);
    }
    UnitTable.metres.set(unit, inMetres);
  }

  static toMetres(amount: number, unit: string): number {
    const factor = UnitTable.metres.get(unit);
    if (factor === undefined) {
      throw new Error(\`unknown unit \${unit}\`);
    }
    return Math.round(amount * factor * 100) / 100;
  }
}

UnitTable.add("fathom", 1.8288);
console.log(UnitTable.toMetres(6, "ft"));
console.log(UnitTable.toMetres(10, "fathom"));`,
  compilerResult: `No errors.`,
  output: `1.83
18.29`,
  note: `Refusing to overwrite an entry turns a silent clash between two modules into an error at startup.`,
  mistakes: [
    `Keeping per-user data in a static field of a server class. The next request sees it.`,
    `Resetting statics by hand between tests. If you need a reset method, the state wants to be an instance.`
  ],
  edgeCases: [
    `Two copies of a package in node_modules mean two classes and two sets of static state. This is a classic cause of "I registered it, and it is not there".`
  ],
  subsections: [
    {
      heading: `4.1 static blocks for setup that needs statements`,
      level: `intermediate`,
      paragraphs: [
        `A static field can be initialised with one expression. If you need a loop, a try block or two fields that depend on one another, use a static block, available since TypeScript 4.4. It runs once, while the class is being defined, in the order in which it appears among the static fields.`,
        `Inside the block, this is the class and private members are accessible. That makes it possible to give one trusted function access to a private member without making the member public.`
      ],
      analogy: `Before a shop opens for the first time someone fills the shelves and tests the till. It happens once, behind closed doors, and customers never see that shift.`,
      wrongCode: `class MorseCode {
  private static readonly codes: ReadonlyMap<string, string>;

  static {
    this.codes = new Map([["s", "..."], ["o", "---"]]);
  }

  static encode(text: string): string {
    return [...text].map((letter) => MorseCode.codes.get(letter) ?? "?").join(" ");
  }
}`,
      compilerError: `index.ts(5,10): error TS2540: Cannot assign to 'codes' because it is a read-only property.`,
      code: `class MorseCode {
  private static codes: ReadonlyMap<string, string>;

  static {
    const table = new Map<string, string>();
    for (const pair of "s:... o:--- e:. t:-".split(" ")) {
      const [letter = "", code = ""] = pair.split(":");
      table.set(letter, code);
    }
    this.codes = table;
  }

  static encode(text: string): string {
    return [...text].map((letter) => MorseCode.codes.get(letter) ?? "?").join(" ");
  }
}

console.log(MorseCode.encode("sos"));
console.log(MorseCode.encode("toast"));`,
      compilerResult: `No errors.`,
      output: `... --- ...
- --- ? ... -`,
      note: `TypeScript 5.0 refuses to assign a readonly static in a static block, although a constructor may assign readonly fields. Leave readonly off the private field, as here, or compute the value in a helper and initialise the field with it.`
    },
    {
      heading: `4.2 Order of static initialisation`,
      level: `advanced`,
      paragraphs: [
        `Static fields and blocks run from top to bottom. A field that uses another one must come after it. The compiler reports TS2729 for a direct read of a later field. If the read is hidden inside a method that is called during initialisation, there is no warning and the value is undefined.`,
        `Methods are defined before any static field is initialised, so calling a static method from an initialiser works wherever the method is written.`
      ],
      analogy: `You can phone a colleague who sits at the far end of the corridor. You cannot read the report he has not written yet.`,
      wrongCode: `class PrintShop {
  static readonly posterPrice = PrintShop.sheetPrice * 4;
  static readonly sheetPrice = 3;
}`,
      compilerError: `index.ts(2,43): error TS2729: Property 'sheetPrice' is used before its initialization.`,
      code: `class PrintShop {
  static readonly sheetPrice = 3;
  static readonly posterPrice = PrintShop.withMargin(PrintShop.sheetPrice * 4);

  private static withMargin(cost: number): number {
    return cost * 1.5;
  }
}

class HastyShop {
  static readonly early = HastyShop.readLater();
  static readonly late: number = 9;

  private static readLater(): number {
    return HastyShop.late;
  }
}

console.log(PrintShop.posterPrice);
console.log(HastyShop.early, HastyShop.late);`,
      compilerResult: `No errors.`,
      output: `18
undefined 9`,
      note: `HastyShop.early is typed as number and holds undefined. Keep static initialisers boring and this cannot happen.`
    }
  ]
};
