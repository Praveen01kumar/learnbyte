import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Fix the promises of a parcel locker`,
    task: `Write a class ParcelLocker with an id that never changes after construction, a number of compartments that is the same for every locker, and an occupied count that outsiders can read but not write. Add store(), which returns false when the locker is full.`,
    hint: `One field is readonly, one is static readonly, and the third needs a private field with a getter.`,
    solution: `class ParcelLocker {
  static readonly compartments = 2;
  private used = 0;

  constructor(readonly id: string) {}

  get occupied(): number {
    return this.used;
  }

  store(): boolean {
    if (this.used >= ParcelLocker.compartments) {
      return false;
    }
    this.used += 1;
    return true;
  }
}

const locker = new ParcelLocker("Station-4");
console.log(locker.store(), locker.store(), locker.store());
console.log(locker.id, locker.occupied);`,
    expectedOutput: `true true false
Station-4 2`
  },
  {
    title: `A required label for every sensor`,
    task: `Create an abstract class Sensor with an abstract readonly unit and a protected decimals field set to 1. Add format(value). Write two sensors, one of which overrides the number of decimals.`,
    hint: `Use override on both the abstract property and the number of decimals.`,
    solution: `abstract class Sensor {
  abstract readonly unit: string;
  protected decimals = 1;

  format(value: number): string {
    return \`\${value.toFixed(this.decimals)} \${this.unit}\`;
  }
}

class WindSensor extends Sensor {
  override readonly unit = "m/s";
}

class PressureSensor extends Sensor {
  override readonly unit = "hPa";
  protected override decimals = 0;
}

console.log(new WindSensor().format(7.234));
console.log(new PressureSensor().format(1013.25));`,
    expectedOutput: `7.2 m/s
1013 hPa`
  },
  {
    title: `Keep the parent's data`,
    task: `A base class Message stores payload, typed as object, in its constructor. Write a subclass ChatMessage whose payload has author and text, without losing the stored value, and print both.`,
    hint: `Redeclaring the field normally would reset it. One modifier prevents the field from being emitted.`,
    solution: `class Message {
  payload: object;
  constructor(payload: object) {
    this.payload = payload;
  }
}

class ChatMessage extends Message {
  declare payload: { author: string; text: string };

  constructor(author: string, text: string) {
    super({ author, text });
  }

  line(): string {
    return \`\${this.payload.author}: \${this.payload.text}\`;
  }
}

console.log(new ChatMessage("Yusuf", "Boat leaves at six").line());`,
    expectedOutput: `Yusuf: Boat leaves at six`
  }
];
