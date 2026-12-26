import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Two ways to arrive at a value`,
  level: `beginner`,
  paragraphs: [
    `Start with the simplest members. A literal such as 12 or "north" is constant. A member without an initializer is constant too, as long as the one above it is: the compiler adds one and knows the result.`,
    `Now replace the literal with a function call. To know what Math.max(3, 8) returns, somebody has to run it. You know the answer, but the compiler does not run your code or anybody's library code, so it writes the call into the JavaScript and leaves the work to Node or the browser. That member is computed.`,
    `The word "computed" is a little misleading. The compiler does compute constant members, it even does arithmetic for you. What matters is when: constant means settled while compiling, computed means settled while the program loads.`
  ],
  analogy: `A bakery price list says 2.40 for a roll, and "today's price" for the fish sandwich. You can copy the first into a printed flyer. For the second you have to be in the shop.`,
  wrongCode: `enum Exposure {
  Short = Math.max(1, 5),
  Medium,
  Long,
}

console.log(Exposure.Medium);`,
  compilerError: `index.ts(3,3): error TS1061: Enum member must have initializer.
index.ts(4,3): error TS1061: Enum member must have initializer.`,
  code: `enum Exposure {
  Short = 5,
  Medium,
  Long = Math.max(60, 45),
}

console.log(Exposure.Short, Exposure.Medium, Exposure.Long);`,
  compilerResult: `No errors.`,
  emittedJs: `var Exposure;
(function (Exposure) {
    Exposure[Exposure["Short"] = 5] = "Short";
    Exposure[Exposure["Medium"] = 6] = "Medium";
    Exposure[Exposure["Long"] = Math.max(60, 45)] = "Long";
})(Exposure || (Exposure = {}));
console.log(Exposure.Short, Exposure.Medium, Exposure.Long);`,
  output: `5 6 60`,
  note: `In the output, 5 and 6 are finished numbers, while Math.max(60, 45) is still there as a call.`,
  mistakes: [
    `Believing that the compiler evaluates Math.max because the arguments are literals. It never calls functions, however harmless they look.`,
    `Reading "constant" as "cannot be reassigned". Both kinds are read-only for the type checker. The distinction is about when the value is known.`
  ],
  edgeCases: [
    `A computed member is evaluated exactly once, when the enum declaration is executed. Reading it later is an ordinary property access.`
  ],
  subsections: [
    {
      heading: `1.1 Members without an initializer`,
      level: `beginner`,
      paragraphs: [
        `A bare member name depends on its neighbour above. If that neighbour is a constant number, all is well. If it is a string or a computed member, the compiler has nothing to count from and reports TS1061 on the bare one.`,
        `Three ways out exist. Give the member its own value, move it above the computed one, or group the computed members at the end. The last option is the common habit, and it also makes the list easier to scan.`
      ],
      analogy: `In a queue where everyone remembers "I am after the lady with the red scarf", the system collapses if the lady is only described as "someone who will arrive later".`,
      wrongCode: `enum Aperture {
  Wide = 2,
  Detected = "f/2.8".length,
  Narrow,
}`,
      compilerError: `index.ts(4,3): error TS1061: Enum member must have initializer.`,
      code: `enum Aperture {
  Wide = 2,
  Narrow,
  Detected = "f/2.8".length,
}

console.log(Aperture.Wide, Aperture.Narrow);
console.log(Aperture.Detected);`,
      compilerResult: `No errors.`,
      output: `2 3
5`,
      note: `The error points at Narrow, but the cause is one line higher. Look up, not down.`
    },
    {
      heading: `1.2 Reading the emitted code to find out`,
      level: `beginner`,
      paragraphs: [
        `When you are unsure about an expression, compile it and look. If you see a number or a quoted string on the right-hand side, the member was constant. If you see your expression, it was computed.`,
        `This little experiment takes ten seconds, and it is more reliable than remembering a list. The TypeScript playground shows the output next to the source as well.`
      ],
      analogy: `To learn whether the soup in a restaurant is home-made you can ask the waiter, or you can glance into the kitchen and see whether there is a pot or a tin.`,
      wrongCode: `enum Tile {
  Width = 256,
  Area = Width * Hieght,
  Height = 256,
}`,
      compilerError: `index.ts(3,18): error TS2552: Cannot find name 'Hieght'. Did you mean 'Height'?`,
      code: `enum Tile {
  Width = 256,
  Height = 128,
  Area = Width * Height,
  Label = "tile".length,
}

console.log(Tile.Area, Tile.Label);`,
      compilerResult: `No errors.`,
      emittedJs: `var Tile;
(function (Tile) {
    Tile[Tile["Width"] = 256] = "Width";
    Tile[Tile["Height"] = 128] = "Height";
    Tile[Tile["Area"] = 32768] = "Area";
    Tile[Tile["Label"] = "tile".length] = "Label";
})(Tile || (Tile = {}));
console.log(Tile.Area, Tile.Label);`,
      output: `32768 4`,
      note: `Area became 32768 in the output. The length of a string literal stayed as it was, because reading a property is not on the list of things the compiler evaluates here.`
    }
  ]
};
