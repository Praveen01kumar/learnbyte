import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A query function for a seed catalogue`,
  description: [
    `A seed shop wants one find function for its catalogue. Called with a code it returns one packet or undefined. With a filter it returns a list, and with a filter and { count: true } it returns only a number. The three results have nothing in common, the callers know which form they use, and the name find is what everybody expects. That is a fair case for overloads.`,
    `Read it with the rules in mind. The wide form stands last, below the three precise ones. The body only selects, and all the work is done in small functions with checked return types. That last form serves callers who receive the target from elsewhere and also makes ReturnType truthful. At the bottom, one check per signature ties type and value together.`,
    `Move the wide signature from the end to the top after you have run it. The declaration still compiles. The typed constants for the code and the plain filter form do not, and that is why they are there.`
  ],
  code: `interface Packet {
  code: string;
  plant: string;
  sowMonth: number;
  organic: boolean;
}

type Filter = Partial<Omit<Packet, "code">>;

const catalogue: readonly Packet[] = [
  { code: "TOM-1", plant: "Tomato", sowMonth: 3, organic: true },
  { code: "KAL-2", plant: "Kale", sowMonth: 5, organic: false },
  { code: "BEA-3", plant: "Bean", sowMonth: 5, organic: true },
];

function byCode(code: string): Packet | undefined {
  return catalogue.find((packet) => packet.code === code);
}

function byFilter(filter: Filter): Packet[] {
  return catalogue.filter(
    (packet) =>
      (filter.plant === undefined || packet.plant === filter.plant) &&
      (filter.sowMonth === undefined || packet.sowMonth === filter.sowMonth) &&
      (filter.organic === undefined || packet.organic === filter.organic),
  );
}

function find(code: string): Packet | undefined;
function find(filter: Filter, options: { count: true }): number;
function find(filter: Filter): Packet[];
function find(target: string | Filter): Packet | Packet[] | undefined;
function find(target: string | Filter, options?: { count: true }): Packet | Packet[] | number | undefined {
  if (typeof target === "string") {
    return byCode(target);
  }
  const matches = byFilter(target);
  return options?.count ? matches.length : matches;
}

const one: Packet | undefined = find("KAL-2");
const may: Packet[] = find({ sowMonth: 5 });
const organicCount: number = find({ organic: true }, { count: true });

console.log(one?.plant ?? "unknown code");
console.log(may.map((packet) => packet.plant).join(", "));
console.log("organic packets:", organicCount);
console.log(find("XXX-9")?.plant ?? "unknown code");

function describeTarget(target: string | Filter): string {
  const result = find(target);
  if (result === undefined) return "nothing";
  return Array.isArray(result) ? \`\${result.length} packets\` : result.plant;
}

console.log(describeTarget("TOM-1"));
console.log(describeTarget({ sowMonth: 5, organic: true }));`,
  compilerResult: `No errors.`,
  output: `Kale
Kale, Bean
organic packets: 2
unknown code
Tomato
1 packets`
};
