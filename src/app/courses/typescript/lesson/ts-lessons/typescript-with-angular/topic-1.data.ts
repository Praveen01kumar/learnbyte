import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. How Angular checks a template with TypeScript`,
  level: `beginner`,
  paragraphs: [
    `A template is a string, or a separate HTML file. TypeScript cannot read either. The Angular compiler gets around that with a trick: for each component it writes a hidden TypeScript function, called a type-check block, which repeats every binding of the template as an ordinary expression. The normal checker examines that function, and the errors are translated back to the position in your template.`,
    `This explains a lot. Template errors carry the TS codes you already know, because they come from TypeScript. The NG8xxx codes come from Angular itself, for things that TypeScript has no notion of, such as an unknown element or input. And private members are not visible to a template, because the hidden function lives outside the class.`,
    `How strict the block is depends on strictTemplates. Without it, large parts of the block are any, above all inputs and event values. Projects created with ng new have it on by default. In an older project, look into tsconfig.json before you trust a green build.`
  ],
  analogy: `An interpreter sits between two people. If she translates each sentence faithfully, a misunderstanding is noticed at once. If she only nods and says "roughly fine", you both leave happy and wrong.`,
  tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "experimentalDecorators": true,
    "useDefineForClassFields": false
  },
  "angularCompilerOptions": {
    "strictTemplates": true,
    "strictInjectionParameters": true
  }
}`,
  wrongCode: `import { Component } from '@angular/core';

@Component({
  selector: 'app-tea-timer',
  standalone: true,
  template: \`
    <h2>{{ tea.nmae }}</h2>
    <p>{{ steepSeconds }}</p>
  \`,
})
export class TeaTimerComponent {
  tea = { name: 'Assam', minutes: 4 };
  private steepSeconds = 240;
}`,
  compilerError: `index.ts(7,16): error TS2339: Property 'nmae' does not exist on type '{ name: string; minutes: number; }'.
index.ts(8,11): error TS2341: Property 'steepSeconds' is private and only accessible within class 'TeaTimerComponent'.`,
  code: `import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

@Component({
  selector: 'app-tea-timer',
  standalone: true,
  template: \`<h2>{{ tea.name }}</h2><p>{{ steepSeconds }} seconds</p>\`,
})
class TeaTimerComponent {
  protected readonly tea = { name: 'Assam', minutes: 4 };
  protected readonly steepSeconds = this.tea.minutes * 60;
}

document.body.innerHTML = '<app-tea-timer></app-tea-timer>';
bootstrapApplication(TeaTimerComponent).then(() => {
  console.log(document.querySelector('h2')?.textContent);
  console.log(document.querySelector('p')?.textContent);
});`,
  compilerResult: `No errors.`,
  output: `Angular is running in development mode.
Assam
240 seconds`,
  note: `Use protected for members that only the template needs. The template may read them, other classes may not. This works since Angular 15.`,
  mistakes: [
    `Judging a component by the editor of the .ts file alone. If the Angular Language Service extension is missing, template errors only appear in ng build.`,
    `Switching strictTemplates off to get an upgrade through, and never switching it on again. The individual flags such as strictNullInputTypes let you relax one check instead of all of them.`
  ],
  edgeCases: [
    `A CLI project for Angular 16 sets experimentalDecorators to true, and parameter decorators such as @Inject() in a constructor depend on it, because the standard decorators of TypeScript 5.0 cannot be placed on parameters. The CLI also keeps useDefineForClassFields at false, so that fields can use constructor parameters.`
  ],
  subsections: [
    {
      heading: `1.1 Narrowing with *ngIf and optional values`,
      level: `beginner`,
      paragraphs: [
        `A strict template treats possibly missing values like a .ts file does. The directive *ngIf narrows, because NgIf declares a special static member, ngTemplateGuard_ngIf, that tells the compiler to repeat the condition as an if in the type-check block. Inside the element, the value is no longer undefined.`,
        `It works for a property, and not for a method call, because the second call might answer differently. The form *ngIf="findSponsor() as sponsor" solves that: the result is stored once under a name, and the name has the narrowed type.`
      ],
      analogy: `You check that the ladder is there before you climb. If someone could swap it while you look away, checking once is not enough; you have to keep hold of it.`,
      wrongCode: `import { NgIf } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-kite-day',
  standalone: true,
  imports: [NgIf],
  template: \`<p *ngIf="findSponsor()">{{ findSponsor().company }}</p>\`,
})
export class KiteDayComponent {
  findSponsor(): { company: string } | undefined {
    return undefined;
  }
}`,
      compilerError: `index.ts(8,56): error TS2532: Object is possibly 'undefined'.`,
      code: `import { NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

interface KiteDay {
  beach: string;
  sponsor?: { company: string };
}

@Component({
  selector: 'app-kite-day',
  standalone: true,
  imports: [NgIf],
  template: \`
    <p *ngIf="day.sponsor">Paid by {{ day.sponsor.company }}</p>
    <p *ngIf="windNote() as note; else calm">{{ note.toUpperCase() }}</p>
    <ng-template #calm><p>no wind note</p></ng-template>
  \`,
})
class KiteDayComponent {
  day: KiteDay = { beach: 'North Sands', sponsor: { company: 'Gull Ropes' } };
  windNote(): string | undefined {
    return undefined;
  }
}

document.body.innerHTML = '<app-kite-day></app-kite-day>';
bootstrapApplication(KiteDayComponent).then(() => {
  document.querySelectorAll('p').forEach((line) => console.log(line.textContent));
});`,
      compilerResult: `No errors.`,
      output: `Angular is running in development mode.
Paid by Gull Ropes
no wind note`,
      note: `The template form with "as" tests truthiness. An empty string or 0 lands in the else branch, even if it is a valid value for you.`
    },
    {
      heading: `1.2 What $event really is`,
      level: `intermediate`,
      paragraphs: [
        `For a native event, $event has the type from the event map you know from DOM typing: MouseEvent for click, KeyboardEvent for keydown. For an @Output it is the type argument of the emitter. For a two-way binding it is the value itself.`,
        `Two surprises are common. $event.target is EventTarget | null here as everywhere, and templates have no as operator to assert your way out. Use a template reference variable instead: #heat on an input gives you an HTMLInputElement, already typed. The second surprise is keydown.enter. That name is an invention of Angular, it is in no event map, and so $event is a plain Event.`
      ],
      analogy: `The parcel service hands you the parcel. The bell only tells you that somebody rang. Asking the bell what is inside the parcel gets you nowhere.`,
      wrongCode: `import { Component } from '@angular/core';

@Component({
  selector: 'app-kiln',
  standalone: true,
  template: \`
    <input type="range" (input)="setHeat($event.target.value)">
    <input (keydown.enter)="confirm($event)">
  \`,
})
export class KilnComponent {
  setHeat(degrees: number): void {}
  confirm(event: KeyboardEvent): void {}
}`,
      compilerError: `index.ts(7,56): error TS2531: Object is possibly 'null'.
index.ts(7,56): error TS2339: Property 'value' does not exist on type 'EventTarget'.
index.ts(8,37): error TS2345: Argument of type 'Event' is not assignable to parameter of type 'KeyboardEvent'.
  Type 'Event' is missing the following properties from type 'KeyboardEvent': altKey, charCode, code, ctrlKey, and 17 more.`,
      code: `import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

@Component({
  selector: 'app-kiln',
  standalone: true,
  template: \`
    <input #heat type="number" value="900" (input)="setHeat(heat.valueAsNumber)">
    <b (click)="tapped($event)">{{ degrees }}</b>
  \`,
})
class KilnComponent {
  degrees = 900;
  setHeat(degrees: number): void {
    this.degrees = Number.isNaN(degrees) ? 0 : degrees;
  }
  tapped(event: MouseEvent): void {
    console.log('tapped with button', event.button);
  }
}

document.body.innerHTML = '<app-kiln></app-kiln>';
bootstrapApplication(KilnComponent).then(() => {
  const input = document.querySelector('input');
  const label = document.querySelector('b');
  if (!input || !label) return;
  input.value = '1040';
  input.dispatchEvent(new Event('input'));
  label.click();
  console.log(label.textContent);
});`,
      compilerResult: `No errors.`,
      output: `Angular is running in development mode.
tapped with button 0
1040`,
      note: `$any(value) switches checking off for one expression in a template. It is searchable and small, which makes it the lesser evil compared with turning off a flag, but it is still any.`
    }
  ]
};
