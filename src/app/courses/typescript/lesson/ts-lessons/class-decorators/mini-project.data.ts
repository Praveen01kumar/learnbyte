import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Plugin host for a photo editor`,
  description: [
    `A photo editor loads its filters as classes. Each filter declares a label and a menu position through a decorator, the host sorts them, builds the menu and runs a chain. The project uses the standard system.`,
    `There are three pieces from this lesson: a constraint on what may be decorated, metadata in a map, and a replacing decorator that keeps the class name. Notice the order on Sepia. The filter decorator stands on top and is therefore applied last, so the host receives the replaced class. Swap both lines and the line reporting the character counts disappears from the output.`
  ],
  code: `interface Filter {
  apply(photo: string): string;
}
type FilterClass = new (...args: any[]) => Filter;

interface FilterInfo {
  label: string;
  position: number;
}

const filters = new Map<FilterClass, FilterInfo>();

function filter(label: string, position: number) {
  return (value: FilterClass, context: ClassDecoratorContext): void => {
    for (const info of filters.values()) {
      if (info.position === position) {
        throw new Error(\`\${context.name}: position \${position} is taken by \${info.label}\`);
      }
    }
    filters.set(value, { label, position });
  };
}

function reported<T extends FilterClass>(value: T, context: ClassDecoratorContext<T>) {
  const Reported = class extends value {
    override apply(photo: string): string {
      const result = super.apply(photo);
      console.log(\`  \${context.name}: \${photo.length} -> \${result.length} chars\`);
      return result;
    }
  };
  Object.defineProperty(Reported, "name", { value: context.name, configurable: true });
  return Reported;
}

@filter("Sepia tone", 2)
@reported
class Sepia implements Filter {
  apply(photo: string): string {
    return \`sepia(\${photo})\`;
  }
}

@filter("Crop to square", 1)
class SquareCrop implements Filter {
  apply(photo: string): string {
    return \`square(\${photo})\`;
  }
}

function menu(): [FilterClass, FilterInfo][] {
  return [...filters].sort(([, a], [, b]) => a.position - b.position);
}

function runAll(photo: string): string {
  return menu().reduce((current, [FilterType]) => new FilterType().apply(current), photo);
}

for (const [FilterType, info] of menu()) {
  console.log(\`\${info.position}. \${info.label} (\${FilterType.name})\`);
}
console.log(runAll("beach.jpg"));`,
  compilerResult: `No errors.`,
  output: `1. Crop to square (SquareCrop)
2. Sepia tone (Sepia)
  Sepia: 17 -> 24 chars
sepia(square(beach.jpg))`
};
