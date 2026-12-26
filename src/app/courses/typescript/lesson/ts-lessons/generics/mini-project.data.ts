import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Lost property office`,
  description: [
    `A train station keeps found items for a while and hands them back to whoever can describe them. Umbrellas, phones and bags have different fields, but storing, searching and releasing works the same for all of them. The project uses a generic class for the storage, a generic alias for the outcome of a claim, and a condition for what every item must have.`,
    `Read the code once and mark every place where a type argument is written by hand. There are only a few, and most sit where a container starts empty. The rest is inferred from the values.`,
    `After running it, add a third kind of item with its own interface. If you had to touch the class for that, something went wrong.`
  ],
  code: `interface FoundItem {
  tag: string;
  foundOn: string;
}

interface Umbrella extends FoundItem {
  colour: string;
  folding: boolean;
}

interface Phone extends FoundItem {
  brand: string;
  locked: boolean;
}

type Claim<Item> = { ok: true; item: Item } | { ok: false; reason: string };

class LostProperty<Item extends FoundItem> {
  private readonly items = new Map<string, Item>();

  register(item: Item): this {
    this.items.set(item.tag, item);
    return this;
  }

  search(matches: (item: Item) => boolean): Item[] {
    return [...this.items.values()].filter(matches);
  }

  claim(tag: string, proof: (item: Item) => boolean): Claim<Item> {
    const item = this.items.get(tag);
    if (item === undefined) return { ok: false, reason: \`\${tag} is not here\` };
    if (!proof(item)) return { ok: false, reason: \`description of \${tag} does not match\` };
    this.items.delete(tag);
    return { ok: true, item };
  }
}

function report<Item>(claim: Claim<Item>, describe: (item: Item) => string): void {
  console.log(claim.ok ? \`returned: \${describe(claim.item)}\` : \`refused: \${claim.reason}\`);
}

const umbrellas = new LostProperty<Umbrella>()
  .register({ tag: "U-1", foundOn: "2026-03-02", colour: "green", folding: true })
  .register({ tag: "U-2", foundOn: "2026-03-05", colour: "black", folding: false })
  .register({ tag: "U-3", foundOn: "2026-03-05", colour: "black", folding: true });

const phones = new LostProperty<Phone>()
  .register({ tag: "P-1", foundOn: "2026-03-04", brand: "Fairphone", locked: true });

const blackOnes = umbrellas.search((item) => item.colour === "black");
console.log(blackOnes.map((item) => item.tag).join(", "));
console.log(phones.search((item) => !item.locked).length);

report(umbrellas.claim("U-3", (item) => item.folding), (item) => \`\${item.colour} umbrella\`);
report(umbrellas.claim("U-3", () => true), (item) => item.colour);
report(phones.claim("P-1", (item) => item.brand === "Nokia"), (item) => item.brand);`,
  compilerResult: `No errors.`,
  output: `U-2, U-3
0
returned: black umbrella
refused: U-3 is not here
refused: description of P-1 does not match`
};
