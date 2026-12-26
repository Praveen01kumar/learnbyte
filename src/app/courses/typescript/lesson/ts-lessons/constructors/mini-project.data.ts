import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Boarding pass desk`,
  description: [
    `An airline desk issues boarding passes from raw input. The passport number is checked once by a private constructor with a static factory. The pass itself takes an options object with defaults, a subclass adds lounge access through super, and the desk receives its number generator by injection, so the program prints the same result on every run.`,
    `Run it, then make two changes. Call new PassportNumber directly and read the error. After that, give BusinessPass a field initialiser that uses a constructor argument and see what the compiler has to say.`
  ],
  code: `class PassportNumber {
  private constructor(readonly value: string) {}

  static parse(input: string): PassportNumber | undefined {
    const cleaned = input.trim().toUpperCase();
    return /^[A-Z]{2}\\d{6}$/.test(cleaned) ? new PassportNumber(cleaned) : undefined;
  }
}

interface PassOptions {
  passenger: string;
  passport: PassportNumber;
  bags?: number;
}

class BoardingPass {
  readonly passenger: string;
  readonly bags: number;
  private readonly passport: PassportNumber;

  constructor(readonly code: string, { passenger, passport, bags = 0 }: PassOptions) {
    if (bags < 0 || bags > 3) {
      throw new RangeError(\`\${bags} bags is not possible\`);
    }
    this.passenger = passenger;
    this.passport = passport;
    this.bags = bags;
  }

  print(): string {
    return \`\${this.code} \${this.passenger} (\${this.passport.value}) bags: \${this.bags}\`;
  }
}

class BusinessPass extends BoardingPass {
  readonly lounge: string;

  constructor(code: string, options: PassOptions, terminal: "A" | "B") {
    super(\`\${code}-B\`, options);
    this.lounge = terminal === "A" ? "Skyline" : "Harbour";
  }

  override print(): string {
    return \`\${super.print()} lounge: \${this.lounge}\`;
  }
}

class Desk {
  constructor(private readonly nextCode: () => string) {}

  issue(passenger: string, passportText: string, bags?: number, terminal?: "A" | "B"): string {
    const passport = PassportNumber.parse(passportText);
    if (passport === undefined) {
      return \`\${passenger}: passport "\${passportText}" rejected\`;
    }
    const options: PassOptions = { passenger, passport, bags };
    try {
      const pass =
        terminal === undefined
          ? new BoardingPass(this.nextCode(), options)
          : new BusinessPass(this.nextCode(), options, terminal);
      return pass.print();
    } catch (error) {
      return \`\${passenger}: \${error instanceof Error ? error.message : "failed"}\`;
    }
  }
}

let counter = 40;
const desk = new Desk(() => \`LB\${(counter += 1)}\`);

console.log(desk.issue("Hana", "nl123456", 1));
console.log(desk.issue("Pavel", "CZ998877", undefined, "B"));
console.log(desk.issue("Rosa", "12-ABC"));
console.log(desk.issue("Theo", "GR445566", 7));`,
  compilerResult: `No errors.`,
  output: `LB41 Hana (NL123456) bags: 1
LB42-B Pavel (CZ998877) bags: 0 lounge: Harbour
Rosa: passport "12-ABC" rejected
Theo: 7 bags is not possible`
};
