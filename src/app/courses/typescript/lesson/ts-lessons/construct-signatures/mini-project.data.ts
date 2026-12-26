import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A level loader for a small puzzle game`,
  description: [
    `Levels of a puzzle game are stored as text lines such as "door 3 red" or "coin 7". Every kind of tile is a class. The loader does not know the classes beforehand: they register themselves, and each has to bring a static keyword, a static description and a constructor that takes a position and the remaining words.`,
    `TileConstructor bundles these demands into one interface. The registry takes only classes that satisfy it, so a class without a keyword is refused when it is registered and not when a player opens the level. find accepts an abstract construct signature, which means that you can also search for the base class.`,
    `After running it, delete the static keyword of Coin, or make its constructor require a third argument. Both errors appear at the register call.`
  ],
  code: `abstract class Tile {
  constructor(readonly position: number) {}
  abstract touch(): string;
}

interface TileConstructor {
  new (position: number, words: string[]): Tile;
  readonly keyword: string;
  readonly help: string;
}

class Door extends Tile {
  static readonly keyword = "door";
  static readonly help = "door <position> <colour>";
  readonly colour: string;

  constructor(position: number, words: string[]) {
    super(position);
    this.colour = words[0] ?? "grey";
  }

  touch(): string {
    return \`the \${this.colour} door is locked\`;
  }
}

class Coin extends Tile {
  static readonly keyword = "coin";
  static readonly help = "coin <position>";
  private taken = false;

  touch(): string {
    if (this.taken) return "nothing here";
    this.taken = true;
    return "one coin richer";
  }
}

class Level {
  constructor(private readonly tiles: Tile[]) {}

  find<T>(Kind: abstract new (...args: never[]) => T): T[] {
    return this.tiles.filter((tile): tile is Tile & T => tile instanceof Kind);
  }

  step(position: number): string {
    const tile = this.tiles.find((candidate) => candidate.position === position);
    return tile?.touch() ?? "empty floor";
  }
}

class LevelLoader {
  private readonly kinds = new Map<string, TileConstructor>();

  register(Kind: TileConstructor): this {
    this.kinds.set(Kind.keyword, Kind);
    return this;
  }

  load(source: string): Level {
    const tiles = source.trim().split("\\n").map((line) => {
      const [keyword = "", position = "", ...words] = line.trim().split(" ");
      const Kind = this.kinds.get(keyword);
      if (Kind === undefined) {
        const known = [...this.kinds.values()].map((kind) => kind.help).join("; ");
        throw new Error(\`unknown tile "\${keyword}", try: \${known}\`);
      }
      return new Kind(Number(position), words);
    });
    return new Level(tiles);
  }
}

const loader = new LevelLoader().register(Door).register(Coin);
const level = loader.load(\`
  door 3 red
  coin 7
  coin 9
\`);

console.log([3, 7, 7, 8].map((position) => level.step(position)).join("\\n"));
console.log("doors:", level.find(Door).map((door) => door.colour));
console.log("tiles:", level.find(Tile).length);

try {
  loader.load("lava 2");
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
  compilerResult: `No errors.`,
  output: `the red door is locked
one coin richer
nothing here
empty floor
doors: [ 'red' ]
tiles: 3
unknown tile "lava", try: door <position> <colour>; coin <position>`
};
