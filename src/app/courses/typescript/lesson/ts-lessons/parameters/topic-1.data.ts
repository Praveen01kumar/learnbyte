import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Question mark or default value`,
  level: `beginner`,
  paragraphs: [
    `You know both forms from Typing functions: note?: string lets callers leave an argument out, and copies = 1 does the same and names a replacement. What matters now is who deals with the gap. With a question mark it is the body, where the type is string | undefined. With a default it is the signature, and the body sees a plain number.`,
    `So look for a sensible value first. If there is one, write it as a default. If a missing argument means something of its own, such as "no inscription on this cake", use the question mark and handle that case. If neither fits, the parameter should be required.`,
    `Two rules from JavaScript decide the details. Only undefined activates a default, so null, 0 and an empty string pass straight through. And arguments are matched by position, which is why a required parameter cannot follow an optional one (TS1016).`
  ],
  analogy: `A cake order form has a size, which is medium unless you tick another box, and a line for the text on top. An empty size has an obvious meaning. An empty text line needs a decision by the baker.`,
  wrongCode: `function cakeOrder(flavour: string, size = "medium", inscription?: string): string {
  return \`\${size} \${flavour} cake: "\${inscription.toUpperCase()}"\`;
}`,
  compilerError: `index.ts(2,39): error TS18048: 'inscription' is possibly 'undefined'.`,
  code: `function cakeOrder(flavour: string, size: "small" | "medium" = "medium", inscription?: string): string {
  const cake = \`\${size} \${flavour} cake\`;
  return inscription === undefined ? \`\${cake}, plain\` : \`\${cake}: "\${inscription.toUpperCase()}"\`;
}

console.log(cakeOrder("lemon"));
console.log(cakeOrder("walnut", "small"));
console.log(cakeOrder("carrot", undefined, "Happy 40th"));`,
  compilerResult: `No errors.`,
  emittedJs: `function cakeOrder(flavour, size = "medium", inscription) {
    const cake = \`\${size} \${flavour} cake\`;
    return inscription === undefined ? \`\${cake}, plain\` : \`\${cake}: "\${inscription.toUpperCase()}"\`;
}
console.log(cakeOrder("lemon"));
console.log(cakeOrder("walnut", "small"));
console.log(cakeOrder("carrot", undefined, "Happy 40th"));`,
  output: `medium lemon cake, plain
small walnut cake, plain
medium carrot cake: "HAPPY 40TH"`,
  note: `size needs its annotation. Without it the type is string, inferred from "medium", and any text would be accepted.`,
  mistakes: [
    `Silencing the check with inscription!. The first caller who leaves the argument out gets a TypeError.`,
    `Writing size = size || "medium" in the body. An empty string or a zero is then replaced as well, which a real default would not do.`
  ],
  edgeCases: [
    `Data from JSON often contains null where you expect a gap. Convert it at the call with value ?? undefined, and the default works again.`
  ],
  subsections: [
    {
      heading: `1.1 Optional or a union with undefined`,
      level: `intermediate`,
      paragraphs: [
        `note?: string and note: string | undefined look the same from inside the function. For callers they differ. The first may be left out. The second must be passed, even if the value is undefined, and forgetting it is an error.`,
        `The stricter form is useful when forgetting would be dangerous. It forces the person at the call to think about it: I know there is a parent id, and in this case there is none.`
      ],
      analogy: `"Any allergies?" can be an empty line on the form or a question the nurse asks aloud. Both allow "none". Only one of them makes sure that you have been asked.`,
      wrongCode: `function saveNote(text: string, folderId: string | undefined): string {
  return \`\${text} -> \${folderId ?? "inbox"}\`;
}

saveNote("Buy stamps");`,
      compilerError: `index.ts(5,1): error TS2554: Expected 2 arguments, but got 1.`,
      code: `function saveNote(text: string, folderId: string | undefined): string {
  return \`\${text} -> \${folderId ?? "inbox"}\`;
}

function saveDraft(text: string, folderId?: string): string {
  return \`\${text} -> \${folderId ?? "drafts"}\`;
}

console.log(saveNote("Buy stamps", undefined));
console.log(saveNote("Call Rosa", "f-12"));
console.log(saveDraft("Dear all"));`,
      compilerResult: `No errors.`,
      output: `Buy stamps -> inbox
Call Rosa -> f-12
Dear all -> drafts`,
      note: `The option exactOptionalPropertyTypes concerns properties, not parameters. An optional parameter always accepts an explicit undefined.`
    },
    {
      heading: `1.2 Defaults that depend on other parameters`,
      level: `intermediate`,
      paragraphs: [
        `A default can be any expression, including a call or a formula with earlier parameters. It is evaluated anew at each call that needs it, from left to right. So a list created as a default is a fresh one each time, unlike in Python, where that detail has ruined many evenings.`,
        `Only parameters to the left are available. Refer to one on the right and TypeScript reports TS2373.`
      ],
      analogy: `The tip is usually ten percent of the bill. You can work it out as soon as you know the bill, and not a moment earlier.`,
      wrongCode: `function rentalEnd(endHour = startHour + 2, startHour = 9): string {
  return \`\${startHour}:00-\${endHour}:00\`;
}`,
      compilerError: `index.ts(1,30): error TS2373: Parameter 'endHour' cannot reference identifier 'startHour' declared after it.`,
      code: `let ticketsPrinted = 0;
const nextTicket = (): number => ++ticketsPrinted;

function rental(startHour = 9, endHour = startHour + 2, ticket = nextTicket()): string {
  return \`#\${ticket} \${startHour}:00-\${endHour}:00\`;
}

console.log(rental());
console.log(rental(14));
console.log(rental(14, 20, 99));
console.log(rental(16), "| printed:", ticketsPrinted);`,
      compilerResult: `No errors.`,
      output: `#1 9:00-11:00
#2 14:00-16:00
#99 14:00-20:00
#3 16:00-18:00 | printed: 3`,
      note: `Watch the third call: a ticket number was supplied, so nextTicket did not run. A default with side effects runs only sometimes, which is a good reason to avoid side effects in defaults.`
    }
  ]
};
