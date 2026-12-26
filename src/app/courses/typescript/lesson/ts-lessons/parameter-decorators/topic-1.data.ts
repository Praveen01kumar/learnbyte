import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What a parameter decorator receives`,
  level: `beginner`,
  paragraphs: [
    `The runtime calls the function with three arguments. The first is the target: the prototype for an instance method, the class itself for a constructor or a static method. The second is the name of the method. The third is the position of the parameter, counted from zero.`,
    `The return value is ignored, so nothing you return can replace anything. And notice what is missing: the name of the parameter. JavaScript does not keep it in an accessible form, and minifiers change it anyway. The position is the only reliable identification.`,
    `Like all decorators, it runs once, when the class is defined. It has never seen a call of the method, and no call will trigger it.`
  ],
  analogy: `In a theatre someone puts a "reserved" card on seat 14. The card does not know who will sit there or whether anyone comes at all. It only helps because the usher looks at it before the show.`,
  tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "strict": true,
    "experimentalDecorators": true
  }
}`,
  wrongCode: `function reserved(target: object, propertyKey: string, index: number): void {
  console.log(\`\${propertyKey} parameter \${index}\`);
}

class Theatre {
  seat(row: string, @reserved chair: number): string {
    return \`\${row}\${chair}\`;
  }
}`,
  compilerError: `index.ts(6,21): error TS1206: Decorators are not valid here.`,
  code: `function reserved(target: object, propertyKey: string, index: number): void {
  console.log(\`\${target.constructor.name}.\${propertyKey} parameter \${index}\`);
}

class Theatre {
  seat(row: string, @reserved chair: number): string {
    return \`\${row}\${chair}\`;
  }
}

console.log("no call so far");
console.log(new Theatre().seat("C", 14));`,
  compilerResult: `No errors. The same class without the flag is the wrong version above, which fails with TS1206.`,
  emittedJs: `var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
function reserved(target, propertyKey, index) {
    console.log(\`\${target.constructor.name}.\${propertyKey} parameter \${index}\`);
}
class Theatre {
    seat(row, chair) {
        return \`\${row}\${chair}\`;
    }
}
__decorate([
    __param(1, reserved)
], Theatre.prototype, "seat", null);
console.log("no call so far");
console.log(new Theatre().seat("C", 14));`,
  output: `Theatre.seat parameter 1
no call so far
C14`,
  note: `In the emitted code look for __param. This little helper remembers the position and passes it on as the third argument, so a parameter decorator is really a method decorator with a number attached.`,
  mistakes: [
    `Expecting the decorator to receive the argument value. It runs long before the first call.`,
    `Returning a function to transform the value, as with standard field decorators. The result is thrown away.`
  ],
  edgeCases: [
    `Rest parameters count as one position, and default values do not change the numbering.`
  ],
  subsections: [
    {
      heading: `1.1 Constructor parameters have no method name`,
      level: `beginner`,
      paragraphs: [
        `For a constructor the target is the class and the second argument is undefined. This is where most parameter decorators live, since injection happens in constructors. If you type the second argument as string only, the compiler rejects the decorator on a constructor with TS1239.`,
        `A decorator that should work in both places declares string | symbol | undefined, exactly like the built-in type ParameterDecorator. A check for undefined then tells you which case you have.`
      ],
      analogy: `Letters to a department carry the name of the department. A letter to the company as a whole leaves that line empty, and the empty line is information as well.`,
      wrongCode: `function audit(target: object, propertyKey: string, index: number): void {
  console.log(propertyKey.toUpperCase(), index);
}

class AuctionHouse {
  constructor(@audit readonly city: string) {}
}`,
      compilerError: `index.ts(6,16): error TS1239: Unable to resolve signature of parameter decorator when called as an expression.
  Argument of type 'undefined' is not assignable to parameter of type 'string'.`,
      code: `function audit(target: object, propertyKey: string | symbol | undefined, index: number): void {
  const place = propertyKey === undefined ? "constructor" : String(propertyKey);
  console.log(\`\${place} [\${index}] typeof target: \${typeof target}\`);
}

class AuctionHouse {
  constructor(@audit readonly city: string) {}

  bid(lot: number, @audit amount: number): string {
    return \`\${amount} for lot \${lot} in \${this.city}\`;
  }
}

console.log(new AuctionHouse("Antwerp").bid(12, 800));`,
      compilerResult: `No errors.`,
      output: `bid [1] typeof target: object
constructor [0] typeof target: function
800 for lot 12 in Antwerp`,
      note: `typeof target is function in the constructor case, because a class is a function. With methods it is the prototype object.`
    },
    {
      heading: `1.2 Finding the class from the target`,
      level: `intermediate`,
      paragraphs: [
        `You usually want the class as the key of your notes. For a constructor or static parameter the target already is the class. For an instance method you go through target.constructor.`,
        `Put this into one small function and use it in every decorator you write. Getting it wrong produces entries under Function, because the constructor of a class is Function, and then all classes share one entry.`
      ],
      analogy: `Two signs in the building point to the reception, one from the garage and one from the garden. You follow different arrows and stand at the same desk.`,
      code: `function ownerOf(target: object): Function {
  return typeof target === "function" ? target : target.constructor;
}

const marks: string[] = [];

function marked(target: object, key: string | undefined, index: number): void {
  const naive = target.constructor.name;
  marks.push(\`\${key ?? "constructor"}#\${index}: \${ownerOf(target).name} (naive: \${naive})\`);
}

class Brewery {
  constructor(@marked readonly town: string) {}

  static open(@marked town: string): Brewery {
    return new Brewery(town);
  }

  brew(litres: number, @marked malt: string): string {
    return \`\${litres} litres of \${malt} in \${this.town}\`;
  }
}

console.log(marks.join("\\n"));
console.log(Brewery.open("Pilsen").brew(500, "pale malt"));`,
      compilerResult: `No errors.`,
      output: `brew#1: Brewery (naive: Brewery)
open#0: Brewery (naive: Function)
constructor#0: Brewery (naive: Function)
500 litres of pale malt in Pilsen`,
      note: `The column "naive" shows the bug. Two of three entries would have ended up under Function.`
    }
  ]
};
