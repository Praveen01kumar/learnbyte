import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Inputs and outputs as a typed contract`,
  level: `beginner`,
  paragraphs: [
    `The public surface of a component is its inputs and outputs. In strict mode a binding is checked like an assignment: [level]="reading" compiles only if reading fits the type of the level input. Static attributes are included. Writing level="high" passes the literal "high", which may be a member of a union or not.`,
    `That makes a union of literals the best type for anything with a fixed set of choices, better than string and usually better than an enum. The parent gets autocomplete in the template and an error for a misspelling.`,
    `Angular reads the metadata from the decorators and the types from the class. Both have to be there: a property without @Input cannot be bound, however well it is typed, and the message for that is NG8002.`
  ],
  analogy: `A wall socket and a plug agree on a shape. You do not need to open the wall to know whether they fit, and you cannot force a round plug into a flat socket without noticing.`,
  wrongCode: `import { Component, Input } from '@angular/core';

type SnowLevel = 'low' | 'moderate' | 'high';

@Component({ selector: 'app-snow-badge', standalone: true, template: '{{ level }}' })
export class SnowBadgeComponent {
  @Input() level: SnowLevel = 'low';
  @Input() valley = '';
}

@Component({
  selector: 'app-report',
  standalone: true,
  imports: [SnowBadgeComponent],
  template: \`
    <app-snow-badge level="extreme"></app-snow-badge>
    <app-snow-badge [valley]="altitude"></app-snow-badge>
  \`,
})
export class ReportComponent {
  altitude = 2100;
}`,
  compilerError: `index.ts(16,21): error TS2322: Type '"extreme"' is not assignable to type 'SnowLevel'.
index.ts(17,22): error TS2322: Type 'number' is not assignable to type 'string'.`,
  code: `import { Component, Input } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

const advice = { low: 'go', moderate: 'take care', high: 'stay home' } as const;
type SnowLevel = keyof typeof advice;

@Component({ selector: 'app-snow-badge', standalone: true, template: '{{ valley }}: {{ text }}' })
class SnowBadgeComponent {
  @Input() level: SnowLevel = 'low';
  @Input() valley = 'unknown valley';
  get text(): string {
    return advice[this.level];
  }
}

@Component({
  selector: 'app-report',
  standalone: true,
  imports: [SnowBadgeComponent],
  template: \`
    <app-snow-badge level="high" valley="Lom"></app-snow-badge>
    <app-snow-badge [level]="today"></app-snow-badge>
  \`,
})
class ReportComponent {
  today: SnowLevel = 'moderate';
}

document.body.innerHTML = '<app-report></app-report>';
bootstrapApplication(ReportComponent).then(() => {
  document.querySelectorAll('app-snow-badge').forEach((badge) => console.log(badge.textContent));
});`,
  compilerResult: `No errors.`,
  output: `Angular is running in development mode.
Lom: stay home
unknown valley: take care`,
  note: `If today had no annotation, it would be inferred as string and the binding would fail. Class properties widen, so annotate the ones you bind to a union.`,
  mistakes: [
    `Typing an input as string and comparing it with three known words inside the component. Put the three words into the type and let the parent see them.`,
    `Giving an input a type without null while the parent passes an async pipe. The pipe yields null first, and strict templates say so.`
  ],
  edgeCases: [
    `An input typed boolean rejects the bare attribute form, since the attribute value is the empty string. Angular 16.1 added the transform option with booleanAttribute for exactly this case.`
  ],
  subsections: [
    {
      heading: `2.1 Required inputs instead of hopeful exclamation marks`,
      level: `beginner`,
      paragraphs: [
        `Under strictPropertyInitialization, a property without a value is an error, and Angular sets inputs after the constructor has run. For years the answer was @Input() lift!: Lift. The mark silences the compiler, and when a parent forgets the input, the template fails at runtime.`,
        `Angular 16 has a better answer: @Input({ required: true }). The Angular compiler now checks every place where the component is used, and reports NG8008 if the binding is missing. You still write the mark, because TypeScript knows nothing of the decorator option, but this time somebody else keeps the promise.`
      ],
      analogy: `"Somebody will bring the keys" is hope. A checklist at the gate that stops the van until the keys are on board is a rule. Both sound the same when you hear them on the phone.`,
      wrongCode: `import { Component, Input } from '@angular/core';

interface Lift {
  name: string;
  open: boolean;
}

@Component({ selector: 'app-lift-row', standalone: true, template: '{{ lift.name }}' })
export class LiftRowComponent {
  @Input({ required: true }) lift!: Lift;
}

@Component({
  selector: 'app-slopes',
  standalone: true,
  imports: [LiftRowComponent],
  template: \`<app-lift-row></app-lift-row>\`,
})
export class SlopesComponent {}`,
      compilerError: `index.ts(17,14): error NG8008: Required input 'lift' from component LiftRowComponent must be specified.`,
      code: `import { NgFor } from '@angular/common';
import { Component, Input } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

interface Lift {
  name: string;
  open: boolean;
}

@Component({ selector: 'app-lift-row', standalone: true, template: \`{{ lift.name }} {{ lift.open ? 'runs' : 'rests' }}{{ note }}\` })
class LiftRowComponent {
  @Input({ required: true }) lift!: Lift;
  @Input() note = '';
}

@Component({
  selector: 'app-slopes',
  standalone: true,
  imports: [LiftRowComponent, NgFor],
  template: \`<app-lift-row *ngFor="let lift of lifts; trackBy: byName" [lift]="lift"></app-lift-row>\`,
})
class SlopesComponent {
  lifts: Lift[] = [{ name: 'Eagle', open: true }, { name: 'Marmot', open: false }];
  byName = (index: number, lift: Lift): string => lift.name;
}

document.body.innerHTML = '<app-slopes></app-slopes>';
bootstrapApplication(SlopesComponent).then(() => {
  document.querySelectorAll('app-lift-row').forEach((row) => console.log(row.textContent));
});`,
      compilerResult: `No errors.`,
      output: `Angular is running in development mode.
Eagle runs
Marmot rests`,
      note: `required is a compile-time check on templates. A component created with createComponent in code, or by the router, is not covered by it.`
    },
    {
      heading: `2.2 Outputs carry a type, not just a click`,
      level: `intermediate`,
      paragraphs: [
        `EventEmitter<T> decides two things: what the component may emit, and what $event is in the parent. EventEmitter without an argument is EventEmitter<any>, so the first mistake travels straight through. If there is nothing to say, use EventEmitter<void>.`,
        `Emit what happened, in the language of your component. A parent that receives a whole MouseEvent has to know the insides of the child to make sense of it. A parent that receives { jar: 'tips', cents: 50 } does not.`
      ],
      analogy: `A waiter tells the kitchen "table six, two soups", not "a hand went up near the window". The kitchen can work with the first message and would have to guess about the second.`,
      wrongCode: `import { Component, EventEmitter, Output } from '@angular/core';

@Component({ selector: 'app-tip-jar', standalone: true, template: '' })
export class TipJarComponent {
  @Output() tipped = new EventEmitter<{ cents: number }>();
}

@Component({
  selector: 'app-counter',
  standalone: true,
  imports: [TipJarComponent],
  template: \`<app-tip-jar (tipped)="add($event)"></app-tip-jar>\`,
})
export class CounterComponent {
  add(cents: number): void {}
}`,
      compilerError: `index.ts(12,41): error TS2345: Argument of type '{ cents: number; }' is not assignable to parameter of type 'number'.`,
      code: `import { Component, EventEmitter, Output } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

@Component({
  selector: 'app-tip-jar',
  standalone: true,
  template: \`<button (click)="tipped.emit({ cents: 50 })">50c</button><button (click)="emptied.emit()">empty</button>\`,
})
class TipJarComponent {
  @Output() tipped = new EventEmitter<{ cents: number }>();
  @Output() emptied = new EventEmitter<void>();
}

@Component({
  selector: 'app-counter',
  standalone: true,
  imports: [TipJarComponent],
  template: \`<app-tip-jar (tipped)="total = total + $event.cents" (emptied)="total = 0"></app-tip-jar><i>{{ total }}</i>\`,
})
class CounterComponent {
  total = 0;
}

document.body.innerHTML = '<app-counter></app-counter>';
bootstrapApplication(CounterComponent).then(() => {
  const [tip, empty] = document.querySelectorAll('button');
  const total = document.querySelector('i');
  tip?.click();
  tip?.click();
  console.log('total', total?.textContent);
  empty?.click();
  console.log('total', total?.textContent);
});`,
      compilerResult: `No errors.`,
      output: `Angular is running in development mode.
total 100
total 0`,
      note: `Give outputs names that are not native events. An output called click or change makes the parent guess whether $event is yours or the browser's.`
    }
  ]
};
