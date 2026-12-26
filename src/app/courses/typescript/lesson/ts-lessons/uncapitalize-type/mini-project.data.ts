import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Event log reader for a train operator`,
  description: [
    `A train operator's system reports events under method-like names: onTrainDelayed, onTrainCancelled, onPlatformChanged. The dashboard wants statistics per event under short camelCase keys, and a typed subscription that accepts the plain name. You receive only the handler interface from the vendor, so all types in this project are read out of it.`,
    `EventsOf strips the on prefix, lowers the first letter and collects each payload from the first parameter of the handler. createFeed implements the vendor's interface with a proxy and forwards each call to listeners registered under the short name.`,
    `Try to subscribe to "TrainDelayed" with a capital T after running it, or read minutes from a cancellation. Both stop at the compiler. Then add a handler to VendorHandlers and see that the feed supports it with no further change.`
  ],
  code: `interface VendorHandlers {
  onTrainDelayed(info: { train: string; minutes: number }): void;
  onTrainCancelled(info: { train: string; reason: string }): void;
  onPlatformChanged(info: { train: string; platform: number }): void;
  reset(): void;
}

type EventsOf<T> = {
  [K in keyof T as K extends \`on\${infer Rest}\` ? Uncapitalize<Rest> : never]:
    T[K] extends (payload: infer Payload) => void ? Payload : never;
};

type TrainEvents = EventsOf<VendorHandlers>;
type EventName = keyof TrainEvents;
type Listener<N extends EventName> = (payload: TrainEvents[N]) => void;

function shortName(handler: string): string | undefined {
  const match = /^on([A-Z].*)$/.exec(handler);
  return match ? match[1].charAt(0).toLowerCase() + match[1].slice(1) : undefined;
}

function createFeed() {
  const listeners = new Map<string, Listener<never>[]>();
  const counts = new Map<string, number>();

  const handlers = new Proxy({} as VendorHandlers, {
    get(_target, property) {
      const name = shortName(String(property));
      if (name === undefined) {
        return () => counts.clear();
      }
      return (payload: never) => {
        counts.set(name, (counts.get(name) ?? 0) + 1);
        listeners.get(name)?.forEach((listener) => listener(payload));
      };
    },
  });

  return {
    handlers,
    subscribe<N extends EventName>(name: N, listener: Listener<N>): void {
      const current = listeners.get(name) ?? [];
      listeners.set(name, [...current, listener]);
    },
    count: (name: EventName): number => counts.get(name) ?? 0,
  };
}

const feed = createFeed();
let lostMinutes = 0;

feed.subscribe("trainDelayed", ({ train, minutes }) => {
  lostMinutes += minutes;
  console.log(\`\${train} is \${minutes} min late\`);
});
feed.subscribe("trainCancelled", ({ train, reason }) => {
  console.log(\`\${train} does not run: \${reason}\`);
});

feed.handlers.onTrainDelayed({ train: "IC 204", minutes: 6 });
feed.handlers.onTrainDelayed({ train: "RE 11", minutes: 14 });
feed.handlers.onTrainCancelled({ train: "S 3", reason: "signal fault" });
feed.handlers.onPlatformChanged({ train: "IC 204", platform: 9 });

console.log("minutes lost:", lostMinutes);
console.log("delays:", feed.count("trainDelayed"), "changes:", feed.count("platformChanged"));
feed.handlers.reset();
console.log("after reset:", feed.count("trainDelayed"));`,
  compilerResult: `No errors.`,
  output: `IC 204 is 6 min late
RE 11 is 14 min late
S 3 does not run: signal fault
minutes lost: 20
delays: 2 changes: 1
after reset: 0`
};
