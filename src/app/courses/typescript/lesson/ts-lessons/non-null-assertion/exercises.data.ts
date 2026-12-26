import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `One mark less`,
    task: `The function initial(name) receives string | null and returns name![0]. Rewrite it so that null leads to "?" and a name to its first letter in upper case. Print the results for "ravi" and null.`,
    hint: `One comparison with null is enough. An empty string is a further case you might want to consider.`,
    solution: `function initial(name: string | null): string {
  if (name === null || name === "") return "?";
  return name[0].toUpperCase();
}

console.log(initial("ravi"));
console.log(initial(null));`,
    expectedOutput: `R
?`
  },
  {
    title: `Group without asserting`,
    task: `Write groupByLength(words) that returns a Map from word length to the words of that length. No exclamation mark, and only one lookup per word.`,
    hint: `Read with ?? [], add the word, write the list back.`,
    solution: `function groupByLength(words: string[]): Map<number, string[]> {
  const groups = new Map<number, string[]>();
  for (const word of words) {
    const group = groups.get(word.length) ?? [];
    group.push(word);
    groups.set(word.length, group);
  }
  return groups;
}

console.log(groupByLength(["oak", "elm", "birch"]));`,
    expectedOutput: `Map(2) { 3 => [ 'oak', 'elm' ], 5 => [ 'birch' ] }`
  },
  {
    title: `Write the insisting helper`,
    task: `Write a generic function present(value, what) that throws "Expected <what>" for null and undefined and otherwise returns the value. 0 and "" must pass. Test it with 0, and with the result of a find that has no match.`,
    hint: `Compare with null and undefined, never test for truthiness.`,
    solution: `function present<T>(value: T | null | undefined, what: string): T {
  if (value === null || value === undefined) {
    throw new Error(\`Expected \${what}\`);
  }
  return value;
}

console.log(present(0, "a counter"));
try {
  present(["tin", "zinc"].find((metal) => metal === "gold"), "gold in the list");
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
    expectedOutput: `0
Expected gold in the list`
  },
  {
    title: `Repair the type, not the line`,
    task: `A Message has the optional fields sentAt and channel. The code uses message.sentAt! and message.channel! whenever status is "sent". Redesign the type so that both fields are certain for sent messages and absent for drafts, and write describe(message) without a mark.`,
    hint: `Two object types in a union, told apart by status.`,
    solution: `type Message =
  | { status: "draft"; text: string }
  | { status: "sent"; text: string; sentAt: string; channel: string };

function describe(message: Message): string {
  if (message.status === "draft") {
    return \`draft: \${message.text}\`;
  }
  return \`\${message.text} via \${message.channel.toUpperCase()} at \${message.sentAt}\`;
}

console.log(describe({ status: "draft", text: "Hi" }));
console.log(describe({ status: "sent", text: "Hello", sentAt: "10:05", channel: "sms" }));`,
    expectedOutput: `draft: Hi
Hello via SMS at 10:05`
  }
];
