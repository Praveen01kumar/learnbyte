import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Closing time at the lighthouse museum`,
  description: [
    `A museum runs a list of closing tasks each evening. Some are quick, some are async, and some need to be undone in the morning. The runner has to wait for each task, keep going if one fails, and collect the undo functions.`,
    `Every kind of return type from this lesson has a place here. Tasks may return nothing, a promise, or a cleanup function, and the type says exactly that. Logging functions are plain void. The listener for progress is a void callback, so passing one that returns a number is fine. The runner itself returns a real report, because its caller needs to know what failed.`,
    `For practice, add a task which returns a string and read the error. Then change the type of run so that it would be accepted, and ask yourself whether anybody reads that string.`
  ],
  code: `type Undo = () => void;
type TaskResult = void | Undo;

interface ClosingTask {
  name: string;
  run: () => TaskResult | Promise<TaskResult>;
}

interface Report {
  done: string[];
  failed: string[];
  reopen: Undo;
}

function pause(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(), ms);
  });
}

async function closeMuseum(tasks: ClosingTask[], onProgress: (line: string) => void): Promise<Report> {
  const done: string[] = [];
  const failed: string[] = [];
  const undos: Undo[] = [];

  for (const task of tasks) {
    try {
      const result = await task.run();
      if (typeof result === "function") {
        undos.unshift(result);
      }
      done.push(task.name);
      onProgress(\`done: \${task.name}\`);
    } catch (error) {
      failed.push(task.name);
      onProgress(\`failed: \${task.name} (\${error instanceof Error ? error.message : "unknown"})\`);
    }
  }

  return { done, failed, reopen: () => undos.forEach((undo) => undo()) };
}

const tasks: ClosingTask[] = [
  { name: "count visitors", run: () => console.log("41 visitors today") },
  {
    name: "lock tower",
    run: async () => {
      await pause(5);
      return () => console.log("tower unlocked");
    },
  },
  {
    name: "cover the lens",
    run: () => {
      throw new Error("cover is missing");
    },
  },
  {
    name: "set alarm",
    run: () => () => console.log("alarm off"),
  },
];

const protocol: string[] = [];
const report = await closeMuseum(tasks, (line) => protocol.push(line));

console.log(protocol.join("\\n"));
console.log(\`\${report.done.length} done, \${report.failed.length} failed\`);
console.log("next morning");
report.reopen();`,
  compilerResult: `No errors.`,
  output: `41 visitors today
done: count visitors
done: lock tower
failed: cover the lens (cover is missing)
done: set alarm
3 done, 1 failed
next morning
alarm off
tower unlocked`
};
