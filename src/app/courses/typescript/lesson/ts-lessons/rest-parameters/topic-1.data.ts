import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Rest parameter or array parameter`,
  level: `beginner`,
  paragraphs: [
    `A rest parameter gathers the remaining arguments in an array, as you saw in Typing functions. You write the type of that array, ...votes: Vote[], it comes last, and with no arguments it is empty and never undefined.`,
    `The design question is whether you want one at all, because votes: Vote[] could do the same job. Look at the callers. If they write the values out by hand, choose rest. If they already hold a list, choose an array, since otherwise each call needs three dots. An array also leaves room for further parameters after it.`,
    `Offering both in one function is tempting and confuses everybody. Two functions, one built on the other, are clearer.`
  ],
  analogy: `If you carry two bottles to the recycling bin, you throw them in one by one. If you arrive with a full crate, you would like a hatch the crate fits through.`,
  wrongCode: `type Vote = "yes" | "no" | "abstain";

function countVotes(...votes: Vote[]): number {
  return votes.filter((vote) => vote === "yes").length;
}

const ballotBox: Vote[] = ["yes", "no", "yes"];
countVotes(ballotBox);`,
  compilerError: `index.ts(8,12): error TS2345: Argument of type 'Vote[]' is not assignable to parameter of type 'Vote'.`,
  code: `type Vote = "yes" | "no" | "abstain";

function countVotes(...votes: Vote[]): string {
  const yes = votes.filter((vote) => vote === "yes").length;
  return \`\${yes} of \${votes.length}\`;
}

function countBallotBox(votes: readonly Vote[], quorum = 3): string {
  return votes.length < quorum ? "too few votes" : countVotes(...votes);
}

console.log(countVotes("yes", "no", "yes"));
console.log(countBallotBox(["yes", "abstain"]));
console.log(countBallotBox(["yes", "yes", "no", "abstain"]));`,
  compilerResult: `No errors.`,
  output: `2 of 3
too few votes
2 of 4`,
  note: `countVotes.length is 0, because rest parameters are not counted. Keep that in mind if a library decides something by that number.`,
  mistakes: [
    `Writing the element type without the brackets, ...votes: Vote. You get TS2370, a rest parameter must be of an array type.`,
    `Leaving out the parentheses for mixed values. ...cells: string | number[] is not a list of both kinds, (string | number)[] is.`
  ],
  edgeCases: [
    `A new array is created for each call, even for an empty list. In a function that runs millions of times per second you may notice it, elsewhere you won't.`
  ],
  subsections: [
    {
      heading: `1.1 Requiring at least one argument`,
      level: `beginner`,
      paragraphs: [
        `number[] permits an empty list. For a function like "the longest of these" an empty call makes no sense. Put one required parameter in front of the rest and the compiler rejects the empty call for you.`,
        `Inside, you now have a guaranteed first value to start from. That removes the special case for the empty list, and the return type stays free of undefined.`
      ],
      analogy: `"Bring at least one friend" is a clear rule. The host doesn't have to plan for the guest who turns up with none.`,
      wrongCode: `function longestTitle(first: string, ...others: string[]): string {
  return others.reduce((best, title) => (title.length > best.length ? title : best), first);
}

longestTitle();`,
      compilerError: `index.ts(5,1): error TS2555: Expected at least 1 arguments, but got 0.`,
      code: `function longestTitle(first: string, ...others: string[]): string {
  return others.reduce((best, title) => (title.length > best.length ? title : best), first);
}

console.log(longestTitle("Dune"));
console.log(longestTitle("Dune", "The Long Way Home", "Emma"));`,
      compilerResult: `No errors.`,
      output: `Dune
The Long Way Home`,
      note: `The same idea works for arrays: the type [string, ...string[]] describes a list with at least one element.`
    },
    {
      heading: `1.2 readonly rest parameters`,
      level: `intermediate`,
      paragraphs: [
        `You can declare the rest array as readonly. The caller notices nothing. The body, however, can no longer sort or push, which protects you from habits that are harmless today and harmful after a refactoring.`,
        `It matters most when you pass the array on. Storing it in an object or handing it to another function without a copy is fine as long as nobody changes it.`
      ],
      analogy: `Guests may read the visitors' book and leaf through it. Tearing out pages was never announced as forbidden, but the glass lid settles the question.`,
      wrongCode: `function podium(...times: readonly number[]): number[] {
  return times.sort((a, b) => a - b).slice(0, 3);
}`,
      compilerError: `index.ts(2,16): error TS2339: Property 'sort' does not exist on type 'readonly number[]'.
index.ts(2,22): error TS7006: Parameter 'a' implicitly has an 'any' type.
index.ts(2,25): error TS7006: Parameter 'b' implicitly has an 'any' type.`,
      code: `function podium(...times: readonly number[]): number[] {
  return [...times].sort((a, b) => a - b).slice(0, 3);
}

console.log(podium(48.2, 46.9, 51, 47.5));
console.log(podium(50));`,
      compilerResult: `No errors.`,
      output: `[ 46.9, 47.5, 48.2 ]
[ 50 ]`,
      note: `With a rest parameter each call gets its own array, so sorting in place would not harm the caller. If you change the signature to an array later, it would. readonly makes that change safe in advance.`
    }
  ]
};
