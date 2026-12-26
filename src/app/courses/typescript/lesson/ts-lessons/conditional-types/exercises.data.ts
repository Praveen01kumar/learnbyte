import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Label by type`,
    task: `Write a type Kind that answers "list" for arrays, "action" for functions and "value" for everything else. Declare one constant for each answer and print them.`,
    hint: `Ask about arrays with readonly unknown[] and about functions with (...args: never[]) => unknown.`,
    solution: `type Kind<T> =
  T extends readonly unknown[] ? "list" :
  T extends (...args: never[]) => unknown ? "action" :
  "value";

const forTags: Kind<string[]> = "list";
const forSubmit: Kind<(form: string) => boolean> = "action";
const forAge: Kind<number> = "value";
console.log(forTags, forSubmit, forAge);`,
    expectedOutput: `list action value`
  },
  {
    title: `Remove empty answers`,
    task: `A survey answer is string | number | null | undefined. Write a type Answered that drops the empty members, and a type predicate function that you can pass to filter. Print the answers that remain.`,
    hint: `Return never for null and undefined. Distribution does the rest.`,
    solution: `type Answered<T> = T extends null | undefined ? never : T;
type SurveyAnswer = string | number | null | undefined;

function isAnswered(answer: SurveyAnswer): answer is Answered<SurveyAnswer> {
  return answer !== null && answer !== undefined;
}

const raw: SurveyAnswer[] = ["often", null, 4, undefined, 0];
const answers: (string | number)[] = raw.filter(isAnswered);
console.log(answers);`,
    expectedOutput: `[ 'often', 4, 0 ]`
  },
  {
    title: `One or many`,
    task: `Write fetchTags so that passing a single id returns a string and passing an array of ids returns an array of strings. The caller must not need a check.`,
    hint: `Make the argument type a parameter, and ask whether it is an array in the return type.`,
    solution: `type TagResult<Input> = Input extends readonly number[] ? string[] : string;

const tagNames = new Map([[1, "urgent"], [2, "paid"]]);
const nameOf = (id: number): string => tagNames.get(id) ?? "unknown";

function fetchTags<Input extends number | readonly number[]>(input: Input): TagResult<Input> {
  const result = typeof input === "number" ? nameOf(input) : (input as readonly number[]).map(nameOf);
  return result as TagResult<Input>;
}

console.log(fetchTags(1).toUpperCase());
console.log(fetchTags([2, 9]).join("/"));`,
    expectedOutput: `URGENT
paid/unknown`
  },
  {
    title: `Names of the methods`,
    task: `Write a type MethodNames that gives the union of property names whose value is a function. Use it to type a function that calls a method without arguments by name.`,
    hint: `Map every key to itself or never, then index the result with keyof T.`,
    solution: `type MethodNames<T> = {
  [K in keyof T]: T[K] extends (...args: never[]) => unknown ? K : never;
}[keyof T];

const turntable = {
  speed: 33,
  start: () => "spinning",
  stop: () => "silent",
};

function press(button: MethodNames<typeof turntable>): string {
  return turntable[button]();
}

console.log(press("start"), press("stop"));`,
    expectedOutput: `spinning silent`
  }
];
