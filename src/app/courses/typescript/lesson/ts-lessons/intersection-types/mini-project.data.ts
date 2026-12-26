import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A stage plan assembled from departments`,
  description: [
    `Every department of a theatre adds its share to a scene: the script, the light, the sound. The code describes each share once, combines them in a chain of generic functions, uses a brand for the cue numbers, and has a callable report with a counter on it.`,
    `Watch how the type of draft grows from line to line. Remove the call to addSound and look at the error at the call to report: it names exactly the property that is missing.`
  ],
  code: `type CueNumber = number & { readonly kind: "cue" };

interface Scene {
  title: string;
  minutes: number;
  mood?: string;
}
interface Lit {
  light: { colour: string; cue: CueNumber };
}
interface Audible {
  sound: { file: string; volume: number; cue: CueNumber };
}
type Ready = Scene & Lit & Audible & Required<Pick<Scene, "mood">>;

function cue(value: number): CueNumber {
  if (!Number.isInteger(value) || value < 1) {
    throw new Error(\`cue \${value} is not a positive whole number\`);
  }
  return value as CueNumber;
}

const addMood = <T extends Scene>(scene: T, mood: string): T & { mood: string } => ({ ...scene, mood });
const addLight = <T extends Scene>(scene: T, colour: string, at: number): T & Lit => ({
  ...scene,
  light: { colour, cue: cue(at) },
});
const addSound = <T extends Scene>(scene: T, file: string, volume: number, at: number): T & Audible => ({
  ...scene,
  sound: { file, volume: Math.min(volume, 10), cue: cue(at) },
});

type Report = ((scene: Ready) => string) & { lines: string[] };

const report: Report = Object.assign(
  (scene: Ready): string => {
    const order =
      scene.light.cue <= scene.sound.cue
        ? \`\${scene.light.colour} light, then \${scene.sound.file}\`
        : \`\${scene.sound.file}, then \${scene.light.colour} light\`;
    const line = \`\${scene.title} (\${scene.minutes} min, \${scene.mood}): \${order}\`;
    report.lines.push(line);
    return line;
  },
  { lines: [] as string[] }
);

const harbour = addSound(addLight(addMood({ title: "Harbour", minutes: 12 }, "calm"), "amber", 3), "gulls.wav", 4, 5);
const draft = addMood({ title: "Storm", minutes: 7, stuntDouble: true }, "wild");
const storm = addLight(addSound(draft, "thunder.wav", 14, 1), "blue", 2);

console.log(report(harbour));
console.log(report(storm));
console.log("volume", storm.sound.volume, "stunt double", storm.stuntDouble);
console.log("lines", report.lines.length);

try {
  addLight(draft, "red", 0);
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}`,
  compilerResult: `No errors.`,
  output: `Harbour (12 min, calm): amber light, then gulls.wav
Storm (7 min, wild): thunder.wav, then blue light
volume 10 stunt double true
lines 2
cue 0 is not a positive whole number`
};
