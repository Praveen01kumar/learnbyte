import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A pantry that cannot go wrong`,
  description: [
    `A pantry stores groceries with an amount and a unit. Three rules must always hold: no negative amounts, one unit per item, and no change to the internal list from outside. The class enforces them alone, and the calling code contains no checks at all.`,
    `The base class Store gives its subclasses a protected hook that decides whether something fits. The storage itself uses a # field, so subclasses cannot get past the hook either. Try pushing something into the result of list, setting an amount directly, and calling accepts from outside.`
  ],
  code: `interface Portion {
  readonly item: string;
  readonly amount: number;
  readonly unit: "g" | "ml" | "pcs";
}

type Result = { ok: true } | { ok: false; reason: string };

class Store {
  #portions = new Map<string, Portion>();

  protected accepts(_portion: Portion, _itemCount: number): string | undefined {
    return undefined;
  }

  add(portion: Portion): Result {
    if (!(portion.amount > 0)) {
      return this.#refuse(\`\${portion.item}: amount must be positive\`);
    }
    const present = this.#portions.get(portion.item);
    if (present !== undefined && present.unit !== portion.unit) {
      return this.#refuse(\`\${portion.item} is counted in \${present.unit}\`);
    }
    const objection = present === undefined ? this.accepts(portion, this.#portions.size) : undefined;
    if (objection !== undefined) {
      return this.#refuse(objection);
    }
    const amount = (present?.amount ?? 0) + portion.amount;
    this.#portions.set(portion.item, { ...portion, amount });
    return { ok: true };
  }

  take(item: string, amount: number): Result {
    const present = this.#portions.get(item);
    if (present === undefined || present.amount < amount) {
      return this.#refuse(\`not enough \${item}\`);
    }
    if (present.amount === amount) {
      this.#portions.delete(item);
    } else {
      this.#portions.set(item, { ...present, amount: present.amount - amount });
    }
    return { ok: true };
  }

  list(): readonly string[] {
    return [...this.#portions.values()].map((p) => \`\${p.item} \${p.amount}\${p.unit}\`);
  }

  #refuse(reason: string): Result {
    return { ok: false, reason };
  }
}

class SmallPantry extends Store {
  constructor(private readonly shelves: number) {
    super();
  }
  protected override accepts(portion: Portion, itemCount: number): string | undefined {
    return itemCount >= this.shelves ? \`no shelf left for \${portion.item}\` : undefined;
  }
}

const pantry = new SmallPantry(2);
const results = [
  pantry.add({ item: "rice", amount: 500, unit: "g" }),
  pantry.add({ item: "oil", amount: 750, unit: "ml" }),
  pantry.add({ item: "rice", amount: 250, unit: "g" }),
  pantry.add({ item: "rice", amount: 1, unit: "pcs" }),
  pantry.add({ item: "eggs", amount: 6, unit: "pcs" }),
  pantry.take("oil", 750),
  pantry.take("rice", 9000),
];

for (const result of results) {
  console.log(result.ok ? "done" : result.reason);
}
console.log(pantry.list());`,
  compilerResult: `No errors.`,
  output: `done
done
done
rice is counted in g
no shelf left for eggs
done
not enough rice
[ 'rice 750g' ]`
};
