import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Greenhouse controller`,
  description: [
    `A greenhouse needs sensors, a rule that decides what to do, and actuators that do it. The controller owns none of the details. It receives a sensor, a list of rules and a set of actuators, and its tick method connects them.`,
    `Rules are plain functions from a reading to zero or more commands, so they compose: allOf runs several rules and joins their output. The journal is an optional part with a silent default. Two controllers are built in one place at the bottom, which is the only spot that knows concrete classes.`,
    `Try adding a rule that closes the vent below 15 degrees, or an actuator for a lamp. You should not have to open GreenhouseController for either.`
  ],
  code: `interface Reading {
  celsius: number;
  soilPercent: number;
}
interface Sensor {
  next(): Reading | undefined;
}
interface Actuator {
  apply(amount: number): string;
}

type Device = "vent" | "pump";
interface Command {
  device: Device;
  amount: number;
}
type Rule = (reading: Reading) => Command[];

interface Journal {
  note(line: string): void;
}
const silentJournal: Journal = { note: () => {} };

const coolWhenAbove = (limit: number): Rule => ({ celsius }) =>
  celsius > limit ? [{ device: "vent", amount: Math.round((celsius - limit) * 10) }] : [];

const waterWhenBelow = (limit: number): Rule => ({ soilPercent }) =>
  soilPercent < limit ? [{ device: "pump", amount: limit - soilPercent }] : [];

const allOf = (...rules: Rule[]): Rule => (reading) => rules.flatMap((rule) => rule(reading));

class RecordedSensor implements Sensor {
  private position = 0;
  constructor(private readonly readings: readonly Reading[]) {}
  next(): Reading | undefined {
    return this.readings[this.position++];
  }
}

class GreenhouseController {
  constructor(
    private readonly sensor: Sensor,
    private readonly rule: Rule,
    private readonly devices: Record<Device, Actuator>,
    private readonly journal: Journal = silentJournal,
  ) {}

  tick(): boolean {
    const reading = this.sensor.next();
    if (reading === undefined) return false;
    const commands = this.rule(reading);
    if (commands.length === 0) this.journal.note(\`\${reading.celsius} degrees, nothing to do\`);
    for (const { device, amount } of commands) {
      this.journal.note(this.devices[device].apply(amount));
    }
    return true;
  }
}

const devices: Record<Device, Actuator> = {
  vent: { apply: (amount) => \`vent open \${Math.min(amount, 100)}%\` },
  pump: { apply: (amount) => \`pump ran \${amount * 2}s\` },
};

const tomatoes = new GreenhouseController(
  new RecordedSensor([
    { celsius: 22, soilPercent: 60 },
    { celsius: 31, soilPercent: 34 },
    { celsius: 45, soilPercent: 55 },
  ]),
  allOf(coolWhenAbove(26), waterWhenBelow(40)),
  devices,
  { note: (line) => console.log(line) },
);
while (tomatoes.tick()) {
  // keep going until the recording ends
}

const quiet = new GreenhouseController(new RecordedSensor([]), allOf(), devices);
console.log("quiet house ran:", quiet.tick());`,
  compilerResult: `No errors.`,
  output: `22 degrees, nothing to do
vent open 50%
pump ran 12s
vent open 100%
quiet house ran: false`
};
