import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Put the story first`,
    task: `Write a file whose first statement prints the title line for a recipe, for example "Lentil soup, 45 min, serves 4", and define the function recipeTitle below that statement. Then explain to yourself why the same file fails with a const arrow function.`,
    hint: `A function declaration is ready before the first statement runs.`,
    solution: `console.log(recipeTitle("Lentil soup", 45, 4));

function recipeTitle(name: string, minutes: number, servings: number): string {
  return \`\${name}, \${minutes} min, serves \${servings}\`;
}`,
    expectedOutput: `Lentil soup, 45 min, serves 4`
  },
  {
    title: `A recursive total`,
    task: `A comment has text and replies, and replies are comments again. Write countComments(comment) that returns the number of comments in the whole thread. Give it a return type.`,
    hint: `One for the comment itself plus the sum of the results for all replies.`,
    solution: `interface Comment {
  text: string;
  replies: Comment[];
}

function countComments(comment: Comment): number {
  return comment.replies.reduce((sum, reply) => sum + countComments(reply), 1);
}

const thread: Comment = {
  text: "Is the trail open?",
  replies: [
    { text: "Yes", replies: [{ text: "Thanks!", replies: [] }] },
    { text: "Muddy, though", replies: [] },
  ],
};
console.log(countComments(thread));`,
    expectedOutput: `4`
  },
  {
    title: `Two signatures, one function`,
    task: `Write minutes(value) with two overloads. Called with a text such as "1:30" it returns the number of minutes, called with a number of minutes it returns the text. Print both directions and use a string method on one result and arithmetic on the other.`,
    hint: `Separate the cases in the implementation with typeof value === "string".`,
    solution: `function minutes(value: string): number;
function minutes(value: number): string;
function minutes(value: string | number): string | number {
  if (typeof value === "string") {
    const [hours, rest] = value.split(":").map(Number);
    return hours * 60 + rest;
  }
  return \`\${Math.floor(value / 60)}:\${String(value % 60).padStart(2, "0")}\`;
}

console.log(minutes("1:30") + 15);
console.log(minutes(105).padStart(6, "."));`,
    expectedOutput: `105
..1:45`
  },
  {
    title: `Assert a whole list`,
    task: `Write assertNumbers(values) that narrows unknown to number[] and throws a TypeError naming the first position that is wrong. Use it before computing an average, and show the message for bad data.`,
    hint: `Check with Array.isArray first, then walk through the entries with a counter.`,
    solution: `function assertNumbers(values: unknown): asserts values is number[] {
  if (!Array.isArray(values)) throw new TypeError("a list is expected");
  values.forEach((value: unknown, index) => {
    if (typeof value !== "number") throw new TypeError(\`position \${index} is no number\`);
  });
}

function average(json: string): string {
  try {
    const data: unknown = JSON.parse(json);
    assertNumbers(data);
    return (data.reduce((sum, value) => sum + value, 0) / data.length).toFixed(1);
  } catch (error) {
    return error instanceof TypeError ? error.message : "unreadable";
  }
}

console.log(average("[4, 7, 10]"));
console.log(average('[4, "7", 10]'));`,
    expectedOutput: `7.0
position 1 is no number`
  }
];
