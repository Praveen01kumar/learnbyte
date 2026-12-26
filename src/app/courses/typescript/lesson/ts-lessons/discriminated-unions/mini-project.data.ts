import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Parcel tracking from an event log`,
  description: [
    `A depot stores what happens to a parcel as a list of events. From this list you will compute the current state. There are two discriminated unions, one for the events and one for the states, a reducer that connects them, and a parser for the lines of the log.`,
    `Each state holds only what is known at that point. Look at how the number of attempts moves from one variant to the next. Afterwards add an event "damaged" with a description. The switch in advance does not force you to handle it, since it has a default for events that do not fit. The function describeEvent does force you, because it has none.`
  ],
  code: `type ParcelEvent =
  | { type: "accepted"; depot: string }
  | { type: "loaded"; van: string }
  | { type: "missed"; reason: string }
  | { type: "delivered"; signedBy: string };

type ParcelState =
  | { status: "announced" }
  | { status: "stored"; depot: string; attempts: number }
  | { status: "travelling"; van: string; depot: string; attempts: number }
  | { status: "done"; signedBy: string }
  | { status: "returned"; reason: string };

const MAX_ATTEMPTS = 2;

function advance(state: ParcelState, event: ParcelEvent): ParcelState {
  switch (state.status) {
    case "announced":
      return event.type === "accepted" ? { status: "stored", depot: event.depot, attempts: 0 } : state;
    case "stored":
      return event.type === "loaded" ? { ...state, status: "travelling", van: event.van } : state;
    case "travelling":
      switch (event.type) {
        case "delivered":
          return { status: "done", signedBy: event.signedBy };
        case "missed": {
          const attempts = state.attempts + 1;
          return attempts >= MAX_ATTEMPTS
            ? { status: "returned", reason: event.reason }
            : { status: "stored", depot: state.depot, attempts };
        }
        default:
          return state;
      }
    case "done":
    case "returned":
      return state;
  }
}

function describeEvent(event: ParcelEvent): string {
  switch (event.type) {
    case "accepted":
      return \`accepted in \${event.depot}\`;
    case "loaded":
      return \`loaded into \${event.van}\`;
    case "missed":
      return \`not delivered, \${event.reason}\`;
    case "delivered":
      return \`signed by \${event.signedBy}\`;
  }
}

function parseEvent(line: string): ParcelEvent | undefined {
  const [type, detail = ""] = line.split(":").map((part) => part.trim());
  switch (type) {
    case "accepted":
      return { type, depot: detail };
    case "loaded":
      return { type, van: detail };
    case "missed":
      return { type, reason: detail };
    case "delivered":
      return { type, signedBy: detail };
    default:
      return undefined;
  }
}

function track(log: string[]): ParcelState {
  let state: ParcelState = { status: "announced" };
  for (const line of log) {
    const event = parseEvent(line);
    if (event === undefined) {
      console.log(\`  ignored "\${line}"\`);
      continue;
    }
    state = advance(state, event);
    console.log(\`  \${describeEvent(event)} -> \${state.status}\`);
  }
  return state;
}

const first = track(["accepted: Aarhus", "loaded: van 4", "missed: nobody home", "loaded: van 9", "delivered: P. Holm"]);
console.log(first.status === "done" ? \`handed to \${first.signedBy}\` : "still on the way");
const second = track(["accepted: Odense", "weighed: 3 kg", "loaded: van 2", "missed: closed", "loaded: van 2", "missed: moved away"]);
console.log(JSON.stringify(second));`,
  compilerResult: `No errors.`,
  output: `  accepted in Aarhus -> stored
  loaded into van 4 -> travelling
  not delivered, nobody home -> stored
  loaded into van 9 -> travelling
  signed by P. Holm -> done
handed to P. Holm
  accepted in Odense -> stored
  ignored "weighed: 3 kg"
  loaded into van 2 -> travelling
  not delivered, closed -> stored
  loaded into van 2 -> travelling
  not delivered, moved away -> returned
{"status":"returned","reason":"moved away"}`
};
