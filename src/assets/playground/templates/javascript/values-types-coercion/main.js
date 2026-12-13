// Values, types and coercion
// Scenario: a canteen billing screen that receives messy input (strings from a form).

// 1. typeof tells you the runtime type, with two famous quirks.
const items = [42, 'idli', true, undefined, null, 10n, Symbol('tea'), {}, [], () => {}];
for (const v of items) {
  console.log(typeof v, '=>', String(typeof v === 'symbol' ? v.toString() : v));
}
// Quirks: typeof null is 'object' (a 1995 bug nobody can fix), arrays are 'object' too.
console.log(Array.isArray([]), typeof null);

// 2. Numbers are IEEE-754 doubles. Money in floats bites people.
console.log(0.1 + 0.2);                 // 0.30000000000000004
console.log(0.1 + 0.2 === 0.3);         // false
console.log(Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON); // true
const paise = 1999 + 1; // keep money as integer paise, format at the very end
console.log(`Total: Rs ${(paise / 100).toFixed(2)}`);

// 3. Strings from forms are strings, even when they look like numbers.
const qtyFromForm = '3';
const priceFromForm = '45';
console.log(qtyFromForm + priceFromForm);       // '345'  (concatenation!)
console.log(Number(qtyFromForm) * Number(priceFromForm)); // 135
console.log(qtyFromForm * priceFromForm);       // 135 (* forces numeric conversion)

// 4. Conversion functions are strict or lenient - know which.
console.log(Number('12px'), parseInt('12px', 10), parseFloat('3.5kg'));
console.log(Number(''), Number('  7 '), Number(null), Number(undefined));
console.log(Number.isNaN('abc'), isNaN('abc')); // false true  - isNaN coerces first

// 5. == versus ===
console.log(0 == '', 0 == '0', '' == '0');  // true true false  (not transitive!)
console.log(null == undefined, null === undefined); // true false
console.log(NaN === NaN, Object.is(NaN, NaN));      // false true
console.log([] + [], [] + {}, [1, 2] + [3]);         // '' '[object Object]' '1,23'

// 6. Truthy / falsy: only 8 falsy values.
const falsy = [false, 0, -0, 0n, '', null, undefined, NaN];
console.log(falsy.map(Boolean).join(' '));  // eight times false
console.log(Boolean('0'), Boolean('false'), Boolean([]), Boolean({}));

// 7. Safer defaults: ?? only replaces null/undefined, || replaces every falsy value.
const discount = 0;
console.log(discount || 10, discount ?? 10);  // 10 0

// 8. Objects are compared by reference, primitives by value.
const a = { dish: 'dosa' };
const b = { dish: 'dosa' };
console.log(a === b, a === a, JSON.stringify(a) === JSON.stringify(b));
