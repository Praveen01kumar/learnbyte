import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `typescript-with-angular`,
  course: `TypeScript`,
  module: `TypeScript in Practice`,
  order: 136,
  title: `TypeScript with Angular 16: Typing Templates, DI, Forms and Signals`,
  subtitle: `Follow a type through an Angular 16 application, from the template to the service, and find the places where it stops being checked.`,
  introduction: [
    `TypeScript with Angular looks like a solved problem. The CLI sets strict to true, the project compiles, and the types are simply there. Then a badge on the dashboard shows "NaN min", a service receives a string where its interface says number, and the compiler never said a word about either.`,
    `Angular is a TypeScript framework with a few doors in it. Some lead to checked rooms, such as templates in strict mode, form controls and signals. Others only look checked: the type argument of http.get, the useValue of a provider. This lesson walks through both kinds, so you know when a type is knowledge and when it is a hope.`,
    `Everything targets Angular 16.2 and TypeScript 5.0. Each example is compiled by the real Angular compiler with strictTemplates on, and then executed. Examples that render a component also print Angular's usual line about development mode.`
  ],
  summary: [
    `The Angular compiler turns templates into TypeScript code, so bindings are checked by the checker you already know.`,
    `Inputs, outputs, forms and signals carry their types from the declaration to the place of use.`,
    `Interfaces cannot be injected. A token brings the type back, while providers themselves remain unchecked.`,
    `Typed forms tell the truth about null and disabled fields; nonNullable and getRawValue give you the clean model.`,
    `The type arguments of HttpClient are claims until a parser has looked at the data.`,
    `Generic components infer their type parameter from the inputs and give each parent its own type back.`
  ],
  metaTitle: `TypeScript with Angular 16: Templates, DI, Forms, Signals`,
  metaDescription: `Use TypeScript well in Angular 16: strict templates, typed inputs and outputs, injection tokens, typed reactive forms, HttpClient, RxJS and signals.`,
  keywords: [
    `typescript with angular`,
    `angular 16 typescript`,
    `strict templates`,
    `typed reactive forms`,
    `injectiontoken type`,
    `httpclient generic type`,
    `angular signals typescript`,
    `generic angular component`
  ],
  level: `advanced`,
  readTime: 50,
  updated: `2026-12-26`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · Angular 16.2 (needs TypeScript 4.9.3 up to, not including, 5.2)`,
  prerequisites: [
    `Angular basics: components, templates, services and dependency injection.`,
    `Generics with constraints, mapped types, and unions with null.`,
    `The lessons on parameter properties and decorators, which are only recapped here.`,
    `A first idea of RxJS: what an Observable is and what subscribe does.`
  ],
  commonMistakes: [
    `Trusting a green build in an old project whose tsconfig lacks strictTemplates.`,
    `Reading http.get<T> as validation of the response.`,
    `Providing a value of the wrong type. useValue is any, so the compiler has nothing to say.`,
    `Calling the same method twice in a template and expecting *ngIf to have narrowed it.`,
    `Using EventEmitter without a type argument, which means any for every parent.`,
    `Sending form.value and losing the fields that were disabled.`,
    `Creating signal(null) or signal([]) without a type argument.`,
    `Annotating a KeyboardEvent for keydown.enter, whose $event is a plain Event.`
  ],
  bestPractices: [
    `Keep strict, strictTemplates and strictInjectionParameters on, and relax single flags if you must.`,
    `Use unions of literals for inputs with a fixed set of values.`,
    `Mark inputs as required when the component makes no sense without them.`,
    `Write InjectionToken<T> for everything that is not a class, and provide values through a typed helper.`,
    `Create controls with nonNullable or the NonNullableFormBuilder, and read forms with getRawValue.`,
    `Parse server data once, inside the service, and expose only parsed types.`,
    `Keep writable signals private and hand out asReadonly() or computed values.`
  ],
  faq: [
    {
      question: `Which TypeScript version can I use with Angular 16?`,
      answer: `Angular 16.2 accepts versions from 4.9.3 up to, but not including, 5.2. Features of newer versions are not usable in such a project, even if your editor brings a newer TypeScript along. Set the editor to use the workspace version.`
    },
    {
      question: `Should I prefix interfaces with I in Angular code?`,
      answer: `That is a team decision and has no technical effect. The TypeScript handbook does not do it, many company codebases do. Follow the project you are in and do not mix the two styles.`
    },
    {
      question: `Do signals replace RxJS types in Angular 16?`,
      answer: `No. Signals hold a current value and were still a developer preview in version 16. HttpClient, the router and forms continue to deliver observables. Use observables for things that happen over time, signals for state that a template shows, and toSignal at the border.`
    },
    {
      question: `Is @Input({ required: true }) enough to drop the exclamation mark?`,
      answer: `Not in Angular 16. TypeScript checks property initialization without knowing the decorator option, so it reports TS2564 without the mark. The mark is acceptable here because the Angular compiler checks the templates.`
    }
  ],
  furtherReading: [
    {
      label: `Angular 16: Template type checking`,
      url: `https://v16.angular.io/guide/template-typecheck`
    },
    {
      label: `Angular 16: Typed forms`,
      url: `https://v16.angular.io/guide/typed-forms`
    },
    {
      label: `Angular 16: Dependency injection providers`,
      url: `https://v16.angular.io/guide/dependency-injection-providers`
    },
    {
      label: `Angular 16: Signals`,
      url: `https://v16.angular.io/guide/signals`
    },
    {
      label: `RxJS: Operators`,
      url: `https://rxjs.dev/guide/operators`
    },
    {
      label: `TypeScript Handbook: Generics`,
      url: `https://www.typescriptlang.org/docs/handbook/2/generics.html`
    }
  ],
  related: [
    {
      label: `Parameter Properties`,
      path: `/typescript/v1/ooProgramming/parameterProperties`,
      lessonId: `parameter-properties`
    },
    {
      label: `Decorators`,
      path: `/typescript/v1/decorators`,
      lessonId: `decorators`
    },
    {
      label: `DOM and event typing`,
      path: `/typescript/v1/typescriptInPractice/domAndEventTyping`,
      lessonId: `dom-and-event-typing`
    },
    {
      label: `Testing and linting typed code`,
      path: `/typescript/v1/tooling/testingAndLinting`,
      lessonId: `testing-and-linting`
    }
  ],
  previous: {
    label: `TypeScript with Node.js`,
    path: `/typescript/v1/typescriptInPractice/typescriptWithNode`,
    lessonId: `typescript-with-node`
  },
  next: {
    label: `Project: typed REST client`,
    path: `/typescript/v1/projects/projectRestClient`,
    lessonId: `project-rest-client`
  },
  topics: [
    {
      heading: `1. How Angular checks a template with TypeScript`,
      level: `beginner`,
      estimatedWords: 637,
      subtopics: [
        {
          heading: `1.1 Narrowing with *ngIf and optional values`,
          level: `beginner`
        },
        {
          heading: `1.2 What $event really is`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Inputs and outputs as a typed contract`,
      level: `beginner`,
      estimatedWords: 564,
      subtopics: [
        {
          heading: `2.1 Required inputs instead of hopeful exclamation marks`,
          level: `beginner`
        },
        {
          heading: `2.2 Outputs carry a type, not just a click`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Dependency injection when types disappear`,
      level: `intermediate`,
      estimatedWords: 546,
      subtopics: [
        {
          heading: `3.1 Constructor parameters or inject()`,
          level: `intermediate`
        },
        {
          heading: `3.2 Providers are where checking stops`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Typed reactive forms`,
      level: `intermediate`,
      estimatedWords: 535,
      subtopics: [
        {
          heading: `4.1 value is partial, getRawValue is not`,
          level: `intermediate`
        },
        {
          heading: `4.2 Lists and open-ended groups`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. HttpClient: a type argument is not a check`,
      level: `intermediate`,
      estimatedWords: 577,
      subtopics: [
        {
          heading: `5.1 Types that flow through RxJS operators`,
          level: `intermediate`
        },
        {
          heading: `5.2 The null in the async pipe`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Signals and generic components`,
      level: `advanced`,
      estimatedWords: 575,
      subtopics: [
        {
          heading: `6.1 Between observables and signals`,
          level: `advanced`
        },
        {
          heading: `6.2 Components with a type parameter`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A lost-property desk`,
  exerciseCount: 4,
  interviewCount: 5
};
