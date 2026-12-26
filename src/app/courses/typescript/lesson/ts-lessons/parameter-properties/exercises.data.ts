import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Shorten a class`,
    task: `Write a class Podcast with a readonly title, a private readonly list of episode lengths in minutes and a method total() that returns the summed minutes. Use no declared fields.`,
    hint: `Two parameter properties and an empty constructor body are all you need.`,
    solution: `class Podcast {
  constructor(
    readonly title: string,
    private readonly minutes: readonly number[],
  ) {}

  total(): number {
    return this.minutes.reduce((sum, value) => sum + value, 0);
  }
}

const podcast = new Podcast("Slow Rivers", [32, 41, 27]);
console.log(podcast.title, podcast.total());`,
    expectedOutput: `Slow Rivers 100`
  },
  {
    title: `Keep, compute, discard`,
    task: `Write a class RoadTrip that keeps a readonly name, computes a readonly litres field from a distance and a consumption per 100 km, and stores neither of those two numbers. Reject a distance below zero.`,
    hint: `Only one of the three constructor parameters gets a modifier.`,
    solution: `class RoadTrip {
  readonly litres: number;

  constructor(readonly name: string, distanceKm: number, per100Km: number) {
    if (distanceKm < 0) {
      throw new RangeError("distance cannot be negative");
    }
    this.litres = (distanceKm * per100Km) / 100;
  }
}

const trip = new RoadTrip("Coast road", 340, 5);
console.log(trip);
try {
  new RoadTrip("Backwards", -1, 5);
} catch (error) {
  console.log(error instanceof RangeError ? error.message : "failed");
}`,
    expectedOutput: `RoadTrip { name: 'Coast road', litres: 17 }
distance cannot be negative`
  },
  {
    title: `Extend without repeating yourself`,
    task: `A class Notice has a readonly text and a protected readonly priority. Write UrgentNotice, which always has priority 1 and adds a private readonly phone number. Its show() method extends the one of the parent.`,
    hint: `text is passed through to super, so it gets no modifier in the child.`,
    solution: `class Notice {
  constructor(readonly text: string, protected readonly priority: number) {}

  show(): string {
    return \`(\${this.priority}) \${this.text}\`;
  }
}

class UrgentNotice extends Notice {
  constructor(text: string, private readonly phone: string) {
    super(text, 1);
  }

  override show(): string {
    return \`\${super.show()} Call \${this.phone}.\`;
  }
}

console.log(new Notice("Lift inspection on Friday.", 3).show());
console.log(new UrgentNotice("Water is off.", "555-0190").show());`,
    expectedOutput: `(3) Lift inspection on Friday.
(1) Water is off. Call 555-0190.`
  }
];
