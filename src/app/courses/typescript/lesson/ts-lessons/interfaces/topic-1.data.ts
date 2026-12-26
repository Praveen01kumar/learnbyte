import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What an interface is`,
  level: `beginner`,
  paragraphs: [
    `An interface declaration starts with the keyword interface, then a name, then a body in braces listing members. Each member has a name and a type. There is no equals sign and no value anywhere, because an interface describes objects; it does not make one.`,
    `Names are written in PascalCase by convention, and the members end with semicolons. Commas are accepted too, which surprises people, but most TypeScript code has settled on semicolons, and mixing the two in one file only distracts the reader.`,
    `When the compiler meets the declaration, it creates a type and records the members by name. From then on, whenever a value flows into a place typed with that interface, the checker walks through those members and looks for a matching one on the value. Nothing else about the value matters: not where it was created, not whether a class made it.`
  ],
  analogy: `A bicycle rental desk has a laminated card listing what every returned bike must have: two wheels, a bell, a lock. The card is not a bike. It is what the staff hold up against each bike that comes in.`,
  wrongCode: `interface RentalBike {
  frameNumber: string;
  gears: number;
}

const returned: RentalBike = { frameNumber: "FR-7781" };`,
  compilerError: `index.ts(6,7): error TS2741: Property 'gears' is missing in type '{ frameNumber: string; }' but required in type 'RentalBike'.`,
  code: `interface RentalBike {
  frameNumber: string;
  gears: number;
}

function returnSlip(bike: RentalBike): string {
  return \`\${bike.frameNumber} back in the rack, \${bike.gears} gears checked\`;
}

const cityBike: RentalBike = { frameNumber: "FR-7781", gears: 7 };
console.log(returnSlip(cityBike));
console.log(returnSlip({ frameNumber: "FR-9004", gears: 21 }));`,
  compilerResult: `No errors.`,
  output: `FR-7781 back in the rack, 7 gears checked
FR-9004 back in the rack, 21 gears checked`,
  note: `TS2741 is the message for exactly one missing property. When several are missing you get a list under TS2739. Both mean the same thing: the value does not honour the contract yet.`,
  mistakes: [
    `Writing interface RentalBike = { ... }. The equals sign belongs to type aliases, and with an interface it is a syntax error.`,
    `Putting values in the body, such as gears: 7, and expecting a default. That line says the only allowed value is the number 7.`
  ],
  edgeCases: [
    `Declaring an interface has no runtime cost whatsoever. A module with two hundred interfaces and nothing else compiles to an empty module.`
  ],
  subsections: [
    {
      heading: `1.1 Reading the contract from both sides`,
      level: `beginner`,
      paragraphs: [
        `A contract has two parties. The function that receives a value may rely on every required member being there. The caller has to deliver every one. New TypeScript users tend to see only the second half, the part with the red underline, and miss how much the first half gives them: inside the function there is no need for defensive checks.`,
        `The receiving side is limited as well. It may only touch members the interface lists, even when the actual object has more. This keeps the function honest about what it depends on.`
      ],
      analogy: `When you hire a venue with "projector included", the venue must provide one and you may plan your slides around it. You cannot count on a coffee machine that nobody mentioned, even if you spot one in the corner.`,
      wrongCode: `interface Venue {
  hall: string;
  hasProjector: boolean;
}

function planTalk(venue: Venue): string {
  return venue.hall + " / " + venue.coffeeMachine;
}`,
      compilerError: `index.ts(7,37): error TS2339: Property 'coffeeMachine' does not exist on type 'Venue'.`,
      code: `interface Venue {
  hall: string;
  hasProjector: boolean;
}

function planTalk(venue: Venue): string {
  const visuals = venue.hasProjector ? "slides" : "whiteboard";
  return \`\${venue.hall}: bring \${visuals}\`;
}

const northWing = { hall: "North Wing", hasProjector: true, coffeeMachine: "broken" };
console.log(planTalk(northWing));
console.log(planTalk({ hall: "Cellar", hasProjector: false }));`,
      compilerResult: `No errors.`,
      output: `North Wing: bring slides
Cellar: bring whiteboard`,
      note: `If a function needs a member that is not in the interface, that is a design question: either the contract is incomplete or the function wants too much. Decide which before you add the line.`
    },
    {
      heading: `1.2 Interfaces vanish from the emitted code`,
      level: `beginner`,
      paragraphs: [
        `Because an interface is only a description, the compiler removes it when it writes JavaScript. You can export it, import it and use it in fifty files, and none of those files will contain a trace of it afterwards.`,
        `The practical consequence is that you cannot loop over the members of an interface, print its name, or test a value against it with instanceof. When you need the list of keys at runtime, you need a real array or object that lives in the JavaScript world.`
      ],
      analogy: `The seating plan taped to the wall during a wedding rehearsal is gone on the day itself. Guests still sit in the right places, because the plan did its work beforehand.`,
      wrongCode: `interface SeedPacket {
  species: string;
  count: number;
}

console.log(Object.keys(SeedPacket));`,
      compilerError: `index.ts(6,25): error TS2693: 'SeedPacket' only refers to a type, but is being used as a value here.`,
      code: `interface SeedPacket {
  species: string;
  sowBefore: string;
  count: number;
}

const packetKeys: (keyof SeedPacket)[] = ["species", "sowBefore", "count"];

const packet: SeedPacket = { species: "Beetroot", sowBefore: "2027-05", count: 40 };
for (const key of packetKeys) {
  console.log(key, "=", packet[key]);
}`,
      compilerResult: `No errors.`,
      emittedJs: `const packetKeys = ["species", "sowBefore", "count"];
const packet = { species: "Beetroot", sowBefore: "2027-05", count: 40 };
for (const key of packetKeys) {
    console.log(key, "=", packet[key]);
}`,
      output: `species = Beetroot
sowBefore = 2027-05
count = 40`,
      note: `The keyof annotation guards the array against typos, although it does not force you to list every key. Leave one out and the compiler stays quiet.`
    }
  ]
};
