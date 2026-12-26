import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Wrap a function without decorators`,
    task: `Write atLeast(minimum, task) that wraps a function from number to number and never returns less than minimum. Use it on a delivery fee function that charges 0.8 per kilometre and print the fee for 2 and for 20 kilometres.`,
    hint: `Return a new arrow function and use Math.max on the result of the original.`,
    solution: `function atLeast(minimum: number, task: (value: number) => number): (value: number) => number {
  return (value) => Math.max(minimum, task(value));
}

const deliveryFee = atLeast(4, (km) => km * 0.8);
console.log(deliveryFee(2));
console.log(deliveryFee(20));`,
    expectedOutput: `4
16`
  },
  {
    title: `List what gets decorated`,
    task: `Create a standard decorator named inventory that stores kind and name of everything it decorates as a string in an array. Use it on a class, a field and a method, then print the array. Before you run it, predict the order.`,
    hint: `Type the context as DecoratorContext. Methods are applied before fields and the class comes last.`,
    solution: `const inventoryList: string[] = [];

function inventory(_value: unknown, context: DecoratorContext): void {
  inventoryList.push(\`\${context.kind}:\${String(context.name)}\`);
}

@inventory
class Aquarium {
  @inventory litres = 240;

  @inventory
  feed(): string {
    return "fed";
  }
}

console.log(inventoryList.join(" "), "|", new Aquarium().feed());`,
    expectedOutput: `method:feed field:litres class:Aquarium | fed`
  },
  {
    title: `Port a legacy decorator`,
    task: `This legacy decorator freezes the result of a method by replacing descriptor.value with a wrapper that calls Object.freeze. Write the standard version named frozenResult for methods that return an object, use it on a method that returns a menu, and show that the result is frozen.`,
    hint: `The method arrives as the first argument now. Return the wrapper and constrain Return to object.`,
    solution: `function frozenResult<This, Args extends unknown[], Return extends object>(
  method: (this: This, ...args: Args) => Return,
  _context: ClassMethodDecoratorContext,
) {
  return function (this: This, ...args: Args): Return {
    return Object.freeze(method.call(this, ...args));
  };
}

class Canteen {
  @frozenResult
  menu(day: string): { day: string; dish: string } {
    return { day, dish: "lentil stew" };
  }
}

const monday = new Canteen().menu("Monday");
console.log(monday.dish, Object.isFrozen(monday));`,
    expectedOutput: `lentil stew true`
  }
];
