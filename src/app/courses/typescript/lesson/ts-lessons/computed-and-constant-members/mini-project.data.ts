import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Telescope exposure planner`,
  description: [
    `An observatory plans a night of exposures. Filters are single bits, so that one plan can name several of them. Exposure lengths are constant expressions, the largest file size follows from the sensor, and the topic names for messages are built from a const prefix.`,
    `Read the emitted values in your head before you run it. Every member in this project is constant except one, and that one stands at the end of its enum for a reason. Then try to add a member below it and see which error you get.`
  ],
  code: `const site = "ridge";

enum Filter {
  None = 0,
  Red = 1 << 0,
  Green = 1 << 1,
  Blue = 1 << 2,
  Colour = Red | Green | Blue,
}

enum ExposureSeconds {
  Focus = 5,
  Short = Focus * 6,
  Long = Short * 10,
}

enum Sensor {
  Width = 4096,
  Height = Width / 2,
  Pixels = Width * Height,
  Megabytes = Math.ceil((Pixels * 2) / 1e6),
}

enum Message {
  Started = \`\${site}/started\`,
  Finished = \`\${site}/finished\`,
}

interface Plan {
  target: string;
  filters: Filter;
  seconds: ExposureSeconds;
}

const singleFilters = [Filter.Red, Filter.Green, Filter.Blue];

function framesFor(plan: Plan): number {
  return singleFilters.filter((filter) => (plan.filters & filter) !== 0).length;
}

function summarise(plan: Plan): string {
  const frames = framesFor(plan);
  const minutes = (frames * plan.seconds) / 60;
  return \`\${plan.target}: \${frames} frames, \${minutes} min, \${frames * Sensor.Megabytes} MB\`;
}

const night: Plan[] = [
  { target: "Ring Nebula", filters: Filter.Colour, seconds: ExposureSeconds.Long },
  { target: "Double star", filters: Filter.Red | Filter.Blue, seconds: ExposureSeconds.Short },
];

console.log(Message.Started);
for (const plan of night) {
  console.log(summarise(plan));
}
console.log(Message.Finished);`,
  compilerResult: `No errors.`,
  output: `ridge/started
Ring Nebula: 3 frames, 15 min, 51 MB
Double star: 2 frames, 1 min, 34 MB
ridge/finished`
};
