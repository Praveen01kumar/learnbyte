import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A tool library that lends drills and ladders`,
  description: [
    `Neighbours share a shed of tools. The whole project hangs on two source types, Tool and ToolEvent, and every other type is derived from them. NewTool drops the generated fields, ToolPatch loosens the rest, ShelfCard picks what visitors see, and the labels table is a Record over the status union.`,
    `Look for one utility from each family while you read. Then add a status called lost to the union and let the compiler walk you through the places that have to know about it.`
  ],
  code: `type ToolStatus = "in" | "out" | "broken";

interface Tool {
  readonly id: number;
  name: string;
  status: ToolStatus;
  borrower?: string;
}

type ToolEvent =
  | { type: "lent"; id: number; to: string }
  | { type: "returned"; id: number; damaged: boolean };

type NewTool = Omit<Tool, "id" | "status" | "borrower">;
type ToolPatch = Partial<Omit<Tool, "id">>;
type ShelfCard = Readonly<Pick<Tool, "name" | "status">>;
type Lent = Extract<ToolEvent, { type: "lent" }>;
type Lendable = Exclude<ToolStatus, "broken">;

const labels: Record<ToolStatus, string> = {
  in: "ready to borrow",
  out: "on loan",
  broken: "in repair",
};

function createShed() {
  const tools = new Map<number, Tool>();

  const add = (input: NewTool): Tool => {
    const tool: Tool = { id: tools.size + 1, status: "in", ...input };
    tools.set(tool.id, tool);
    return tool;
  };

  const patch = (id: number, changes: ToolPatch): boolean => {
    const tool = tools.get(id);
    if (tool === undefined) return false;
    tools.set(id, { ...tool, ...changes });
    return true;
  };

  const lend = (event: Lent): boolean =>
    tools.get(event.id)?.status === "in" && patch(event.id, { status: "out", borrower: event.to });

  const apply = (event: ToolEvent): boolean => {
    if (event.type === "lent") return lend(event);
    const status: ToolStatus = event.damaged ? "broken" : "in";
    return patch(event.id, { status, borrower: undefined });
  };

  const cards = (): ShelfCard[] => [...tools.values()].map(({ name, status }) => ({ name, status }));
  const count = (status: Lendable): number => cards().filter((card) => card.status === status).length;

  return { add, apply, cards, count };
}

type Shed = ReturnType<typeof createShed>;

function report(shed: Shed): void {
  for (const card of shed.cards()) console.log(\`\${card.name}: \${labels[card.status]}\`);
  console.log(\`available: \${shed.count("in")}\`);
}

const shed = createShed();
shed.add({ name: "Hammer drill" });
shed.add({ name: "Ladder" });
console.log(shed.apply({ type: "lent", id: 1, to: "Yusuf" }));
console.log(shed.apply({ type: "lent", id: 1, to: "Greta" }));
shed.apply({ type: "returned", id: 1, damaged: true });
report(shed);`,
  compilerResult: `No errors.`,
  output: `true
false
Hammer drill: in repair
Ladder: ready to borrow
available: 1`
};
