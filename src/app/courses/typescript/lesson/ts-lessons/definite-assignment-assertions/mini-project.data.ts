import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Weather buoy with three kinds of late values`,
  description: [
    `A weather buoy is put into the water, connected and then read out. It has values that arrive late for three different reasons, and each one gets the treatment that suits it. The serial data comes from a base class that copies a record, so the subclass uses declare. The counters are filled by reset, which the constructor calls, so the mark is fine. The radio link may really be missing, so it sits behind a getter that fails with a clear message.`,
    `Change declare to a mark in the class Buoy and run it again. The program still compiles, and the serial number is gone. That one experiment is worth more than any rule you could memorise.`
  ],
  code: `class StoredRecord {
  constructor(record: Record<string, string | number>) {
    Object.assign(this, record);
  }
}

interface RadioLink {
  send(text: string): string;
}

class Buoy extends StoredRecord {
  declare readonly serial: string;
  declare readonly depth: number;

  readings!: number[];
  warnings!: number;
  private link?: RadioLink;

  constructor(record: Record<string, string | number>) {
    super(record);
    this.reset();
  }

  reset(): void {
    this.readings = [];
    this.warnings = 0;
  }

  connect(link: RadioLink): void {
    this.link = link;
  }

  private get radio(): RadioLink {
    if (this.link === undefined) {
      throw new Error(\`Buoy \${this.serial} has no radio link\`);
    }
    return this.link;
  }

  measure(waveMetres: number): void {
    this.readings.push(waveMetres);
    if (waveMetres > 4) this.warnings += 1;
  }

  report(): string {
    const highest = Math.max(0, ...this.readings);
    const text = \`\${this.serial}@\${this.depth}m max \${highest.toFixed(1)} warnings \${this.warnings}\`;
    const receipt = this.radio.send(text);
    this.reset();
    return receipt;
  }
}

const buoy = new Buoy({ serial: "WB-7", depth: 40 });
buoy.measure(2.1);
buoy.measure(4.6);

try {
  buoy.report();
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}

buoy.connect({ send: (text) => \`>> \${text}\` });
buoy.measure(3.3);
console.log(buoy.report());
console.log("readings after report:", buoy.readings.length);`,
  compilerResult: `No errors.`,
  output: `Buoy WB-7 has no radio link
>> WB-7@40m max 4.6 warnings 1
readings after report: 0`
};
