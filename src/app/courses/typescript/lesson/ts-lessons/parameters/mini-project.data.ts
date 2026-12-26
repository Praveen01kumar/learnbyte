import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Trail report formatter`,
  description: [
    `A hiking club publishes trail conditions. The formatter has one required argument, an options object with nested defaults, an optional callback for warnings, and a small class whose constructor has defaults. The calls at the end go from "nothing given" to "everything given".`,
    `Try to add an option for the language. If you do it right, no existing call has to change. Then make one of the options required, and let the compiler show you the calls that need attention.`
  ],
  code: `interface Trail {
  name: string;
  km: number;
  climbM?: number;
  closed?: boolean;
}

interface ReportOptions {
  unit?: "km" | "mi";
  decimals?: number;
  show?: { climb?: boolean; time?: boolean };
  onWarning?: (message: string) => void;
}

const kmPerMile = 1.609344;

function walkingHours(km: number, climbM = 0, kmPerHour = 4): number {
  return km / kmPerHour + climbM / 400;
}

function trailReport(
  trail: Trail,
  {
    unit = "km",
    decimals = 1,
    show: { climb = true, time = false } = {},
    onWarning,
  }: ReportOptions = {},
): string {
  const { name, km, climbM, closed = false } = trail;
  if (closed) {
    onWarning?.(\`\${name} is closed\`);
  }
  const distance = unit === "mi" ? km / kmPerMile : km;
  const parts = [\`\${name}: \${distance.toFixed(decimals)} \${unit}\`];
  if (climb && climbM !== undefined) parts.push(\`\${climbM} m up\`);
  if (time) parts.push(\`about \${walkingHours(km, climbM).toFixed(1)} h\`);
  return parts.join(", ");
}

class Bulletin {
  private readonly lines: string[] = [];

  constructor(
    private readonly title = "Trail bulletin",
    private readonly defaults: ReportOptions = {},
  ) {}

  add(trail: Trail, options: ReportOptions = this.defaults): this {
    this.lines.push(trailReport(trail, options));
    return this;
  }

  print(bullet = "-"): void {
    console.log(this.title);
    this.lines.forEach((line) => console.log(\`\${bullet} \${line}\`));
  }
}

const gorge: Trail = { name: "Gorge path", km: 8.4, climbM: 320 };
const lake: Trail = { name: "Lake round", km: 12, closed: true };

console.log(trailReport(gorge));
console.log(trailReport(gorge, { unit: "mi", decimals: 2, show: { climb: false } }));

const warnings: string[] = [];
new Bulletin(undefined, {
  show: { time: true },
  onWarning: (message) => warnings.push(message),
})
  .add(gorge)
  .add(lake)
  .add(lake, { decimals: 0 })
  .print("*");
console.log("warnings:", warnings);`,
  compilerResult: `No errors.`,
  output: `Gorge path: 8.4 km, 320 m up
Gorge path: 5.22 mi
Trail bulletin
* Gorge path: 8.4 km, 320 m up, about 2.9 h
* Lake round: 12.0 km, about 3.0 h
* Lake round: 12 km
warnings: [ 'Lake round is closed' ]`
};
