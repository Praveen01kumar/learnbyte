import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A plugin pipeline for a podcast editor`,
  description: [
    `An editor processes audio clips with plugins. Most plugins take a clip and return a clip, need no settings and fail with a plain Error. A few are different. The types in this project have defaults for all the common cases, so that a simple plugin is a one-line annotation.`,
    `Follow the four defaults through the code: Output follows Input, Settings is void, Failure is Error, and the internal name type of the registry starts as never and grows with every plugin added. Each belongs to a different group you met above.`,
    `To check your understanding, turn Failure = Error into Failure = string for a moment. Predict which plugins stop compiling before you run the compiler.`
  ],
  code: `interface Clip {
  title: string;
  seconds: number;
  gain: number;
}

type Result<Value, Failure = Error> = { ok: true; value: Value } | { ok: false; failure: Failure };

interface Plugin<Input, Output = Input, Settings = void, Failure = Error> {
  name: string;
  run: (input: Input, settings: Settings) => Result<Output, Failure>;
}

const louder: Plugin<Clip> = {
  name: "louder",
  run: (clip) => ({ ok: true, value: { ...clip, gain: clip.gain + 3 } }),
};

const cut: Plugin<Clip, Clip, { from: number; to: number }, "empty selection" | "outside clip"> = {
  name: "cut",
  run: (clip, { from, to }) => {
    if (from >= to) return { ok: false, failure: "empty selection" };
    if (to > clip.seconds) return { ok: false, failure: "outside clip" };
    return { ok: true, value: { ...clip, seconds: to - from } };
  },
};

const summary: Plugin<Clip, string> = {
  name: "summary",
  run: (clip) =>
    clip.seconds > 0
      ? { ok: true, value: \`\${clip.title}, \${clip.seconds}s at \${clip.gain} dB\` }
      : { ok: false, failure: new Error(\`\${clip.title} is silent\`) },
};

class Registry<Names extends string = never> {
  private constructor(private readonly plugins: ReadonlyMap<string, Plugin<Clip>>) {}

  static empty(): Registry {
    return new Registry(new Map());
  }

  add<Name extends string>(name: Name, plugin: Plugin<Clip>): Registry<Names | Name> {
    return new Registry<Names | Name>(new Map([...this.plugins, [name, plugin]]));
  }

  apply(name: Names, clip: Clip): Clip {
    const result = this.plugins.get(name)?.run(clip);
    return result?.ok ? result.value : clip;
  }
}

const interview: Clip = { title: "Interview", seconds: 300, gain: -6 };

for (const settings of [{ from: 10, to: 250 }, { from: 50, to: 20 }, { from: 0, to: 900 }]) {
  const result = cut.run(interview, settings);
  console.log(cut.name, result.ok ? \`\${result.value.seconds}s\` : result.failure.toUpperCase());
}

const registry = Registry.empty()
  .add("louder", louder)
  .add("mute", { name: "mute", run: (clip) => ({ ok: true, value: { ...clip, gain: -60 } }) });

for (const clip of [registry.apply("louder", interview), registry.apply("mute", { ...interview, seconds: 0 })]) {
  const text = summary.run(clip);
  console.log(text.ok ? text.value : text.failure.message);
}`,
  compilerResult: `No errors.`,
  output: `cut 240s
cut EMPTY SELECTION
cut OUTSIDE CLIP
Interview, 300s at -3 dB
Interview is silent`
};
