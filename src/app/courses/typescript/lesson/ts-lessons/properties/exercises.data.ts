import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Protect the ingredients`,
    task: `Write a class Recipe with a readonly name and a list of ingredients that can be read from outside and extended only with an add method. Adding the same ingredient twice has no effect. Print the list after three calls, one of them a repeat.`,
    hint: `Keep a private string[] and offer a getter with the type readonly string[].`,
    solution: `class Recipe {
  private readonly items: string[] = [];

  constructor(readonly name: string) {}

  get ingredients(): readonly string[] {
    return this.items;
  }

  add(ingredient: string): this {
    if (!this.items.includes(ingredient)) {
      this.items.push(ingredient);
    }
    return this;
  }
}

const soup = new Recipe("Leek soup").add("leek").add("potato").add("leek");
console.log(soup.name, soup.ingredients);`,
    expectedOutput: `Leek soup [ 'leek', 'potato' ]`
  },
  {
    title: `Hide the reading history`,
    task: `Create a class BloodPressureLog that stores its values in a # field. JSON.stringify must produce only the number of measurements and the latest value, or null if there are none.`,
    hint: `toJSON may return a plain object. The at method with -1 gives you the last element or undefined.`,
    solution: `class BloodPressureLog {
  #values: number[] = [];

  measure(systolic: number): void {
    this.#values.push(systolic);
  }

  toJSON(): { count: number; latest: number | null } {
    return { count: this.#values.length, latest: this.#values.at(-1) ?? null };
  }
}

const pressure = new BloodPressureLog();
console.log(JSON.stringify(pressure));
pressure.measure(128);
pressure.measure(121);
console.log(JSON.stringify(pressure));`,
    expectedOutput: `{"count":0,"latest":null}
{"count":2,"latest":121}`
  },
  {
    title: `Track changes to typed fields`,
    task: `Write a class ProfileForm with the fields nickname (string) and age (number), and a method set(key, value) that accepts only matching pairs and remembers the names of the changed fields in a list. Print the changes and the final values.`,
    hint: `Define an interface for the data and a generic method with K extends keyof ProfileData.`,
    solution: `interface ProfileData {
  nickname: string;
  age: number;
}

class ProfileForm {
  private readonly data: ProfileData = { nickname: "", age: 0 };
  readonly changed: Array<keyof ProfileData> = [];

  set<K extends keyof ProfileData>(key: K, value: ProfileData[K]): void {
    if (this.data[key] !== value) {
      this.data[key] = value;
      this.changed.push(key);
    }
  }

  describe(): string {
    return \`\${this.data.nickname}, \${this.data.age}\`;
  }
}

const form = new ProfileForm();
form.set("nickname", "Zed");
form.set("age", 34);
form.set("age", 34);
console.log(form.changed);
console.log(form.describe());`,
    expectedOutput: `[ 'nickname', 'age' ]
Zed, 34`
  }
];
