import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Largest of its kind`,
    task: `Write a class Parcel with a readonly label and a private weight. Add a static method heaviest that takes any number of parcels and returns the label of the heaviest one, or the text "nothing to compare" for an empty list.`,
    hint: `A static method may read the private field of every parcel it receives. reduce or a loop will do.`,
    solution: `class Parcel {
  constructor(readonly label: string, private readonly grams: number) {}

  static heaviest(...parcels: Parcel[]): string {
    let best: Parcel | undefined;
    for (const parcel of parcels) {
      if (best === undefined || parcel.grams > best.grams) {
        best = parcel;
      }
    }
    return best?.label ?? "nothing to compare";
  }
}

console.log(Parcel.heaviest(new Parcel("books", 4200), new Parcel("hat", 300), new Parcel("vase", 5100)));
console.log(Parcel.heaviest());`,
    expectedOutput: `vase
nothing to compare`
  },
  {
    title: `A time of day from text`,
    task: `Write a class TimeOfDay with a private constructor that stores minutes since midnight. Offer the static methods parse, which reads text such as 14:05 and returns undefined for invalid input, and noon. Add a toString method.`,
    hint: `A regular expression with two groups separates hours and minutes. Check the ranges before you construct.`,
    solution: `class TimeOfDay {
  private constructor(private readonly minutes: number) {}

  static noon(): TimeOfDay {
    return new TimeOfDay(12 * 60);
  }

  static parse(text: string): TimeOfDay | undefined {
    const match = /^(\\d{1,2}):(\\d{2})$/.exec(text);
    if (match === null) {
      return undefined;
    }
    const [hours, minutes] = [Number(match[1]), Number(match[2])];
    return hours < 24 && minutes < 60 ? new TimeOfDay(hours * 60 + minutes) : undefined;
  }

  toString(): string {
    const pad = (value: number) => String(value).padStart(2, "0");
    return \`\${pad(Math.floor(this.minutes / 60))}:\${pad(this.minutes % 60)}\`;
  }
}

console.log(String(TimeOfDay.parse("9:05")));
console.log(String(TimeOfDay.parse("25:00")));
console.log(String(TimeOfDay.noon()));`,
    expectedOutput: `09:05
undefined
12:00`
  },
  {
    title: `An inherited factory with the right type`,
    task: `Create a class Letter with a constructor that takes a text, and a static write that returns an instance of whichever class it is called on. A subclass LoveLetter adds a method seal. Show that LoveLetter.write(...).seal() compiles and works.`,
    hint: `Give the static method a type parameter and a this parameter with a construct signature.`,
    solution: `class Letter {
  constructor(readonly text: string) {}

  static write<T>(this: new (text: string) => T, text: string): T {
    return new this(text);
  }
}

class LoveLetter extends Letter {
  seal(): string {
    return \`\${this.text} (sealed with wax)\`;
  }
}

console.log(Letter.write("Rent is due").text);
console.log(LoveLetter.write("Meet me at the pier").seal());`,
    expectedOutput: `Rent is due
Meet me at the pier (sealed with wax)`
  }
];
