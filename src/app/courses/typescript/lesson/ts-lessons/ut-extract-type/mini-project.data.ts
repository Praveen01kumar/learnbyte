import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Smart home activity log`,
  description: [
    `A hub reports everything that happens in a house as one union of events. The log needs a summary per kind, a separate list for security, and totals for heating. None of these parts repeats an event shape: each asks Extract for what it needs.`,
    `Look at the summarizers table. The mapped type gives every kind its own function with an exact parameter, and summarize connects them through a generic key. To see the design pay off, add an event of kind "window:opened" with a room. The table asks for a summary, and the security group includes it as soon as you extend its pattern.`
  ],
  code: `type HomeEvent =
  | { kind: "door:opened"; door: string; by: string }
  | { kind: "door:locked"; door: string }
  | { kind: "heating:changed"; room: string; celsius: number }
  | { kind: "light:switched"; room: string; on: boolean };

type Kind = HomeEvent["kind"];
type EventOf<K extends Kind> = Extract<HomeEvent, { kind: K }>;
type SecurityKind = Extract<Kind, \`door:\${string}\`>;
type SecurityEvent = EventOf<SecurityKind>;
type RoomEvent = Extract<HomeEvent, { room: string }>;

const summarizers: { [K in Kind]: (event: EventOf<K>) => string } = {
  "door:opened": (event) => \`\${event.by} opened the \${event.door} door\`,
  "door:locked": (event) => \`\${event.door} door locked\`,
  "heating:changed": (event) => \`\${event.room} set to \${event.celsius}C\`,
  "light:switched": (event) => \`\${event.room} light \${event.on ? "on" : "off"}\`,
};

function isKind<K extends Kind>(event: HomeEvent, kind: K): event is EventOf<K> {
  return event.kind === kind;
}

function select<K extends Kind>(events: HomeEvent[], kind: K): EventOf<K>[] {
  return events.filter((event): event is EventOf<K> => isKind(event, kind));
}

function isSecurity(event: HomeEvent): event is SecurityEvent {
  return event.kind.startsWith("door:");
}

function inRoom(events: HomeEvent[], room: string): RoomEvent[] {
  return events.filter((event): event is RoomEvent => "room" in event && event.room === room);
}

const log: HomeEvent[] = [
  { kind: "door:opened", door: "front", by: "Nadia" },
  { kind: "light:switched", room: "hall", on: true },
  { kind: "heating:changed", room: "hall", celsius: 19 },
  { kind: "heating:changed", room: "study", celsius: 22 },
  { kind: "door:locked", door: "front" },
];

for (const event of select(log, "door:opened")) {
  console.log(summarizers["door:opened"](event));
}
console.log("security:", log.filter(isSecurity).map((event) => event.door).join(", "));

const heating = select(log, "heating:changed");
const average = heating.reduce((sum, event) => sum + event.celsius, 0) / heating.length;
console.log("average target:", average);
console.log("hall:", inRoom(log, "hall").map((event) => event.kind).join(", "));`,
  compilerResult: `No errors.`,
  output: `Nadia opened the front door
security: front, front
average target: 20.5
hall: light:switched, heating:changed`
};
