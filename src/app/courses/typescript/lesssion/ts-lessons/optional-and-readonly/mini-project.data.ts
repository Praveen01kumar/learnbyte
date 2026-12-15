import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `App settings manager with typed defaults, safe updates and frozen snapshots`,
  description: [
    `You are building the settings layer of a small editor. There is a full set of defaults, and users can override any subset of them, including a few nested editor options. Every snapshot of the settings is readonly and frozen, so nothing in the application can change it by accident. The only way to get different settings is to ask for a new snapshot.`,
    `The code ties the lesson together. SettingsPatch uses optional properties and Partial for the nested editor options, withoutUndefined avoids the spread trap from topic 2, readonly arrays and readonly properties describe the snapshot, Object.freeze enforces it at runtime, and updateSettings returns a new object while sharing what did not change. The output shows the before and after snapshots, then what happens when code tries to write to a frozen snapshot. To see the compile-time version of that failure, uncomment the line near the end of the file and read the TS2540 error.`
  ],
  setup: `settings-manager/
  tsconfig.json   (strict, target ES2022, module commonjs)
  src/
    settings.ts

tsc
node dist/settings.js`,
  code: `interface EditorSettings {
  readonly fontSize: number;
  readonly wordWrap: boolean;
}

interface AppSettings {
  readonly theme: "light" | "dark";
  readonly language: string;
  readonly autosaveMinutes: number;
  readonly editor: EditorSettings;
  readonly recentFiles: readonly string[];
}

interface SettingsPatch {
  theme?: AppSettings["theme"];
  language?: string;
  autosaveMinutes?: number;
  editor?: Partial<EditorSettings>;
  recentFiles?: readonly string[];
}

function withoutUndefined<T extends object>(source: T): Partial<T> {
  const entries = Object.entries(source).filter(([, value]) => value !== undefined);
  return Object.fromEntries(entries) as Partial<T>;
}

function freezeSettings(settings: AppSettings): AppSettings {
  Object.freeze(settings.editor);
  Object.freeze(settings.recentFiles);
  return Object.freeze(settings);
}

const DEFAULTS: AppSettings = freezeSettings({
  theme: "light",
  language: "en",
  autosaveMinutes: 5,
  editor: { fontSize: 14, wordWrap: false },
  recentFiles: []
});

function updateSettings(current: AppSettings, patch: SettingsPatch): AppSettings {
  const { editor, recentFiles, ...flat } = patch;
  return freezeSettings({
    ...current,
    ...withoutUndefined(flat),
    editor: { ...current.editor, ...withoutUndefined(editor ?? {}) },
    recentFiles: recentFiles ? [...recentFiles] : current.recentFiles
  });
}

const initial = updateSettings(DEFAULTS, { language: "fr", editor: { fontSize: undefined, wordWrap: true } });
const updated = updateSettings(initial, { theme: "dark", editor: { fontSize: 16 }, recentFiles: ["notes.md"] });

console.log("before:", JSON.stringify(initial));
console.log("after: ", JSON.stringify(updated));
console.log("defaults untouched:", DEFAULTS.language, DEFAULTS.editor.wordWrap);
console.log("same snapshot:", initial === updated, "same editor:", initial.editor === updated.editor);

// updated.theme = "light"; // TS2540: Cannot assign to 'theme' because it is a read-only property.
try {
  (updated as { theme: string }).theme = "light";
} catch (error) {
  console.log((error as Error).message);
}`,
  compilerResult: `No errors.`,
  output: `before: {"theme":"light","language":"fr","autosaveMinutes":5,"editor":{"fontSize":14,"wordWrap":true},"recentFiles":[]}
after:  {"theme":"dark","language":"fr","autosaveMinutes":5,"editor":{"fontSize":16,"wordWrap":true},"recentFiles":["notes.md"]}
defaults untouched: en false
same snapshot: false same editor: false
Cannot assign to read only property 'theme' of object '#<Object>'`
};
