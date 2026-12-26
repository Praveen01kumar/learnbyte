import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A small form builder that infers its result`,
  description: [
    `Beekeepers fill in a form after each visit to a hive. The library in this project builds such forms from a description, and the type of the filled form is inferred entirely from it. It uses most of the mechanisms of the lesson: inverted mapped types, literal unions from a list, a protected default value and callbacks that learn their types from properties written before them.`,
    `Look at the type of visitForm in your editor. Nobody wrote it. Then change one of the options for mood, and watch which lines at the bottom become errors.`,
    `If you want to go further, add an optional field whose result type contains undefined. You need another helper next to text, amount and oneChoice, and nothing else has to change.`
  ],
  code: `interface FormField<Value> {
  label: string;
  parse: (raw: string) => Value | undefined;
  initial: Value;
}

function amount(label: string, initial: number): FormField<number> {
  return {
    label,
    initial,
    parse: (raw) => (raw.trim() !== "" && Number.isFinite(Number(raw)) ? Number(raw) : undefined),
  };
}

function text(label: string, initial = ""): FormField<string> {
  return { label, initial, parse: (raw) => (raw.trim() === "" ? undefined : raw.trim()) };
}

function oneChoice<Option extends string>(label: string, options: Option[], initial: Option & {}): FormField<Option> {
  return { label, initial, parse: (raw) => options.find((option) => option === raw) };
}

interface FormResult<Values> {
  values: Values;
  problems: string[];
}

function createForm<Values>(config: {
  fields: { [Key in keyof Values]: FormField<Values[Key]> };
  summary: (values: Values) => string;
}) {
  return {
    submit(raw: Partial<Record<keyof Values, string>>): FormResult<Values> {
      const values = {} as Values;
      const problems: string[] = [];
      for (const key in config.fields) {
        const field = config.fields[key];
        const input = raw[key];
        const parsed = input === undefined ? field.initial : field.parse(input);
        if (parsed === undefined) problems.push(\`\${field.label}: cannot read "\${input}"\`);
        values[key] = parsed ?? field.initial;
      }
      return { values, problems };
    },
    print: (result: FormResult<Values>): string =>
      result.problems.length > 0 ? result.problems.join("; ") : config.summary(result.values),
  };
}

const visitForm = createForm({
  fields: {
    hive: text("Hive"),
    frames: amount("Frames with brood", 0),
    mood: oneChoice("Mood", ["calm", "nervous", "angry"], "calm"),
  },
  summary: (values) => \`\${values.hive.toUpperCase()}: \${values.frames * 2} sides, \${values.mood}\`,
});

const good = visitForm.submit({ hive: " Linden ", frames: "6", mood: "nervous" });
const short = visitForm.submit({ hive: "Meadow" });
const bad = visitForm.submit({ hive: "Orchard", frames: "six", mood: "furious" });

console.log(visitForm.print(good));
console.log(visitForm.print(short));
console.log(visitForm.print(bad));

const protective: Record<typeof good.values.mood, string> = { calm: "veil", nervous: "veil and gloves", angry: "come back later" };
console.log(protective[good.values.mood]);`,
  compilerResult: `No errors.`,
  output: `LINDEN: 12 sides, nervous
MEADOW: 0 sides, calm
Frames with brood: cannot read "six"; Mood: cannot read "furious"
veil and gloves`
};
