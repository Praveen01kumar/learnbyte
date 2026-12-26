import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Weather-log CLI module with a typed alert threshold`,
  description: [
    `You will build the small program you have seen running in the shell sessions of this lesson: a weather-log module that reads station lines such as HP-01,12:00,31.2,48, turns them into typed readings, skips lines that are broken, prints a summary and raises an alert for every reading above a threshold. The code is one file so you can paste it straight into src/index.ts, and the setup block shows everything around it.`,
    `The point of the exercise is the project, not the algorithm. Create the folder, install the pinned compiler, copy the tsconfig.json with strict plus four extra flags, run npm run typecheck, then npm start. Afterwards, break it on purpose: change the threshold to a string, index into the array without checking and watch each flag complain with the error codes you met above. Try the same program with --watch open in a second terminal. A command-line version would read its lines from the file system or from process.argv, which needs @types/node; here the data is a fixed array so the code runs without any extra package.`
  ],
  setup: `weather-log/
  package.json
  package-lock.json
  tsconfig.json
  .gitignore            (node_modules, dist, tsconfig.tsbuildinfo)
  src/
    index.ts

package.json
{
  "name": "weather-log",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "typecheck": "tsc -p tsconfig.json --noEmit",
    "start": "node dist/index.js",
    "prestart": "npm run build"
  },
  "devDependencies": {
    "typescript": "5.0.4"
  }
}

tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "rootDir": "src",
    "outDir": "dist",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "noUnusedLocals": true,
    "sourceMap": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src"]
}

Commands
npm init -y
npm install --save-dev --save-exact typescript@5.0.4
npm run typecheck
npm start`,
  code: `interface Reading {
  stationId: string;
  takenAt: string;
  celsius: number;
  humidity: number;
}

interface Summary {
  count: number;
  minCelsius: number;
  maxCelsius: number;
  averageCelsius: number;
  alerts: Reading[];
}

const ALERT_ABOVE_CELSIUS = 30;

function parseReading(line: string): Reading | undefined {
  const [stationId, takenAt, celsiusText, humidityText] = line.split(",");
  if (!stationId || !takenAt || celsiusText === undefined || humidityText === undefined) {
    return undefined;
  }
  const celsius = Number(celsiusText);
  const humidity = Number(humidityText);
  if (Number.isNaN(celsius) || Number.isNaN(humidity)) {
    return undefined;
  }
  return { stationId, takenAt, celsius, humidity };
}

function summarize(readings: Reading[], limit: number): Summary | undefined {
  if (readings.length === 0) {
    return undefined;
  }
  const temperatures = readings.map((reading) => reading.celsius);
  const sum = temperatures.reduce((running, value) => running + value, 0);
  return {
    count: readings.length,
    minCelsius: Math.min(...temperatures),
    maxCelsius: Math.max(...temperatures),
    averageCelsius: Math.round((sum / readings.length) * 10) / 10,
    alerts: readings.filter((reading) => reading.celsius > limit),
  };
}

function run(lines: string[]): void {
  const readings: Reading[] = [];
  for (const line of lines) {
    const reading = parseReading(line);
    if (reading) {
      readings.push(reading);
    } else {
      console.log(\`skipped bad line: "\${line}"\`);
    }
  }
  const summary = summarize(readings, ALERT_ABOVE_CELSIUS);
  if (!summary) {
    console.log("no usable readings");
    return;
  }
  console.log(\`\${summary.count} readings, min \${summary.minCelsius}, max \${summary.maxCelsius}, avg \${summary.averageCelsius}\`);
  for (const alert of summary.alerts) {
    console.log(\`ALERT \${alert.stationId} at \${alert.takenAt}: \${alert.celsius} C\`);
  }
}

run([
  "HP-01,09:00,21.5,64",
  "HP-01,12:00,31.2,48",
  "HP-01,15:00,29.8,51",
  "HP-01,broken",
  "HP-02,12:00,33.0,40",
]);`,
  compilerResult: `No errors. The same file also compiles under noUncheckedIndexedAccess, noImplicitReturns and noUnusedLocals, as set in the tsconfig.json above.`,
  output: `skipped bad line: "HP-01,broken"
4 readings, min 21.5, max 33, avg 28.9
ALERT HP-01 at 12:00: 31.2 C
ALERT HP-02 at 12:00: 33 C`
};
