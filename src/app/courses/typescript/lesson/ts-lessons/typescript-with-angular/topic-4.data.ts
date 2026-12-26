import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Typed reactive forms`,
  level: `intermediate`,
  paragraphs: [
    `Since Angular 14, the classes of reactive forms are generic. new FormControl('Tern') is a FormControl<string | null>, and a FormGroup computes the type of its value from its controls. You rarely write these types; you create the form and let inference do it.`,
    `The null in there annoys everybody at first. It is honest. Calling reset() without an argument sets a control to null, so a control that can be reset can hold null. If you do not want that, you say so with nonNullable, and reset goes back to the initial value.`,
    `With controls, access through form.controls.boat is checked: a misspelled name is an error. form.get('boat') is typed too when you pass a literal, but its result may be null, and a wrong path is only noticed at runtime. Prefer controls.`
  ],
  analogy: `A form on paper has fixed boxes, and a box can always be empty. If you want a box that is never empty, you have to print something in it beforehand.`,
  wrongCode: `import { FormControl, FormGroup } from '@angular/forms';

const mooring = new FormGroup({
  boat: new FormControl('Tern'),
  nights: new FormControl(2),
});

const boat: string = mooring.controls.boat.value;
mooring.controls.night.setValue(3);
mooring.patchValue({ nights: 'three' });`,
  compilerError: `index.ts(8,7): error TS2322: Type 'string | null' is not assignable to type 'string'.
  Type 'null' is not assignable to type 'string'.
index.ts(9,18): error TS2551: Property 'night' does not exist on type '{ boat: FormControl<string | null>; nights: FormControl<number | null>; }'. Did you mean 'nights'?
index.ts(10,22): error TS2322: Type 'string' is not assignable to type 'number'.`,
  code: `import { FormControl, FormGroup, Validators } from '@angular/forms';

const mooring = new FormGroup({
  boat: new FormControl('Tern', { nonNullable: true, validators: Validators.required }),
  nights: new FormControl(2, { nonNullable: true }),
  remark: new FormControl(''),
});

mooring.controls.nights.setValue(5);
mooring.patchValue({ remark: 'needs shore power' });
const { boat, nights, remark } = mooring.getRawValue();
console.log(boat.toUpperCase(), nights * 24, remark?.length);

mooring.reset();
console.log(mooring.getRawValue());`,
  compilerResult: `No errors. boat is string and nights is number, while remark stays string | null and needs the question mark.`,
  output: `TERN 120 17
{ boat: 'Tern', nights: 2, remark: null }`,
  note: `With several controls, inject NonNullableFormBuilder and write fb.group({ boat: 'Tern', nights: 2 }). Every control in it is non-nullable.`,
  mistakes: [
    `Falling back to UntypedFormGroup because one error was hard to read. Those classes are meant for migrating old code, and they give up all types.`,
    `Assuming that a typed control holds the right type because of an input field. A text input connected to a FormControl<number> writes strings into it at runtime. Use type="number", whose accessor converts.`
  ],
  edgeCases: [
    `Validators have no influence on types. After Validators.required, a nullable control is still nullable.`
  ],
  subsections: [
    {
      heading: `4.1 value is partial, getRawValue is not`,
      level: `intermediate`,
      paragraphs: [
        `The type of form.value is Partial of the whole. That is not sloppiness: a disabled control is left out of value, and any control can be disabled at runtime. If you read a field from value, you get undefined in the type for this reason.`,
        `getRawValue returns everything, disabled or not, and its type has no gaps. Decide which one you mean. For sending the state of the form, getRawValue is usually right. For "only what the user could change", take value and deal with undefined.`
      ],
      analogy: `An attendance sheet lists who is present. Someone who is on sick leave is not on it, though still an employee. Ask for the staff list if you want everybody.`,
      wrongCode: `import { FormControl, FormGroup } from '@angular/forms';

interface CourseChoice {
  language: string;
  weeks: number;
}

const course = new FormGroup({
  language: new FormControl('Welsh', { nonNullable: true }),
  weeks: new FormControl(6, { nonNullable: true }),
});

const choice: CourseChoice = course.value;`,
      compilerError: `index.ts(13,7): error TS2322: Type 'Partial<{ language: string; weeks: number; }>' is not assignable to type 'CourseChoice'.
  Types of property 'language' are incompatible.
    Type 'string | undefined' is not assignable to type 'string'.
      Type 'undefined' is not assignable to type 'string'.`,
      code: `import { FormControl, FormGroup } from '@angular/forms';

interface CourseChoice {
  language: string;
  weeks: number;
}

type FormOf<T> = { [K in keyof T]: FormControl<T[K]> };

const course = new FormGroup<FormOf<CourseChoice>>({
  language: new FormControl('Welsh', { nonNullable: true }),
  weeks: new FormControl(6, { nonNullable: true }),
});
course.controls.weeks.disable();

const choice: CourseChoice = course.getRawValue();
console.log('value:', course.value);
console.log('raw:  ', choice);`,
      compilerResult: `No errors.`,
      output: `value: { language: 'Welsh' }
raw:   { language: 'Welsh', weeks: 6 }`,
      note: `FormOf ties the form to the model. Add a property to CourseChoice and the form does not compile until it has a control for it.`
    },
    {
      heading: `4.2 Lists and open-ended groups`,
      level: `advanced`,
      paragraphs: [
        `A FormArray<C> holds any number of controls of one type C. Its value is an array of theirs, so for groups inside an array you get an array of partial objects. Declare the element type once, and write a small function that creates one.`,
        `If the names of the fields are only known at runtime, FormGroup is the wrong tool, since its keys are fixed. FormRecord<C> is meant for that: arbitrary string keys, one type of control. The methods addControl and removeControl are allowed on it without complaints.`
      ],
      analogy: `A train has a fixed driver's cab and as many identical wagons as you like. A key board in the hall has hooks, and you write whatever name you want above each one.`,
      wrongCode: `import { FormControl, FormGroup } from '@angular/forms';

const allergies = new FormGroup({
  nuts: new FormControl(false, { nonNullable: true }),
});

allergies.addControl('celery', new FormControl(true, { nonNullable: true }));
allergies.removeControl('nuts');`,
      compilerError: `index.ts(7,1): error TS2769: No overload matches this call.
  Overload 1 of 2, '(this: FormGroup<{ [key: string]: AbstractControl<any, any>; }>, name: string, control: AbstractControl<any, any>, options?: { emitEvent?: boolean | undefined; } | undefined): void', gave the following error.
    The 'this' context of type 'FormGroup<{ nuts: FormControl<boolean>; }>' is not assignable to method's 'this' of type 'FormGroup<{ [key: string]: AbstractControl<any, any>; }>'.
      Property 'nuts' is missing in type '{ [key: string]: AbstractControl<any, any>; }' but required in type '{ nuts: FormControl<boolean>; }'.
  Overload 2 of 2, '(name: "nuts", control: FormControl<boolean>, options?: { emitEvent?: boolean | undefined; } | undefined): void', gave the following error.
    Argument of type '"celery"' is not assignable to parameter of type '"nuts"'.
index.ts(8,1): error TS2769: No overload matches this call.
  Overload 1 of 2, '(this: FormGroup<{ [key: string]: AbstractControl<any, any>; }>, name: string, options?: { emitEvent?: boolean | undefined; } | undefined): void', gave the following error.
    The 'this' context of type 'FormGroup<{ nuts: FormControl<boolean>; }>' is not assignable to method's 'this' of type 'FormGroup<{ [key: string]: AbstractControl<any, any>; }>'.
      Property 'nuts' is missing in type '{ [key: string]: AbstractControl<any, any>; }' but required in type '{ nuts: FormControl<boolean>; }'.
  Overload 2 of 2, '(name: never, options?: { emitEvent?: boolean | undefined; } | undefined): void', gave the following error.
    Argument of type 'string' is not assignable to parameter of type 'never'.`,
      code: `import { FormArray, FormControl, FormGroup, FormRecord } from '@angular/forms';

const passenger = (name: string, bikes = 0) =>
  new FormGroup({
    name: new FormControl(name, { nonNullable: true }),
    bikes: new FormControl(bikes, { nonNullable: true }),
  });

const passengers = new FormArray([passenger('Wim', 1)]);
passengers.push(passenger('Sanne', 2));
const bikes = passengers.getRawValue().reduce((sum, entry) => sum + entry.bikes, 0);
console.log(passengers.length, 'passengers,', bikes, 'bikes');

const allergies = new FormRecord<FormControl<boolean>>({});
for (const name of ['nuts', 'celery']) {
  allergies.addControl(name, new FormControl(name === 'nuts', { nonNullable: true }));
}
console.log(allergies.getRawValue());`,
      compilerResult: `No errors.`,
      output: `2 passengers, 3 bikes
{ nuts: true, celery: false }`,
      note: `allergies.controls['soy'] is typed as a control even if it does not exist, like any index signature. Ask with contains('soy') first.`
    }
  ]
};
