import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Recipe scaler with a companion`,
  description: [
    `The project is a small recipe scaler that uses each kind of merge for the job it suits. An enum Unit gains a parser. The class Recipe has a type-only namespace with the shape of its raw data. The function scale carries its default settings and the type of its options.`,
    `While reading, name for every pair what the namespace adds: a function, a type, or a value. Then try to move Recipe.Raw above the class, which is allowed because it contains only types, and do the same with the namespace of scale, which is not.`
  ],
  code: `enum Unit {
  Gram = "g",
  Millilitre = "ml",
  Piece = "pc",
}

namespace Unit {
  const known: readonly Unit[] = [Unit.Gram, Unit.Millilitre, Unit.Piece];
  export function parse(text: string): Unit {
    const unit = known.find((candidate) => candidate === text);
    if (unit === undefined) throw new Error(\`Unknown unit "\${text}"\`);
    return unit;
  }
}

class Recipe {
  private constructor(
    readonly title: string,
    readonly portions: number,
    readonly items: readonly Recipe.Item[],
  ) {}

  static from(raw: Recipe.Raw): Recipe {
    const items = raw.items.map((line) => {
      const [amount, unit, ...name] = line.split(" ");
      return { amount: Number(amount), unit: Unit.parse(unit), name: name.join(" ") };
    });
    return new Recipe(raw.title, raw.portions, items);
  }
}

namespace Recipe {
  export interface Item {
    amount: number;
    unit: Unit;
    name: string;
  }
  export interface Raw {
    title: string;
    portions: number;
    items: string[];
  }
}

function scale(recipe: Recipe, portions: number, options: scale.Options = {}): string[] {
  const step = options.roundTo ?? scale.defaultStep;
  return recipe.items.map((item) => {
    const exact = (item.amount / recipe.portions) * portions;
    const amount = item.unit === Unit.Piece ? Math.ceil(exact) : Math.round(exact / step) * step;
    return \`\${amount} \${item.unit} \${item.name}\`;
  });
}

namespace scale {
  export interface Options {
    roundTo?: number;
  }
  export const defaultStep = 5;
}

const pancakes = Recipe.from({
  title: "Pancakes",
  portions: 4,
  items: ["250 g flour", "500 ml milk", "3 pc eggs"],
});

console.log(pancakes.title);
console.log(scale(pancakes, 6).join("\\n"));
console.log(scale(pancakes, 3, { roundTo: 50 }).join("\\n"));
try {
  Recipe.from({ title: "Tea", portions: 1, items: ["2 cups water"] });
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
  compilerResult: `No errors.`,
  output: `Pancakes
375 g flour
750 ml milk
5 pc eggs
200 g flour
400 ml milk
3 pc eggs
Unknown unit "cups"`
};
