import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. State subsets and leftover variants`,
  level: `intermediate`,
  paragraphs: [
    `Processes have states, and few operations are allowed in all of them. You can cancel an order unless it has been delivered. You can edit an article unless it is archived. The word unless translates into Exclude.`,
    `With a discriminated union the second argument is a pattern, as with Extract. A variant that fits { phase: "landed" } is dropped and the other variants keep all their fields.`,
    `The callers profit most. A function that accepts Exclude<Flight, landed> cannot be called with an unchecked value, so the check moves to the place where somebody can react to a "no".`
  ],
  analogy: `A swimming pool lets you change your ticket any day except after the visit. The desk checks the date before it opens the change form. The form itself has no box for "already been there".`,
  wrongCode: `type Drone =
  | { phase: "idle"; battery: number }
  | { phase: "airborne"; battery: number; altitude: number }
  | { phase: "lost"; lastSeen: string };

type Reachable = Exclude<Drone, { phase: "lost" }>;

const missing: Drone = { phase: "lost", lastSeen: "pier 3" };
const target: Reachable = missing;`,
  compilerError: `index.ts(9,7): error TS2322: Type '{ phase: "lost"; lastSeen: string; }' is not assignable to type 'Reachable'.
  Type '{ phase: "lost"; lastSeen: string; }' is missing the following properties from type '{ phase: "airborne"; battery: number; altitude: number; }': battery, altitude`,
  code: `type Drone =
  | { phase: "idle"; battery: number }
  | { phase: "airborne"; battery: number; altitude: number }
  | { phase: "lost"; lastSeen: string };

type Reachable = Exclude<Drone, { phase: "lost" }>;

const batteryLine = (drone: Reachable): string => \`\${drone.phase}: \${drone.battery}%\`;

const fleet: Drone[] = [
  { phase: "idle", battery: 88 },
  { phase: "lost", lastSeen: "pier 3" },
  { phase: "airborne", battery: 41, altitude: 60 },
];

for (const drone of fleet) {
  console.log(drone.phase === "lost" ? \`search near \${drone.lastSeen}\` : batteryLine(drone));
}`,
  compilerResult: `No errors.`,
  output: `idle: 88%
search near pier 3
airborne: 41%`,
  note: `After the lost variant is gone, every remaining variant has a battery, so batteryLine reads it without a check. That is a good reason to remove a variant.`,
  mistakes: [
    `Passing "lost" instead of { phase: "lost" }. No object is assignable to a string, so nothing would be removed.`,
    `Repeating the test for the excluded state inside the function. The type already guarantees it.`
  ],
  edgeCases: [
    `The pattern must be as wide as the variant. A variant tagged "a" | "b" is not removed by a pattern tagged "a" and stays in the result with both tags.`
  ],
  subsections: [
    {
      heading: `4.1 Transitions that never lead back to the start`,
      level: `intermediate`,
      paragraphs: [
        `Once a parcel has left the "created" state it should not return there. A type for the target of a transition can say so: all states except the first. Combined with a table that lists the allowed targets per state, you have a small state machine that the compiler reads along with you.`,
        `Mapped types and Exclude work well together here. For each state, the possible targets are the states other than itself, which rules out transitions that go nowhere.`
      ],
      analogy: `A board game figure can be sent almost anywhere by the cards. No card says "move to the square you are standing on", and none says "back into the box".`,
      wrongCode: `type Stage = "created" | "packed" | "shipped" | "returned";
type Transitions = { [S in Stage]: Exclude<Stage, S | "created">[] };

const transitions: Transitions = {
  created: ["packed"],
  packed: ["shipped", "created"],
  shipped: ["shipped"],
  returned: [],
};`,
      compilerError: `index.ts(6,23): error TS2322: Type '"created"' is not assignable to type '"shipped" | "returned"'.
index.ts(7,13): error TS2322: Type '"shipped"' is not assignable to type '"packed" | "returned"'.`,
      code: `type Stage = "created" | "packed" | "shipped" | "returned";
type Transitions = { [S in Stage]: Exclude<Stage, S | "created">[] };

const transitions: Transitions = {
  created: ["packed"],
  packed: ["shipped"],
  shipped: ["returned"],
  returned: ["packed"],
};

function canMove(from: Stage, to: Stage): boolean {
  const targets: readonly Stage[] = transitions[from];
  return targets.includes(to);
}

console.log(canMove("packed", "shipped"), canMove("shipped", "packed"));`,
      compilerResult: `No errors.`,
      output: `true false`,
      note: `Widening to readonly Stage[] before calling includes is deliberate. On the narrower array type, includes would reject a to that is not in its element type.`
    },
    {
      heading: `4.2 Members that one union has and another lacks`,
      level: `advanced`,
      paragraphs: [
        `Put two unions in and Exclude computes a difference. That is a neat tool for comparing versions: which commands does the new protocol have that the old one did not, and which were removed?`,
        `Run it in both directions, because each answers a different question. When both results are never, the two unions have the same members.`
      ],
      analogy: `Two shopping lists lie on the table. What is on mine and not on yours? What is on yours and not on mine? Only the two answers together tell you whether the lists agree.`,
      wrongCode: `type OldCommand = "start" | "stop" | "eject";
type NewCommand = "start" | "stop" | "pause" | "resume";

type Added = Exclude<NewCommand, OldCommand>;
type Removed = Exclude<OldCommand, NewCommand>;

const notes: Record<Added, string> = { pause: "hold playback", eject: "gone" };
const migration: Record<Removed, NewCommand> = { eject: "stop" };`,
      compilerError: `index.ts(7,64): error TS2322: Type '{ pause: string; eject: string; }' is not assignable to type 'Record<Added, string>'.
  Object literal may only specify known properties, and 'eject' does not exist in type 'Record<Added, string>'.`,
      code: `type OldCommand = "start" | "stop" | "eject";
type NewCommand = "start" | "stop" | "pause" | "resume";

type Added = Exclude<NewCommand, OldCommand>;
type Removed = Exclude<OldCommand, NewCommand>;

const introduced: Added[] = ["pause", "resume"];
const replacement: Record<Removed, NewCommand> = { eject: "stop" };

function upgrade(command: OldCommand): NewCommand {
  return command === "eject" ? replacement[command] : command;
}

console.log(introduced.join(", "));
console.log((["start", "eject"] as const).map(upgrade));`,
      compilerResult: `No errors.`,
      output: `pause, resume
[ 'start', 'stop' ]`,
      note: `In upgrade the check for "eject" narrows the rest to "start" | "stop". Narrowing removes members from a union in the same way Exclude does, only driven by a runtime test.`
    }
  ]
};
