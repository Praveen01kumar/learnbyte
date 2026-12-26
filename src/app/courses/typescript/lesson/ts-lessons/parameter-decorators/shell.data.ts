import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `parameter-decorators`,
  course: `TypeScript`,
  module: `Decorators`,
  order: 53,
  title: `TypeScript Parameter Decorators: Metadata, Injection and Handlers`,
  subtitle: `Understand the decorators inside parentheses by building the metadata maps, the injector and the argument resolver behind them yourself.`,
  introduction: [
    `TypeScript parameter decorators are the ones written inside the parentheses, as in constructor(@Inject(CONFIG) config: Config) or getUser(@Param("id") id: string). If you have used Angular or NestJS you have typed them dozens of times. What they do is far less obvious than with other kinds, because on their own they do nothing at all.`,
    `A parameter decorator cannot see the argument, cannot change it and cannot stop the call. It learns that parameter number two of some method exists. That is all. The useful effect comes from a second piece of code that finds this note later and acts on it. Once you have built such a pair, a large part of the "framework magic" turns into a map lookup.`,
    `One warning first. Parameter decorators exist only in the legacy system. Every example here needs experimentalDecorators, and the standard decorators of TypeScript 5.0 have no counterpart. The final topic shows what to do in a project without the flag.`
  ],
  summary: [
    `A parameter decorator is told the target, the method name and the index, once, and its return value is ignored.`,
    `Its only job is to leave a note, and a reader turns notes into behaviour.`,
    `Injection is a lookup: tokens by position, providers by token, then new with the results.`,
    `emitDecoratorMetadata saves explicit tokens for classes but has nothing to say about interfaces.`,
    `Request handlers work alike, with a source and a name instead of a token.`,
    `The feature belongs to the legacy system only; typed token lists do the same job without the flag.`
  ],
  metaTitle: `TypeScript Parameter Decorators and Injection`,
  metaDescription: `Learn TypeScript parameter decorators with experimentalDecorators: target, key and index, metadata maps, dependency injection tokens and NestJS-style handlers.`,
  keywords: [
    `typescript parameter decorators`,
    `parameter decorator`,
    `experimentalDecorators`,
    `dependency injection typescript`,
    `inject token`,
    `emitDecoratorMetadata`,
    `design:paramtypes`,
    `nestjs param decorator`
  ],
  level: `advanced`,
  readTime: 38,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · legacy decorators only, experimentalDecorators required`,
  prerequisites: [
    `The decorators lesson, especially the part about the legacy system.`,
    `Method and class decorators in their legacy form.`,
    `Map and WeakMap, and spreading an array into a constructor call.`
  ],
  commonMistakes: [
    `Expecting a parameter decorator to validate or change a value on its own.`,
    `Typing the method name as string and then using the decorator on a constructor.`,
    `Taking target.constructor for a constructor parameter, which gives Function instead of the class.`,
    `Relying on the order of notes instead of the stored index.`,
    `Leaving out one parameter, so that it receives undefined or shifts the others.`,
    `Expecting an interface to work as an injection token.`,
    `Forgetting that a subclass without its own constructor has no notes of its own.`
  ],
  bestPractices: [
    `Keep reading and writing of metadata in two small functions, and nowhere else.`,
    `Use the class as the key, not its name.`,
    `Name a parameter decorator and its partner so that everybody sees they belong together.`,
    `Check all notes at startup and name class, method and position in the message.`,
    `Use typed token objects instead of strings.`,
    `Let converters throw on bad input rather than pass on NaN or undefined.`,
    `Consider a design without parameter decorators for code that should outlive the legacy flag.`
  ],
  faq: [
    {
      question: `Can I get the name of the parameter in a decorator?`,
      answer: `Not in a reliable way. Some libraries parse the text of the function, which breaks as soon as the code is minified. Pass the name as an argument to the decorator, as @Param("id") does.`
    },
    {
      question: `In which order do several parameter decorators run?`,
      answer: `The decorators of one method are applied from the last parameter to the first, and all of them before the decorators of the method itself. Several on the same parameter are applied from the one closest to the parameter outward.`
    },
    {
      question: `Do I need reflect-metadata to write parameter decorators?`,
      answer: `No. A Map or WeakMap does the job, as all examples here show. The package is needed if you want the types that emitDecoratorMetadata emits, or if you use a framework that expects it.`
    },
    {
      question: `Are parameter decorators the same as parameter properties?`,
      answer: `No. A parameter property is private or readonly in front of a constructor parameter and creates a field. The two are often seen together, as in constructor(@Inject(LOG) private readonly log: Log), and are independent of each other.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Parameter Decorators (legacy)`,
      url: `https://www.typescriptlang.org/docs/handbook/decorators.html#parameter-decorators`
    },
    {
      label: `TSConfig reference: emitDecoratorMetadata`,
      url: `https://www.typescriptlang.org/tsconfig#emitDecoratorMetadata`
    },
    {
      label: `NestJS: Custom route decorators`,
      url: `https://docs.nestjs.com/custom-decorators`
    },
    {
      label: `Angular 16: Dependency injection`,
      url: `https://v16.angular.io/guide/dependency-injection`
    },
    {
      label: `TC39 proposal: Class method parameter decorators`,
      url: `https://github.com/tc39/proposal-class-method-parameter-decorators`
    }
  ],
  related: [
    {
      label: `Decorators`,
      path: `/typescript/v1/decorators`,
      lessonId: `decorators`
    },
    {
      label: `Class Decorators`,
      path: `/typescript/v1/decorators/classDecorators`,
      lessonId: `class-decorators`
    },
    {
      label: `Decorator Factories`,
      path: `/typescript/v1/decorators/decoratorFactories`,
      lessonId: `decorator-factories`
    },
    {
      label: `Parameter Properties`,
      path: `/typescript/v1/ooProgramming/parameterProperties`,
      lessonId: `parameter-properties`
    }
  ],
  previous: {
    label: `Property Decorators`,
    path: `/typescript/v1/decorators/propertyDecorators`,
    lessonId: `property-decorators`
  },
  next: {
    label: `Decorator Factories`,
    path: `/typescript/v1/decorators/decoratorFactories`,
    lessonId: `decorator-factories`
  },
  topics: [
    {
      heading: `1. What a parameter decorator receives`,
      level: `beginner`,
      estimatedWords: 473,
      subtopics: [
        {
          heading: `1.1 Constructor parameters have no method name`,
          level: `beginner`
        },
        {
          heading: `1.2 Finding the class from the target`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Keeping notes in a metadata map`,
      level: `intermediate`,
      estimatedWords: 505,
      subtopics: [
        {
          heading: `2.1 Reading notes back by position`,
          level: `intermediate`
        },
        {
          heading: `2.2 A partner that acts on the notes`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Dependency injection from first principles`,
      level: `intermediate`,
      estimatedWords: 594,
      subtopics: [
        {
          heading: `3.1 Typed tokens instead of strings`,
          level: `advanced`
        },
        {
          heading: `3.2 Letting the compiler write the tokens`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Filling handler arguments as NestJS does`,
      level: `intermediate`,
      estimatedWords: 495,
      subtopics: [
        {
          heading: `4.1 Converting raw input on the way`,
          level: `intermediate`
        },
        {
          heading: `4.2 Modifiers on the same parameter`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Limits, inheritance and life without them`,
      level: `advanced`,
      estimatedWords: 517,
      subtopics: [
        {
          heading: `5.1 Notes and inherited constructors`,
          level: `advanced`
        },
        {
          heading: `5.2 The same goal without the flag`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Command line of a weather station`,
  exerciseCount: 3,
  interviewCount: 4
};
