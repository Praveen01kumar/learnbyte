import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Passing tuples on and transforming them`,
  level: `intermediate`,
  paragraphs: [
    `A tuple rarely stays where it was created. It goes into a function, comes back changed, and is handed to the next one. Two things can go wrong on the way: the receiving function asks for more rights than it needs, or an array method drops the positions.`,
    `Both have the same cause. The tuple's methods come from Array, and they are declared for a list of any length. reverse, map and slice therefore return T[], and the compiler no longer knows how many elements there are.`,
    `The habit that helps is small. Take tuples as readonly, destructure them, and return a new literal.`
  ],
  analogy: `Hand a sealed egg carton to a friend and it arrives as six eggs in six hollows. Tip the eggs into a bag first and all you can say is that there are some.`,
  wrongCode: `type Range = [low: number, high: number];

const depths: Range = [-40, -5];
const heights: Range = depths.map(Math.abs).reverse();`,
  compilerError: `index.ts(4,7): error TS2322: Type 'number[]' is not assignable to type 'Range'.
  Target requires 2 element(s) but source may have fewer.`,
  code: `type Range = readonly [low: number, high: number];

function mirror([low, high]: Range): Range {
  return [-high, -low];
}

const depths: Range = [-40, -5];
const heights = mirror(depths);
console.log(depths, heights, heights[1] - heights[0]);`,
  compilerResult: `No errors.`,
  output: `[ -40, -5 ] [ 5, 40 ] 35`,
  note: `mirror(mirror(depths)) type-checks as well, since the function returns exactly what it accepts.`,
  mistakes: [
    `Sorting a tuple in place. sort is allowed on a mutable tuple and happily swaps elements whose types differ.`,
    `Repairing the lost positions with an assertion at each call. Write one function that builds the literal.`
  ],
  edgeCases: [
    `readonly exists only in the types. Code without types can still change the array.`
  ],
  subsections: [
    {
      heading: `3.1 Readonly in parameters`,
      level: `intermediate`,
      paragraphs: [
        `A mutable tuple can be passed where a readonly one is expected. The other way round is refused with the remark that a readonly type cannot be assigned to the mutable type, since the function might change its argument. So a function that only reads should say readonly, and then accepts both.`,
        `If you write helpers without it, sooner or later a colleague cannot pass an as const value and will solve that with an assertion.`
      ],
      analogy: `Anyone may look at a museum piece, including its owner. Only the owner may repaint it.`,
      wrongCode: `function mix(colour: [number, number, number]): string {
  return \`rgb(\${colour.join(" ")})\`;
}

const brick = [178, 74, 52] as const;
mix(brick);`,
      compilerError: `index.ts(6,5): error TS2345: Argument of type 'readonly [178, 74, 52]' is not assignable to parameter of type '[number, number, number]'.
  The type 'readonly [178, 74, 52]' is 'readonly' and cannot be assigned to the mutable type '[number, number, number]'.`,
      code: `type Rgb = readonly [red: number, green: number, blue: number];

function mix(a: Rgb, b: Rgb): Rgb {
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
}

const brick = [178, 74, 52] as const;
const paper: [number, number, number] = [250, 246, 238];
console.log(\`rgb(\${mix(brick, paper).join(" ")})\`);`,
      compilerResult: `No errors.`,
      output: `rgb(214 160 145)`,
      note: `mix does not use map. On a tuple, map returns an ordinary number[] and loses the length, so writing out three positions is both shorter and safer here.`
    },
    {
      heading: `3.2 What map, slice and spread do to a tuple`,
      level: `intermediate`,
      paragraphs: [
        `Array methods return arrays. slice, map, filter and concat on a tuple give you T[] with the union of the elements. Spread is the exception: [...pair, extra] in a context that expects a tuple, or with as const, retains the positions.`,
        `If you have to transform a tuple, build a new literal. For more than four elements, a mapped helper with a tested assertion may pay off.`
      ],
      analogy: `Pour a six-pack into a bucket and you still have six bottles, but the bucket has no compartments.`,
      wrongCode: `type Split = [warmup: number, race: number];

const minutes: Split = [12, 45];
const seconds: Split = minutes.map((value) => value * 60);`,
      compilerError: `index.ts(4,7): error TS2322: Type 'number[]' is not assignable to type 'Split'.
  Target requires 2 element(s) but source may have fewer.`,
      code: `type Split = [warmup: number, race: number];

const minutes: Split = [12, 45];
const seconds: Split = [minutes[0] * 60, minutes[1] * 60];
const withCooldown: [...Split, number] = [...minutes, 10];

console.log(seconds);
console.log(withCooldown, withCooldown[2]);`,
      compilerResult: `No errors.`,
      output: `[ 720, 2700 ]
[ 12, 45, 10 ] 10`,
      note: `The error talks about "target requires 2 element(s) but source may have fewer". That phrase tells you that a tuple turned into an array on the way.`
    }
  ]
};
