import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Morning briefing from several services`,
  description: [
    `A small command line tool collects a briefing: weather, calendar and an exchange rate. One service is down. You want whatever is available, properly typed, and a note about what is missing. The loaders are ordinary async functions, and their result types are never written by hand.`,
    `The interesting piece is collect. It takes an object of loader functions and returns an object with the same keys, where each entry is either the awaited result or a problem. Follow the type Outcome from the loader to the print functions, and then add a fourth loader to see how little has to change.`
  ],
  code: `async function loadWeather() {
  return { celsius: 8, sky: "fog" };
}

async function loadCalendar() {
  return [
    { at: "09:00", what: "stand-up" },
    { at: "14:30", what: "dentist" },
  ];
}

async function loadRate(): Promise<{ eurUsd: number }> {
  throw new Error("rate service timed out");
}

type Loader = () => Promise<unknown>;
type Outcome<T> = { ok: true; value: T } | { ok: false; problem: string };
type Collected<T extends Record<string, Loader>> = {
  [K in keyof T]: Outcome<Awaited<ReturnType<T[K]>>>;
};

async function attempt(load: Loader): Promise<Outcome<unknown>> {
  try {
    return { ok: true, value: await load() };
  } catch (error) {
    return { ok: false, problem: error instanceof Error ? error.message : "unknown problem" };
  }
}

async function collect<T extends Record<string, Loader>>(loaders: T): Promise<Collected<T>> {
  const entries = await Promise.all(
    Object.entries(loaders).map(async ([key, load]) => [key, await attempt(load)] as const),
  );
  return Object.fromEntries(entries) as Collected<T>;
}

type Weather = Awaited<ReturnType<typeof loadWeather>>;
type Appointment = Awaited<ReturnType<typeof loadCalendar>>[number];

const weatherLine = ({ celsius, sky }: Weather): string => \`\${celsius} degrees, \${sky}\`;
const appointmentLine = ({ at, what }: Appointment): string => \`\${at} \${what}\`;

function show<T>(title: string, outcome: Outcome<T>, print: (value: T) => string): void {
  console.log(\`\${title}: \${outcome.ok ? print(outcome.value) : \`unavailable (\${outcome.problem})\`}\`);
}

const briefing = await collect({
  weather: loadWeather,
  calendar: loadCalendar,
  rate: loadRate,
});

show("Weather", briefing.weather, weatherLine);
show("Today", briefing.calendar, (items) => items.map(appointmentLine).join(", "));
show("EUR/USD", briefing.rate, (rate) => rate.eurUsd.toFixed(2));`,
  compilerResult: `No errors.`,
  output: `Weather: 8 degrees, fog
Today: 09:00 stand-up, 14:30 dentist
EUR/USD: unavailable (rate service timed out)`
};
