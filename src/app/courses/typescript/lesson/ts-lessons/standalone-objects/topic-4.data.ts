import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. How this is typed in object literals`,
  level: `intermediate`,
  paragraphs: [
    `Inside a method of a literal, this has the type of the literal itself, or, if there is an annotation, the annotated type. The compiler option noImplicitThis, part of strict, makes sure that this never silently becomes any.`,
    `This knowledge is based on the assumption that you call the method on the object. Take it out, and this is undefined at runtime, exactly as with classes. The compiler does not notice.`,
    `For standalone objects there is a simple way around the whole subject. Use the name of the constant instead of this, or keep the state in a closure. Then the methods can be passed around as you like.`
  ],
  analogy: `"Ask me" works as long as you are standing there. If the note travels through the building, it had better say "ask Jorun in room 4".`,
  wrongCode: `const greenhouse = {
  degrees: 18,
  heat(): string {
    this.degree += 2;
    return \`\${this.degrees} degrees\`;
  },
};`,
  compilerError: `index.ts(4,10): error TS2551: Property 'degree' does not exist on type '{ degrees: number; heat(): string; }'. Did you mean 'degrees'?`,
  code: `const greenhouse = {
  degrees: 18,
  heat(): string {
    this.degrees += 2;
    return \`\${this.degrees} degrees\`;
  },
};

const glasshouse = {
  degrees: 18,
  heat: (): string => {
    glasshouse.degrees += 2;
    return \`\${glasshouse.degrees} degrees\`;
  },
};

console.log(greenhouse.heat());
const { heat } = glasshouse;
console.log(heat());`,
  compilerResult: `No errors.`,
  output: `20 degrees
20 degrees`,
  note: `The second object names itself. Its method works detached, but it is tied to this one object, which is fine for a singleton.`,
  mistakes: [
    `Destructuring a method that uses this from an object literal and calling it afterwards.`,
    `Using this in a nested function expression inside a method. It has its own this. An arrow function takes over the outer one.`
  ],
  edgeCases: [
    `If the literal has an annotated type, this has that type as well. Extra properties are then invisible even inside the methods.`
  ],
  subsections: [
    {
      heading: `4.1 Arrow functions do not see the object`,
      level: `intermediate`,
      paragraphs: [
        `An arrow function has no this of its own. Written directly as a property of a literal, it takes the this of the surrounding code, and at the top of a module that is undefined. The braces of a literal do not form a new scope for this.`,
        `TypeScript reports it at module level as TS7041 or as a possibly undefined object, depending on the kind of file. The fix is the short method form.`
      ],
      analogy: `An echo repeats what is called into the valley. It does not know the wall it bounces off.`,
      wrongCode: `const postcard = {
  town: "Tromso",
  text: () => \`Greetings from \${this.town}\`,
};`,
      compilerError: `index.ts(3,33): error TS2532: Object is possibly 'undefined'.`,
      code: `const postcard = {
  town: "Tromso",
  friends: ["Lena", "Abdul"],
  texts(): string[] {
    return this.friends.map((name) => \`\${name}, greetings from \${this.town}\`);
  },
};

for (const text of postcard.texts()) {
  console.log(text);
}`,
      compilerResult: `No errors.`,
      output: `Lena, greetings from Tromso
Abdul, greetings from Tromso`,
      note: `In the working version the arrow function sits inside a method. There, taking over this is exactly what you want.`
    },
    {
      heading: `4.2 Describing this with ThisType`,
      level: `advanced`,
      paragraphs: [
        `Some libraries take an object with data and an object with methods and put the two together. In the methods this should then have both. The compiler cannot guess that. With the marker type ThisType<T> you tell it which type this has in the methods of a literal.`,
        `ThisType is empty and exists only for the checker. It works only with noImplicitThis switched on.`
      ],
      analogy: `Actors rehearse in an empty room and are told: imagine the balcony is here. On the evening of the performance the stage must really have one.`,
      wrongCode: `interface PluginParts<Data, Methods> {
  data: Data;
  methods: Methods;
}

function definePlugin<Data, Methods>(parts: PluginParts<Data, Methods>): Data & Methods {
  return { ...parts.data, ...parts.methods };
}

definePlugin({
  data: { volume: 3 },
  methods: {
    louder(): number {
      return this.volume + 1;
    },
  },
});`,
      compilerError: `index.ts(14,19): error TS2339: Property 'volume' does not exist on type '{ louder(): number; }'.`,
      code: `interface PluginParts<Data, Methods> {
  data: Data;
  methods: Methods & ThisType<Data & Methods>;
}

function definePlugin<Data, Methods>(parts: PluginParts<Data, Methods>): Data & Methods {
  return { ...parts.data, ...parts.methods };
}

const player = definePlugin({
  data: { volume: 3, song: "Fjord" },
  methods: {
    louder(): number {
      this.volume += 1;
      return this.volume;
    },
    status(): string {
      return \`\${this.song} at \${this.louder()}\`;
    },
  },
});

console.log(player.status());
console.log(player.volume);`,
      compilerResult: `No errors.`,
      output: `Fjord at 4
4`,
      note: `You owe the compiler the matching runtime behaviour. If definePlugin did not really merge the two, the types would be wrong.`
    }
  ]
};
