import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. How the two kinds are typed`,
  level: `advanced`,
  paragraphs: [
    `Every member of an enum has a type of its own. For a constant member that type knows the value: Speedway.Slow is not just some number, it is the number 30. That allows the compiler to refuse literals that match no member.`,
    `For a computed member the value is unknown, so the type is only an identity: this is the member Detected, whatever number it holds. Before TypeScript 5.0 a single computed member was enough to turn off the individual member types for the whole enum. Since 5.0 every member gets its own type regardless, which keeps narrowing and exhaustive checks alive.`,
    `The unknown value still has a price. If an enum contains a computed member, the compiler can no longer say that 99 is wrong for a variable of that enum, as 99 might be what the expression returns. Literal checks for the enum type as a whole are gone.`
  ],
  analogy: `A guest list with four names lets the host turn away a fifth person. If the list ends with "and a friend of Mia", the host has to let everybody in who claims to be that friend.`,
  wrongCode: `enum Speedway {
  Slow = 30,
  Fast = 80,
}

const posted: Speedway = 99;`,
  compilerError: `index.ts(6,7): error TS2322: Type '99' is not assignable to type 'Speedway'.`,
  code: `enum Speedway {
  Slow = 30,
  Fast = 80,
  Detected = "measured".length * 10,
}

const posted: Speedway = 99;
console.log(posted, Speedway[posted]);
console.log(Speedway.Detected, Speedway[Speedway.Detected]);`,
  compilerResult: `No errors. The literal 99 is accepted because the value of Detected is unknown to the compiler.`,
  output: `99 undefined
80 Detected`,
  note: `Watch the last line of output. Detected happens to be 80, the same as Fast, and nobody warned about the collision.`,
  mistakes: [
    `Assuming that the 5.0 check on literals protects every numeric enum. One computed member switches it off for the enum type.`,
    `Adding a computed member to an enum that is used for validation elsewhere.`
  ],
  edgeCases: [
    `The constant members keep their exact types. A variable typed as Speedway.Slow still accepts only that value, whatever else is in the enum.`
  ],
  subsections: [
    {
      heading: `4.1 Narrowing with computed members`,
      level: `advanced`,
      paragraphs: [
        `Because each member has its own type, === and switch narrow as usual. After testing for one computed member, the others remain, and a switch that covers all of them is complete.`,
        `There is a subtle catch. The compiler treats the members as different, but their run-time values may be equal, as you just saw. In that case the first matching branch wins and the second is dead code that nobody reports.`
      ],
      analogy: `Twins with different names are two people in the register. The doorman who only looks at faces lets the first name on his list count for both.`,
      wrongCode: `enum Track {
  Intro = "la la".length,
  Outro = "goodbye".length,
}

function fade(track: Track): string {
  if (track === Track.Intro) return "fade in";
  if (track === Track.Bridge) return "no fade";
  return "fade out";
}`,
      compilerError: `index.ts(8,23): error TS2339: Property 'Bridge' does not exist on type 'typeof Track'.`,
      code: `enum Track {
  Intro = "la la".length,
  Outro = "goodbye".length,
}

function fade(track: Track): string {
  switch (track) {
    case Track.Intro:
      return "fade in";
    case Track.Outro:
      return "fade out";
  }
}

console.log(fade(Track.Intro), "/", fade(Track.Outro));
console.log(Track.Intro !== (Track.Outro as Track));`,
      compilerResult: `No errors.`,
      output: `fade in / fade out
true`,
      note: `If uniqueness matters, check it once at startup or in a test. The type system cannot do it for values it does not know.`
    },
    {
      heading: `4.2 One computed member is not another`,
      level: `advanced`,
      paragraphs: [
        `Two computed members of the same enum have different types even though both are "some number". Assigning one where the other is expected gives TS2322. A plain number, on the other hand, is accepted for either, because the compiler has no basis for refusing it.`,
        `In daily work you will rarely use a member as a type by itself. It comes up with discriminated unions, where a computed tag works, but a constant one gives better checks and clearer messages.`
      ],
      analogy: `Two sealed envelopes, one marked A and one marked B, are different envelopes, whatever is inside. A loose sheet of paper could have come from either.`,
      wrongCode: `enum Seal {
  Red = Math.floor(7.5),
  Blue = Math.floor(9.5),
}

const mine: Seal.Red = Seal.Blue;`,
      compilerError: `index.ts(6,7): error TS2322: Type 'Seal.Blue' is not assignable to type 'Seal.Red'.`,
      code: `enum Seal {
  Red = Math.floor(7.5),
  Blue = Math.floor(9.5),
}

const mine: Seal.Red = Seal.Red;
const loose: Seal.Red = 123;

console.log(mine, loose);`,
      compilerResult: `No errors.`,
      output: `7 123`,
      note: `That loose compiles is a strong hint: do not use computed members where the type is supposed to protect you.`
    }
  ]
};
