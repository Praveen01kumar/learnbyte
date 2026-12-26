import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Occupancy board for a campsite`,
  description: [
    `The reception wants a board showing areas of the site as a tree, with the pitches of each area and the state of each data source. The project does not contain a single class. It consists of generic object types and the functions belonging to them.`,
    `Four frames work together: a tree for the areas, a page for the table, a loading state for data that is not there yet, and a version with id and timestamp for stored records. Notice how the combination at the end is given a name, OccupancyBoard, and that all functions above it know nothing about campsites.`,
    `Try to add a filter for free pitches. It should become a function on Tree<Node> that works for any content, with a callback that decides what stays.`
  ],
  code: `type Remote<Data> = { state: "loading" } | { state: "loaded"; data: Data } | { state: "error"; message: string };

interface Tree<Node> {
  node: Node;
  children: readonly Tree<Node>[];
}

interface Slice<Row> {
  rows: readonly Row[];
  hidden: number;
}

type Recorded<Fields extends object> = Fields & { id: string; recordedOn: string };

function mapRemote<Before, After>(remote: Remote<Before>, change: (data: Before) => After): Remote<After> {
  return remote.state === "loaded" ? { state: "loaded", data: change(remote.data) } : remote;
}

function flatten<Node>(tree: Tree<Node>, depth = 0): { node: Node; depth: number }[] {
  return [{ node: tree.node, depth }, ...tree.children.flatMap((child) => flatten(child, depth + 1))];
}

function sliceOf<Row>(rows: readonly Row[], size: number): Slice<Row> {
  return { rows: rows.slice(0, size), hidden: Math.max(rows.length - size, 0) };
}

function print<Data>(title: string, remote: Remote<Data>, lines: (data: Data) => string[]): void {
  const body = remote.state === "loaded" ? lines(remote.data) : [remote.state === "error" ? remote.message : "loading"];
  console.log(\`== \${title}\`);
  for (const line of body) console.log(line);
}

interface Area {
  name: string;
  pitches: number;
  taken: number;
}

type OccupancyBoard = {
  areas: Remote<Tree<Area>>;
  arrivals: Remote<Slice<Recorded<{ guest: string; pitch: string }>>>;
  weather: Remote<{ celsius: number }>;
};

const arrivals: Recorded<{ guest: string; pitch: string }>[] = [
  { id: "r1", recordedOn: "2026-07-03", guest: "Haddad", pitch: "L2" },
  { id: "r2", recordedOn: "2026-07-03", guest: "Aalto", pitch: "F9" },
  { id: "r3", recordedOn: "2026-07-04", guest: "Osei", pitch: "F1" },
];

const board: OccupancyBoard = {
  areas: {
    state: "loaded",
    data: {
      node: { name: "Whole site", pitches: 60, taken: 41 },
      children: [
        { node: { name: "Lakeside", pitches: 20, taken: 20 }, children: [] },
        { node: { name: "Forest", pitches: 40, taken: 21 }, children: [] },
      ],
    },
  },
  arrivals: { state: "loaded", data: sliceOf(arrivals, 2) },
  weather: { state: "error", message: "station does not answer" },
};

const areaLines = mapRemote(board.areas, (tree) =>
  flatten(tree).map(({ node, depth }) => \`\${"  ".repeat(depth)}\${node.name} \${node.taken}/\${node.pitches}\`));

print("Areas", areaLines, (lines) => lines);
print("Arrivals", board.arrivals, ({ rows, hidden }) => [
  ...rows.map((row) => \`\${row.recordedOn} \${row.guest} (\${row.pitch})\`),
  \`and \${hidden} more\`,
]);
print("Weather", board.weather, ({ celsius }) => [\`\${celsius} degrees\`]);`,
  compilerResult: `No errors.`,
  output: `== Areas
Whole site 41/60
  Lakeside 20/20
  Forest 21/40
== Arrivals
2026-07-03 Haddad (L2)
2026-07-03 Aalto (F9)
and 1 more
== Weather
station does not answer`
};
