import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Control flow and narrowing`,
  level: `intermediate`,
  paragraphs: [
    `Now for the opposite direction. While the checker reads a function, it keeps a graph of the ways execution can take: branches, loops, returns, throws. When you use a variable, it walks this graph backwards from that spot to the declaration, and every test or assignment on the way can reduce the set of possible types.`,
    `Therefore the type of a variable belongs to a position in the code. Behind if (code === undefined) return the undefined is gone, although no line says so. The only way to get past that point is with a value.`,
    `The declared type remains the outer limit. Narrowing removes members of the union for a while, and it never changes what you may assign.`
  ],
  analogy: `A detective starts with five suspects. One has an alibi, another was abroad. The list on the wall gets shorter the further you are in the story, but the five people still exist.`,
  wrongCode: `function platformFor(train: string, platform?: number): string {
  if (platform === undefined) {
    console.log("no platform yet for " + train);
  }
  return \`\${train}: platform \${platform.toFixed(0)}\`;
}`,
  compilerError: `index.ts(5,32): error TS18048: 'platform' is possibly 'undefined'.`,
  code: `function platformFor(train: string, platform?: number): string {
  if (platform === undefined) {
    return \`\${train}: see the display\`;
  }
  return \`\${train}: platform \${platform.toFixed(0)}\`;
}

console.log(platformFor("IC 611", 7));
console.log(platformFor("RE 5"));`,
  compilerResult: `No errors.`,
  output: `IC 611: platform 7
RE 5: see the display`,
  note: `The two versions differ in a single word. Logging does not leave the function, returning does, and only leaving removes undefined from what follows.`,
  mistakes: [
    `Testing a value and then going on as if the test had stopped the function.`,
    `Repeating the same check in every helper. Test once, then pass the narrowed value as a parameter of the narrower type.`
  ],
  edgeCases: [
    `The graph is built for each function on its own. A check in the caller is unknown to the called function unless the parameter type expresses it.`
  ],
  subsections: [
    {
      heading: `4.1 Assignments narrow as well`,
      level: `intermediate`,
      paragraphs: [
        `Assign a value to a variable with a union type, and from there on the variable has the part of the union that fits the value. That includes the initial value: let id: string | number = "A-7" can be used as a string directly afterwards.`,
        `The next assignment starts over from the declared type. You are free to store a number, and the compiler adjusts its knowledge.`
      ],
      analogy: `A parking space for cars or motorbikes. Since a motorbike is standing on it right now, you know what you will find there. Tomorrow it can be a car.`,
      wrongCode: `let lockerId: string | number = "A-7";
console.log(lockerId.toLowerCase());
lockerId = 12;
console.log(lockerId.toLowerCase());`,
      compilerError: `index.ts(4,22): error TS2339: Property 'toLowerCase' does not exist on type 'number'.`,
      code: `let lockerId: string | number = "A-7";
console.log(lockerId.toLowerCase());
lockerId = 12;
console.log(lockerId.toFixed(1));

function relabel(id: string | number): string {
  id = typeof id === "number" ? \`N-\${id}\` : id;
  return id.toLowerCase();
}

console.log(relabel(40), relabel("B-3"));`,
      compilerResult: `No errors.`,
      output: `a-7
12.0
n-40 b-3`,
      note: `Assigning to a parameter, as relabel does, is fine for narrowing. Many teams still prefer a new const with a good name, and you will see a technical reason for it further down.`
    },
    {
      heading: `4.2 Where branches meet again`,
      level: `intermediate`,
      paragraphs: [
        `After an if and else the paths come together. The type there is the union of what each path left behind. If one of them returned or threw, it contributes nothing.`,
        `Loops add a twist, since the end of the body leads back to the top. Whatever you assign inside the loop is also possible at its beginning, on the second round.`
      ],
      analogy: `Two hiking trails join at a hut. In the hut you can meet people from both. If one trail is closed because of a landslide, you know where everybody came from.`,
      wrongCode: `let token: string | undefined = "start";
let rounds = 0;
while (rounds < 2) {
  console.log(token.length);
  token = rounds === 0 ? "middle" : undefined;
  rounds += 1;
}`,
      compilerError: `index.ts(4,15): error TS18048: 'token' is possibly 'undefined'.`,
      code: `function describeStop(minutes: number | null): string {
  let label: string | null = null;
  if (minutes === null) {
    label = "cancelled";
  } else if (minutes > 0) {
    label = \`\${minutes} min late\`;
  } else {
    label = "on time";
  }
  return label.toUpperCase();
}

console.log(describeStop(null));
console.log(describeStop(4));
console.log(describeStop(0));`,
      compilerResult: `No errors. Each of the three branches assigns a string, so null is no longer possible at the return.`,
      output: `CANCELLED
4 MIN LATE
ON TIME`,
      note: `In the wrong version the first round would be fine. The compiler thinks about the second one, in which token may be undefined.`
    }
  ]
};
