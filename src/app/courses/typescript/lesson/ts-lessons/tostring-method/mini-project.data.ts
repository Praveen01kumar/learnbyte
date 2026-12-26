import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Chess move list exporter`,
  description: [
    `The exporter turns a recorded game into three texts: a readable move list, a compact line that can be read back, and a debug preview. Each has its own function, and none relies on the default toString of an array. The Move class defines toString, since a move does have one natural notation.`,
    `For the round trip the format matters. Fields within a move are separated with a colon, moves with a semicolon, and the parser rejects everything else. The comment of a move may contain commas. A plain toString of the whole list would have mixed those up with the separators.`
  ],
  code: `type Piece = "K" | "Q" | "R" | "B" | "N" | "P";
type SquareName = \`\${"a" | "b" | "c" | "d" | "e" | "f" | "g" | "h"}\${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8}\`;

const pieces: readonly string[] = ["K", "Q", "R", "B", "N", "P"];

function isPiece(text: string): text is Piece {
  return pieces.includes(text);
}

function isSquare(text: string): text is SquareName {
  return /^[a-h][1-8]$/.test(text);
}

class Move {
  constructor(
    readonly piece: Piece,
    readonly target: SquareName,
    readonly comment: string = "",
  ) {}

  toString(): string {
    const letter = this.piece === "P" ? "" : this.piece;
    return this.comment === "" ? \`\${letter}\${this.target}\` : \`\${letter}\${this.target} {\${this.comment}}\`;
  }
}

function toMoveList(moves: readonly Move[]): string {
  const lines: string[] = [];
  for (let index = 0; index < moves.length; index += 2) {
    const pair = moves.slice(index, index + 2);
    lines.push(\`\${index / 2 + 1}. \${pair.join(" ")}\`);
  }
  return lines.join("\\n");
}

function serialize(moves: readonly Move[]): string {
  return moves
    .map((move) => [move.piece, move.target, encodeURIComponent(move.comment)].join(":"))
    .join(";");
}

function deserialize(text: string): Move[] {
  if (text === "") {
    return [];
  }
  return text.split(";").map((part) => {
    const [piece = "", target = "", comment = ""] = part.split(":");
    if (!isPiece(piece) || !isSquare(target)) {
      throw new Error(\`Unreadable move "\${part}"\`);
    }
    return new Move(piece, target, decodeURIComponent(comment));
  });
}

const game = [
  new Move("P", "e4"),
  new Move("P", "e5"),
  new Move("N", "f3", "natural, and strong"),
  new Move("N", "c6"),
  new Move("B", "b5"),
];

console.log(toMoveList(game));
const stored = serialize(game);
console.log(stored);
console.log(toMoveList(deserialize(stored)) === toMoveList(game));
console.log("default text:", game.toString());
try {
  deserialize("P:e4;X:z9");
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
  compilerResult: `No errors.`,
  output: `1. e4 e5
2. Nf3 {natural, and strong} Nc6
3. Bb5
P:e4:;P:e5:;N:f3:natural%2C%20and%20strong;N:c6:;B:b5:
true
default text: e4,e5,Nf3 {natural, and strong},Nc6,Bb5
Unreadable move "X:z9"`
};
