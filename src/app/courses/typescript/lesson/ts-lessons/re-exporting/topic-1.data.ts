import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Passing exports through a file`,
  level: `beginner`,
  paragraphs: [
    `Write export with braces, the names, and from with a path. The names become exports of the current file, although they were declared elsewhere. One line replaces an import followed by an export list.`,
    `There is a subtle difference to that longer version. The combined statement creates no local name. It connects your export table to the other module's table and that is all. If you also want to use the function in the same file, you need a separate import.`,
    `Renaming with as works the way it does in export lists, so the middle file can present other names than the source.`
  ],
  analogy: `A travel agent sells you a train ticket. The railway made it, the railway runs the train, and the agent never sits in it. You simply did not have to go to the station.`,
  wrongCode: `// file: knots.ts
export const bowline = (metres: number): string => \`bowline in \${metres} m rope\`;
// file: index.ts
export { bowline } from "./knots.js";

console.log(bowline(3));`,
  compilerError: `index.ts(3,13): error TS2304: Cannot find name 'bowline'.`,
  code: `// file: knots.ts
export const bowline = (metres: number): string => \`bowline in \${metres} m rope\`;
export const reef = (metres: number): string => \`reef knot in \${metres} m rope\`;
// file: index.ts
import { bowline } from "./knots.js";
export { bowline, reef as squareKnot } from "./knots.js";

console.log(bowline(3));`,
  compilerResult: `No errors.`,
  emittedJs: `import { bowline } from "./knots.js";
export { bowline, reef as squareKnot } from "./knots.js";
console.log(bowline(3));`,
  output: `bowline in 3 m rope`,
  note: `TS2304 on a name you can see in the export line above is the sign for this. The line passes the name on, it does not bring it in.`,
  mistakes: [
    `Adding import and export for names that the file never uses. The short form says it better and leaves no unused import behind.`,
    `Re-exporting things from a third-party package without a reason. You take over responsibility for an interface you do not control.`
  ],
  edgeCases: [
    `Re-exported bindings stay live. If the source module changes an exported variable, importers of the middle file see the new value.`
  ],
  subsections: [
    {
      heading: `1.1 Turning a default into a named export`,
      level: `beginner`,
      paragraphs: [
        `A default export has the name default, so it can be passed along like any other. Write default as and a proper name inside the braces. This is the standard way to combine files that each have a default export into one entry with named exports.`,
        `The reverse is possible too: a named export can leave the file as default.`
      ],
      analogy: `In the kitchen everybody says "the chef". On the restaurant's website she needs a name.`,
      wrongCode: `// file: badge.ts
export default class Badge {
  constructor(readonly text: string) {}
}
// file: ui.ts
export { Badge } from "./badge.js";
// file: index.ts
import { Badge } from "./ui.js";
console.log(new Badge("new").text);`,
      compilerError: `ui.ts(1,10): error TS2614: Module '"./badge.js"' has no exported member 'Badge'. Did you mean to use 'import Badge from "./badge.js"' instead?`,
      code: `// file: badge.ts
export default class Badge {
  constructor(readonly text: string) {}
}
// file: ribbon.ts
export default function ribbon(text: string): string {
  return \`~~ \${text} ~~\`;
}
// file: ui.ts
export { default as Badge } from "./badge.js";
export { default as ribbon } from "./ribbon.js";
// file: index.ts
import { Badge, ribbon } from "./ui.js";

console.log(new Badge("new").text);
console.log(ribbon("sale"));`,
      compilerResult: `No errors.`,
      output: `new
~~ sale ~~`,
      note: `From here on the name is fixed for everyone who imports from ui.ts. You get the advantages of a named export without touching the original files.`
    },
    {
      heading: `1.2 Wrapping instead of forwarding`,
      level: `intermediate`,
      paragraphs: [
        `Sometimes you do not want to pass a function along as it is. You want to restrict it, add a default or hide an option. Then import it, write your own function, and export that. The middle file is no longer just a signpost, it is an adapter.`,
        `This is worth doing around third-party packages. When the package changes, one file of yours changes.`
      ],
      analogy: `A hotel does not give you the number of the taxi company. It says "call the desk", and the desk decides whom to phone this year.`,
      wrongCode: `// file: vendor-map.ts
export function drawMap(lat: number, lon: number, zoom: number, apiVersion: 1 | 2): string {
  return \`map v\${apiVersion} \${lat},\${lon} x\${zoom}\`;
}
// file: maps.ts
export { drawMap } from "./vendor-map.js";
// file: index.ts
import { drawMap } from "./maps.js";
console.log(drawMap(52.1, 5.1));`,
      compilerError: `index.ts(2,13): error TS2554: Expected 4 arguments, but got 2.`,
      code: `// file: vendor-map.ts
export function drawMap(lat: number, lon: number, zoom: number, apiVersion: 1 | 2): string {
  return \`map v\${apiVersion} \${lat},\${lon} x\${zoom}\`;
}
// file: maps.ts
import { drawMap as vendorDraw } from "./vendor-map.js";

export function drawMap(lat: number, lon: number, zoom = 12): string {
  return vendorDraw(lat, lon, zoom, 2);
}
// file: index.ts
import { drawMap } from "./maps.js";

console.log(drawMap(52.1, 5.1));
console.log(drawMap(52.1, 5.1, 6));`,
      compilerResult: `No errors.`,
      output: `map v2 52.1,5.1 x12
map v2 52.1,5.1 x6`,
      note: `Same name, different contract. Callers cannot pass apiVersion any more, which is the purpose.`
    }
  ]
};
