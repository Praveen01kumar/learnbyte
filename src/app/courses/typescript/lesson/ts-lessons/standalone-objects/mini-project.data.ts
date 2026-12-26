import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A pocket recipe scaler`,
  description: [
    `This small tool manages without a single class. The units are a constant object from which the types are derived. A recipe is plain readonly data, changed only by copying. The cookbook is a factory with private state in a closure, and a formatter is chosen from a literal checked with satisfies.`,
    `Suggestions for changes: add a unit and see which places the compiler points out. Try to push an ingredient into the recipe after storing it. Detach scale from the cookbook with destructuring, and explain why it still works.`
  ],
  code: `const units = {
  g: { label: "g", decimals: 0 },
  ml: { label: "ml", decimals: 0 },
  spoon: { label: "tbsp", decimals: 1 },
} as const;

type Unit = keyof typeof units;

interface Ingredient {
  readonly name: string;
  readonly amount: number;
  readonly unit: Unit;
}

interface Recipe {
  readonly title: string;
  readonly servings: number;
  readonly ingredients: readonly Ingredient[];
}

const formatters = {
  line: ({ name, amount, unit }: Ingredient) =>
    \`\${amount.toFixed(units[unit].decimals)} \${units[unit].label} \${name}\`,
  short: ({ name }: Ingredient) => name,
} satisfies Record<string, (item: Ingredient) => string>;

interface Cookbook {
  store(recipe: Recipe): void;
  scale(title: string, servings: number): Recipe | undefined;
  readonly size: number;
}

function createCookbook(): Cookbook {
  const recipes = new Map<string, Recipe>();
  return {
    store(recipe) {
      recipes.set(recipe.title, structuredClone(recipe));
    },
    scale(title, servings) {
      const recipe = recipes.get(title);
      if (recipe === undefined) {
        return undefined;
      }
      const factor = servings / recipe.servings;
      const ingredients = recipe.ingredients.map((item) => ({ ...item, amount: item.amount * factor }));
      return { ...recipe, servings, ingredients };
    },
    get size() {
      return recipes.size;
    },
  };
}

const cookbook = createCookbook();
cookbook.store({
  title: "Flatbread",
  servings: 4,
  ingredients: [
    { name: "flour", amount: 400, unit: "g" },
    { name: "water", amount: 250, unit: "ml" },
    { name: "olive oil", amount: 3, unit: "spoon" },
  ],
});

const { scale } = cookbook;
const party = scale("Flatbread", 10);
console.log(party?.ingredients.map(formatters.line).join("\\n"));
console.log(scale("Flatbread", 4)?.ingredients.map(formatters.short).join(", "));
console.log(scale("Pancakes", 2), cookbook.size);`,
  compilerResult: `No errors.`,
  output: `1000 g flour
625 ml water
7.5 tbsp olive oil
flour, water, olive oil
undefined 1`
};
