// Experimental decorators (tsconfig: experimentalDecorators). The playground has it switched on.
// A decorator is just a function that runs once, when the class is defined.

// 1. Class decorator: receives the constructor. Here it records the class in a registry.
const registry: string[] = [];

function registered(label: string) {
  return function <T extends new (...args: any[]) => object>(target: T): T {
    registry.push(`${label} -> ${target.name}`);
    return target;
  };
}

// 2. Method decorator: wraps the original method to log calls, arguments and results.
function logged(
  _target: object,
  methodName: string,
  descriptor: PropertyDescriptor
): PropertyDescriptor {
  const original = descriptor.value as (...args: unknown[]) => unknown;
  descriptor.value = function (this: unknown, ...args: unknown[]) {
    console.log(`-> ${methodName}(${args.map((a) => JSON.stringify(a)).join(', ')})`);
    const result = original.apply(this, args);
    console.log(`<- ${methodName} returned ${JSON.stringify(result)}`);
    return result;
  };
  return descriptor;
}

// 3. A decorator factory taking an option, here a simple rate guard.
function maxCalls(limit: number) {
  return function (_target: object, methodName: string, descriptor: PropertyDescriptor): void {
    const original = descriptor.value as (...args: unknown[]) => unknown;
    let used = 0;
    descriptor.value = function (this: unknown, ...args: unknown[]) {
      used += 1;
      if (used > limit) throw new Error(`${methodName} can only be called ${limit} times`);
      return original.apply(this, args);
    };
  };
}

@registered('shop')
class PlantShop {
  private stock = new Map<string, number>([
    ['basil', 12],
    ['aloe', 5],
  ]);

  @logged
  priceOf(plant: string, quantity: number): number {
    const unit = plant === 'aloe' ? 80 : 45;
    return unit * quantity;
  }

  @logged
  inStock(plant: string): boolean {
    return (this.stock.get(plant) ?? 0) > 0;
  }

  @maxCalls(2)
  hold(plant: string): string {
    return `holding ${plant}`;
  }
}

console.log('Registry after class definition:', registry);

const shop = new PlantShop();
shop.priceOf('aloe', 3);
shop.inStock('cactus');

console.log(shop.hold('basil'));
console.log(shop.hold('aloe'));
try {
  shop.hold('basil');
} catch (e) {
  console.log((e as Error).message);
}

// Gotchas:
//  - Decorators here are the older "experimental" kind. TypeScript 5 also supports the
//    standard ones, but they use a different signature and no flag.
//  - Decorator order: factories evaluate top to bottom, the decorators themselves apply bottom to top.
//  - Arrow functions cannot be decorated; the target has to be a class member.

/*
Expected output:
Registry after class definition: [ 'shop -> PlantShop' ]
-> priceOf("aloe", 3)
<- priceOf returned 240
-> inStock("cactus")
<- inStock returned false
holding basil
holding aloe
hold can only be called 2 times
*/

export {};
