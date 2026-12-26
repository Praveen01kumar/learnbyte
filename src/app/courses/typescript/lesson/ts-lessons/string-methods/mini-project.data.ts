import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Contact list importer`,
  description: [
    `Someone pasted a contact list from three sources into one text box. The importer has to split it into lines, repair the spacing, read name, phone and tags from each line, and print a neat table. Lines it cannot read are reported and not guessed at.`,
    `Nearly every group of methods shows up. The two functions that can fail return a union, so the main loop cannot forget the bad lines. As an extension, add a search function that finds a contact regardless of case and accents.`
  ],
  code: `interface Contact {
  name: string;
  phone: string;
  tags: string[];
}

type ParseResult = { ok: true; contact: Contact } | { ok: false; reason: string };

const collapse = (text: string): string => text.normalize("NFC").trim().split(/\\s+/).join(" ");

function titleCase(name: string): string {
  return collapse(name)
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

function formatPhone(raw: string): string | undefined {
  const digits = raw.replace(/\\D/g, "");
  if (digits.length !== 9) return undefined;
  return [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6)].join(" ");
}

function parseLine(line: string): ParseResult {
  const [rawName = "", rawPhone = "", ...rest] = line.split(/[;|]/);
  if (rawName.trim() === "") return { ok: false, reason: "no name" };

  const phone = formatPhone(rawPhone);
  if (phone === undefined) return { ok: false, reason: \`bad phone "\${rawPhone.trim()}"\` };

  const tags = [...rest.join(" ").matchAll(/#(\\w+)/g)].map(([, tag]) => tag.toLowerCase());
  return { ok: true, contact: { name: titleCase(rawName), phone, tags } };
}

const pasted = \`
  AGNES   lund ; 555-010-223 ; #Board #print
hugo PRIM|555 010 911|
; 555010444
Mia Örn; 12-34 ; #print
  élodie marsh ;555.010.780; call after six #BOARD
\`;

const contacts: Contact[] = [];
pasted
  .split("\\n")
  .filter((line) => line.trim() !== "")
  .forEach((line, index) => {
    const result = parseLine(line);
    if (result.ok) contacts.push(result.contact);
    else console.log(\`skipped line \${index + 1}: \${result.reason}\`);
  });

contacts.sort((a, b) => a.name.localeCompare(b.name, "en-US"));

const width = Math.max(...contacts.map((contact) => contact.name.length)) + 2;
console.log("-".repeat(width + 11));
for (const { name, phone, tags } of contacts) {
  console.log(\`\${name.padEnd(width, ".")}\${phone} \${tags.join(",")}\`.trimEnd());
}
console.log(contacts.filter(({ tags }) => tags.includes("board")).length, "board members");`,
  compilerResult: `No errors.`,
  output: `skipped line 3: no name
skipped line 4: bad phone "12-34"
-------------------------
Agnes Lund....555 010 223 board,print
Élodie Marsh..555 010 780 board
Hugo Prim.....555 010 911
2 board members`
};
