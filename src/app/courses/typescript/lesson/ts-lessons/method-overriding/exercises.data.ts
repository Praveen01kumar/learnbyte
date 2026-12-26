import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `A discount for members`,
    task: `Write a class Basket with total(prices) that returns the sum, and a subclass MemberBasket that gives 10 percent off sums from 50. Use the override keyword and a super call.`,
    hint: `Take the sum from super.total(prices) and only then decide on the discount.`,
    solution: `class Basket {
  total(prices: readonly number[]): number {
    return prices.reduce((sum, price) => sum + price, 0);
  }
}

class MemberBasket extends Basket {
  override total(prices: readonly number[]): number {
    const sum = super.total(prices);
    return sum >= 50 ? sum * 0.9 : sum;
  }
}

console.log(new Basket().total([40, 20]), new MemberBasket().total([40, 20]), new MemberBasket().total([12]));`,
    expectedOutput: `60 54 12`
  },
  {
    title: `Accept more, promise more`,
    task: `Given a class Finder with find(term: string): string | undefined, write CatalogFinder whose find also accepts an optional limit parameter and always returns a string. Show that it can be used through a variable of type Finder.`,
    hint: `Narrowing the return type and adding an optional parameter are both allowed.`,
    solution: `class Finder {
  find(term: string): string | undefined {
    return term === "" ? undefined : \`match for \${term}\`;
  }
}

class CatalogFinder extends Finder {
  override find(term: string, limit = 5): string {
    return \`\${super.find(term) ?? "everything"} (max \${limit})\`;
  }
}

const finder: Finder = new CatalogFinder();
console.log(finder.find("lamp"));
console.log(new CatalogFinder().find("", 2).length);`,
    expectedOutput: `match for lamp (max 5)
18`
  },
  {
    title: `Repair the constructor`,
    task: `A class Panel calls this.title() in its constructor and stores the result. A subclass returns a title built from a field and gets "undefined" in it. Rewrite both classes so that the title is right without a separate start method.`,
    hint: `Compute the title when it is needed, for example in a getter, and store nothing.`,
    solution: `class Panel {
  protected title(): string {
    return "Panel";
  }
  get heading(): string {
    return \`# \${this.title()}\`;
  }
}

class WeatherPanel extends Panel {
  private readonly city = "Bergen";
  protected override title(): string {
    return \`Weather in \${this.city}\`;
  }
}

console.log(new WeatherPanel().heading);`,
    expectedOutput: `# Weather in Bergen`
  },
  {
    title: `Order of three levels`,
    task: `Create three classes, each extending the previous one, with a method steps() that returns a string array. Every level adds its own step after the inherited ones. Also print which level answers when the middle class does not override the method.`,
    hint: `Spread the result of super.steps(). If the middle class is empty, super simply finds the next one above.`,
    solution: `class Dough {
  steps(): string[] {
    return ["mix"];
  }
}

class Bread extends Dough {
  override steps(): string[] {
    return [...super.steps(), "bake"];
  }
}

class SeededBread extends Bread {
  override steps(): string[] {
    return [...super.steps(), "sprinkle"];
  }
}

class FrozenDough extends Dough {}
class ThawedDough extends FrozenDough {
  override steps(): string[] {
    return ["thaw", ...super.steps()];
  }
}

console.log(new SeededBread().steps().join(" > "));
console.log(new ThawedDough().steps().join(" > "));`,
    expectedOutput: `mix > bake > sprinkle
thaw > mix`
  }
];
