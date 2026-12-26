import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Calling a function to get a decorator`,
  level: `beginner`,
  paragraphs: [
    `A factory has two or three layers. The outer function takes your settings. It returns the decorator, which takes value and context. If the decorator wraps something, it returns a third function, the replacement. Each layer can see the variables of the ones around it. That is how the setting gets into the replacement.`,
    `After the @ sign stands an ordinary expression. With parentheses it is a call, and the runtime uses the result as the decorator. So the rule for reading is: no parentheses means this function is the decorator, parentheses mean this function makes one.`,
    `The snippet uses the standard system. The setting is the text that comes before each line.`
  ],
  analogy: `A signmaker does not have one stamp for every customer. He has a machine: you enter the text and get a stamp. The stamp then prints your text as often as you like.`,
  code: `function prefixed(prefix: string) {
  return function <This, Args extends unknown[]>(
    method: (this: This, ...args: Args) => string,
    _context: ClassMethodDecoratorContext,
  ) {
    return function (this: This, ...args: Args): string {
      return \`\${prefix} \${method.call(this, ...args)}\`;
    };
  };
}

class RadioShow {
  @prefixed("[news]")
  headline(topic: string): string {
    return \`Tonight: \${topic}\`;
  }

  @prefixed("[weather]")
  forecast(): string {
    return "Fog in the valley";
  }
}

const show = new RadioShow();
console.log(show.headline("harbour bridge reopens"));
console.log(show.forecast());`,
  compilerResult: `No errors.`,
  output: `[news] Tonight: harbour bridge reopens
[weather] Fog in the valley`,
  note: `If you get lost in the layers, name them in your head: settings, decoration, call. Each line of code belongs to exactly one of the three.`,
  mistakes: [
    `Leaving out the parentheses when all settings are optional. @prefixed without () hands the method to the settings layer.`,
    `Putting This, Args and Return on the outer function. It works while the call stands directly behind the @, and fails as soon as somebody stores the result in a constant and uses that. On the decorator layer they work in both cases.`
  ],
  edgeCases: [
    `Settings are evaluated once, when the class is defined. A setting that is read from a variable does not follow later changes of that variable.`
  ],
  subsections: [
    {
      heading: `1.1 Factory settings with fallbacks`,
      level: `beginner`,
      paragraphs: [
        `One setting is readable as a plain argument. With two or more, @Retry(3, true, 200) becomes a riddle. Take an object with named, optional properties and fill in defaults by destructuring in the parameter list.`,
        `Give the options an interface with a name. It shows up in the editor when someone types the brace, and it can be documented and exported. The = {} at the end allows a call with empty parentheses.`
      ],
      analogy: `At the sandwich bar you say "rye, no onions". What you do not mention comes the usual way. Nobody wants to recite all nine choices in a fixed order.`,
      wrongCode: `interface TruncateOptions {
  length?: number;
  ending?: string;
}

function truncate({ length = 12, ending = "..." }: TruncateOptions = {}) {
  return (_value: undefined, _context: ClassFieldDecoratorContext) =>
    (initial: string): string => (initial.length > length ? initial.slice(0, length) + ending : initial);
}

class Playlist {
  @truncate({ lenght: 5 }) title = "Songs for long train rides";
}`,
      compilerError: `index.ts(12,15): error TS2345: Argument of type '{ lenght: number; }' is not assignable to parameter of type 'TruncateOptions'.
  Object literal may only specify known properties, but 'lenght' does not exist in type 'TruncateOptions'. Did you mean to write 'length'?`,
      code: `interface TruncateOptions {
  length?: number;
  ending?: string;
}

function truncate({ length = 12, ending = "..." }: TruncateOptions = {}) {
  return (_value: undefined, _context: ClassFieldDecoratorContext) =>
    (initial: string): string => (initial.length > length ? initial.slice(0, length) + ending : initial);
}

class Playlist {
  @truncate() title = "Songs for long train rides";
  @truncate({ length: 5, ending: "" }) code = "TRAIN-2207";
  @truncate({ length: 40 }) owner = "Beatriz";
}

const playlist = new Playlist();
console.log(playlist.title, "|", playlist.code, "|", playlist.owner);`,
      compilerResult: `No errors.`,
      output: `Songs for lo... | TRAIN | Beatriz`,
      note: `The options object is a fresh literal at the @ line, so the excess property check catches typos in option names. This is another reason to prefer objects over a row of arguments.`
    },
    {
      heading: `1.2 Which layer runs when`,
      level: `intermediate`,
      paragraphs: [
        `The settings layer runs once per @ line, even if two lines look the same. The decoration layer follows a little later, also once per line. The innermost layer runs at each call. Where you declare a variable therefore decides who shares it.`,
        `A variable in the settings layer belongs to one @ line. A variable outside the factory is shared by all lines. For data per instance neither is right, and you need a WeakMap, as shown in the method decorators lesson.`
      ],
      analogy: `Two pots of the same recipe stand on the stove. Salt in one pot does not season the other. Salt in the water tank seasons both.`,
      code: `let orders = 0;

function numbered(series: string) {
  let printed = 0;
  orders += 1;
  console.log(\`factory called for series \${series}\`);
  return function <This>(method: (this: This) => string, _context: ClassMethodDecoratorContext) {
    return function (this: This): string {
      printed += 1;
      return \`\${series}-\${printed} \${method.call(this)}\`;
    };
  };
}

class PrintShop {
  @numbered("A")
  poster(): string {
    return "poster";
  }

  @numbered("B")
  flyer(): string {
    return "flyer";
  }
}

const shop = new PrintShop();
console.log(shop.poster(), "/", shop.poster(), "/", new PrintShop().flyer());
console.log("another shop:", new PrintShop().poster(), "| factory calls:", orders);`,
      compilerResult: `No errors.`,
      output: `factory called for series A
factory called for series B
A-1 poster / A-2 poster / B-1 flyer
another shop: A-3 poster | factory calls: 2`,
      note: `The counter of series A goes on counting in another shop. Shared between instances may be what you want here. Make sure it is a decision and not an accident.`
    }
  ]
};
