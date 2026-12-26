import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Mask an account number`,
    task: `Write mask(account) that keeps the last four characters and replaces everything before them with asterisks. The length must stay the same. Texts with four or fewer characters are returned unchanged.`,
    hint: `slice with a negative start gives you the end, and padStart can bring it back to the original length.`,
    solution: `function mask(account: string): string {
  return account.slice(-4).padStart(account.length, "*");
}

console.log(mask("NL20470011"));
console.log(mask("8841"));
console.log(mask("77"));`,
    expectedOutput: `******0011
8841
77`
  },
  {
    title: `Create a slug`,
    task: `Write slugify(title) for lesson addresses: lower case, no accents, words joined by single hyphens, nothing else but letters and digits, and no hyphen at the start or end.`,
    hint: `Normalise to NFD and remove the accents first. Then match all runs of letters and digits and join them. match can return null.`,
    solution: `function slugify(title: string): string {
  const plain = title.normalize("NFD").replace(/\\p{Diacritic}/gu, "").toLowerCase();
  return (plain.match(/[a-z0-9]+/g) ?? []).join("-");
}

console.log(slugify("  Crème Brûlée: 3 Easy Steps! "));
console.log(slugify("What's new?"));
console.log(\`[\${slugify("!!!")}]\`);`,
    expectedOutput: `creme-brulee-3-easy-steps
what-s-new
[]`
  },
  {
    title: `Parse a query string by hand`,
    task: `Write parseQuery(text) that turns "?page=2&tag=red&tag=blue&debug" into a Map from string to string[]. A key without a value gets an empty string, and repeated keys collect their values.`,
    hint: `Remove the leading question mark only if it is there. Destructure the result of split("=") with a default for the value.`,
    solution: `function parseQuery(text: string): Map<string, string[]> {
  const result = new Map<string, string[]>();
  const query = text.startsWith("?") ? text.slice(1) : text;
  for (const pair of query.split("&").filter((part) => part !== "")) {
    const [key, value = ""] = pair.split("=");
    result.set(key, [...(result.get(key) ?? []), decodeURIComponent(value)]);
  }
  return result;
}

const parsed = parseQuery("?page=2&tag=red&tag=dark%20blue&debug");
console.log(parsed.get("page"), parsed.get("tag"), parsed.get("debug"));
console.log(parseQuery("").size);`,
    expectedOutput: `[ '2' ] [ 'red', 'dark blue' ] [ '' ]
0`
  },
  {
    title: `Highlight search terms`,
    task: `Write highlight(text, term) that wraps each occurrence of term in square brackets, ignores case, keeps the original capitals and works if the term contains characters like a dot or a plus sign.`,
    hint: `Escape the special characters with a replace first, then build a RegExp with the flags g and i. A replacer function receives the match as it was written.`,
    solution: `function highlight(text: string, term: string): string {
  if (term === "") return text;
  const escaped = term.replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&");
  return text.replace(new RegExp(escaped, "gi"), (match) => \`[\${match}]\`);
}

console.log(highlight("Tea, green tea and TEA cakes", "tea"));
console.log(highlight("C++ is not C", "c++"));`,
    expectedOutput: `[Tea], green [tea] and [TEA] cakes
[C++] is not C`
  }
];
