import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `A progress bar that cannot overflow`,
    task: `Write a class Progress with a total passed to the constructor and a property done that is clamped between 0 and the total. Add a getter percent that returns a whole number.`,
    hint: `Two accessors share one private field: a pair for done, a lone getter for percent.`,
    solution: `class Progress {
  private finished = 0;

  constructor(private readonly total: number) {}

  get done(): number {
    return this.finished;
  }

  set done(value: number) {
    this.finished = Math.min(Math.max(value, 0), this.total);
  }

  get percent(): number {
    return Math.round((this.finished / this.total) * 100);
  }
}

const upload = new Progress(12);
upload.done += 5;
console.log(upload.done, upload.percent);
upload.done = 40;
console.log(upload.done, upload.percent);`,
    expectedOutput: `5 42
12 100`
  },
  {
    title: `Colours in, colours out`,
    task: `Write an object literal swatch with a property hex. Reading returns a string such as #0a10ff. Writing accepts such a string or a tuple of three numbers. Print the result of both ways of writing.`,
    hint: `Annotate the setter parameter with a union that includes string. toString(16) and padStart(2, "0") help with the conversion.`,
    solution: `type Rgb = readonly [number, number, number];

const swatch = {
  stored: "#000000",
  get hex(): string {
    return this.stored;
  },
  set hex(value: string | Rgb) {
    this.stored =
      typeof value === "string"
        ? value.toLowerCase()
        : "#" + value.map((part) => part.toString(16).padStart(2, "0")).join("");
  },
};

swatch.hex = [10, 16, 255];
console.log(swatch.hex);
swatch.hex = "#FFCC00";
console.log(swatch.hex);`,
    expectedOutput: `#0a10ff
#ffcc00`
  },
  {
    title: `A logging decorator for auto-accessors`,
    task: `Write a standard decorator logged that prints the property name and the new value on each write, for any value type. Apply it to two auto-accessors of different types.`,
    hint: `Make the function generic over the class and over the value: <T, V>. String(context.name) gives you the name.`,
    solution: `function logged<T, V>(
  target: ClassAccessorDecoratorTarget<T, V>,
  context: ClassAccessorDecoratorContext<T, V>,
): ClassAccessorDecoratorResult<T, V> {
  return {
    set(value) {
      console.log(\`\${String(context.name)} = \${String(value)}\`);
      target.set.call(this, value);
    },
  };
}

class Lamp {
  @logged accessor on = false;
  @logged accessor colour = "white";
}

const lamp = new Lamp();
lamp.on = true;
lamp.colour = "amber";
console.log(lamp.on, lamp.colour);`,
    expectedOutput: `on = true
colour = amber
true amber`
  }
];
