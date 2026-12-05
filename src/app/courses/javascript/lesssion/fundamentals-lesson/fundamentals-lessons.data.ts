import { JavaScriptLesson } from './fundamentals-lesson.interface';
import { JavaScriptFundamentalsLessonId } from './fundamentals-lesson-id.type';

export const javascriptFundamentalsLessons: Record<JavaScriptFundamentalsLessonId, JavaScriptLesson> = {
  dataTypes: {
    title: 'JavaScript Data Types: Values, Identity, and Safe Decisions',
    subtitle: 'Move from recognizing types to choosing the right representation for real program state.',
    introduction: [
      'A JavaScript program is a conversation between values and operations. Before a value can be stored, compared, transformed, or sent across a network, it helps to know what kind of value it is. A number can be added; a string can be joined; an object can group related facts. JavaScript is dynamically typed, so a variable does not permanently own a type. The value currently held by that variable has a type, and that type determines what operations make sense.',
      'This lesson builds a mental model that is more useful than memorizing a list. We will separate primitive values from objects, inspect values with typeof, understand why arrays are objects, and learn how identity affects equality. The same ideas show up when validating form input, designing API data, and debugging surprising comparisons.'
    ],
    sections: [
      {
        heading: '1. The value carries the type',
        paragraphs: [
          'JavaScript does not ask you to declare that a variable will always contain a number or always contain text. A binding is a named place from which a program can read the current value. Reassignment can give that binding a value of another type. This flexibility is convenient at the edges of a program, but it means a function should make its expectations clear and validate untrusted data before using it.',
          'In the example, the name changes from a string to a number. The variable name itself did not change type; the value it refers to changed. In a larger application, frequently changing the meaning of a binding makes code harder to reason about. Prefer names and functions that make the current role of each value clear.'
        ],
        code: 'let selection = "starter";\nconsole.log(typeof selection); // "string"\n\nselection = 3;\nconsole.log(typeof selection); // "number"\n\nconst price = 19.95;\nconst label = `Price: $${price}`;\nconsole.log(label);',
        output: 'string, then number, then "Price: $19.95".'
      },
      {
        heading: '2. Primitives are values; objects have identity',
        paragraphs: [
          'The primitive types are string, number, bigint, boolean, undefined, symbol, and null. Primitive values are immutable: an operation creates a new value rather than changing the characters inside an existing string or the numeric value itself. If you assign a primitive to another variable, the second binding receives the value. Changing one binding later does not mutate the other.',
          'Objects include ordinary objects, arrays, functions, dates, maps, sets, and many browser objects. An object can hold structured data and can be mutated. When an object is assigned to another variable, the reference is copied. Both variables can then point to the same object. That is why two objects with identical properties are not automatically equal: equality checks whether the references identify the same object, not whether their contents look alike.'
        ],
        diagram: 'primitive assignment                    object assignment\n\nleft ── "red"                         first ──┐\nright ─ "red"  (separate value)               ├── { score: 1 }\n                                              second ─┘ (same object)',
        code: 'let firstCount = 4;\nlet secondCount = firstCount;\nsecondCount += 1;\nconsole.log(firstCount, secondCount); // 4 5\n\nconst firstPlayer = { score: 1 };\nconst secondPlayer = firstPlayer;\nsecondPlayer.score += 1;\nconsole.log(firstPlayer.score); // 2\nconsole.log({ score: 2 } === { score: 2 }); // false\nconsole.log(firstPlayer === secondPlayer); // true',
        note: 'Use structured cloning or deliberate copying when you need an independent object. Assignment alone does not clone an object.'
      },
      {
        heading: '3. Inspect values without over-trusting typeof',
        paragraphs: [
          'typeof is useful when you need a quick answer about a value, but it has historical quirks. It returns "object" for arrays and for null. Use Array.isArray when the distinction matters. To distinguish null, compare directly with null. Functions return "function" even though the language models them as callable objects.',
          'The safest diagnostic is usually a combination of a precise check and a clear expectation. If an API function needs an array of products, Array.isArray(products) answers that question directly. A generic typeof check can tell you something about the category but not whether the contents are valid. Type checks and value validation are different jobs.'
        ],
        code: 'console.log(typeof "hello");       // "string"\nconsole.log(typeof 42);            // "number"\nconsole.log(typeof true);          // "boolean"\nconsole.log(typeof undefined);     // "undefined"\nconsole.log(typeof null);          // "object" (legacy behavior)\nconsole.log(typeof []);            // "object"\nconsole.log(Array.isArray([]));    // true\nconsole.log(typeof (() => {}));    // "function"',
        output: 'Arrays need Array.isArray; typeof null is a long-standing language quirk.'
      },
      {
        heading: '4. Number edge cases and exactness',
        paragraphs: [
          'JavaScript uses the Number type for ordinary integers and decimal values. It is based on floating-point representation, so some decimal fractions cannot be represented exactly in binary. This can make direct equality surprising for calculations involving fractions. For money, store integer minor units such as cents where possible, or use a decimal library when exact decimal arithmetic is a requirement.',
          'NaN is a special Number value that signals a failed numeric calculation. It is unusual because it is not equal to itself. Number.isNaN is the precise check. Infinity can result from values that exceed the range of finite numbers or from division by zero. These are values to account for at application boundaries rather than silently passing into later calculations.'
        ],
        code: 'console.log(0.1 + 0.2); // 0.30000000000000004\nconsole.log(Number.isNaN(Number("not a price"))); // true\nconsole.log(Number.isFinite(25)); // true\nconsole.log(Number.isFinite(Infinity)); // false\n\nconst cents = 1999;\nconst formatted = `$${(cents / 100).toFixed(2)}`;\nconsole.log(formatted); // "$19.99"',
        note: 'Do not use Number.isNaN as a substitute for validating that a value is finite and within the range your domain allows.'
      },
      {
        heading: '5. Build a small validation boundary',
        paragraphs: [
          'A common source of bugs is assuming that values from a form, URL, storage, or network response already have the shape your code expects. Treat these values as input. Check that they are the expected kind of value, then validate the business rules. A value can be a number and still be a negative quantity; a value can be an array and still contain invalid items.',
          'The following example returns a normalized result rather than allowing malformed input to leak through the program. In production code you might return a structured error, use a schema validator, or report the issue to the caller. The principle stays the same: validate once at a boundary, then let the rest of the program work with a well-defined shape.'
        ],
        code: 'function readQuantities(input) {\n  if (!Array.isArray(input)) return [];\n\n  return input\n    .filter(value => typeof value === "number")\n    .filter(value => Number.isFinite(value) && value >= 0);\n}\n\nconsole.log(readQuantities([2, "3", -1, 4.5, NaN])); // [2, 4.5]',
        output: 'Only finite, non-negative numeric values remain.'
      }
    ],
    challenge: 'Write a function that accepts a value from a search box and returns a trimmed, lower-case string. It should return an empty string for null, undefined, or values that are not strings. Then make it ignore a string that contains only spaces.',
    solution: 'function normalizeSearch(value) {\n  if (typeof value !== "string") return "";\n  return value.trim().toLowerCase();\n}\n\nconsole.log(normalizeSearch("  JavaScript  ")); // "javascript"\nconsole.log(normalizeSearch(null)); // ""\nconsole.log(normalizeSearch("   ").length); // 0',
    summary: [
      'Types belong to values, not permanently to variable names.',
      'Primitive assignment copies a value; object assignment copies a reference.',
      'Use Array.isArray and direct null checks where typeof is too broad.',
      'Validate both the type and the domain rules before trusting input.',
      'Floating-point arithmetic and NaN deserve explicit handling.'
    ]
  },
  interaction: {
    title: 'Browser Dialogs: alert, prompt, and confirm',
    subtitle: 'Understand the browser’s simplest input tools, their return values, and when not to use them.',
    introduction: [
      'The browser exposes three built-in dialogs that are handy for small demonstrations: alert displays a message, confirm asks for a yes-or-no decision, and prompt asks for a line of text. They require almost no markup, which makes them useful while learning functions, return values, and type conversion. They are also modal: while a dialog is open, the page behind it cannot be interacted with.',
      'That simplicity comes with limits. Dialogs interrupt the user, offer little control over layout or accessibility, and may be suppressed by browsers. A prompt returns text or null; it does not return a number just because the user typed digits. We will use the dialogs to learn those behavior details, then compare them with the more flexible pattern used in real interfaces: HTML controls plus event listeners.'
    ],
    sections: [
      {
        heading: '1. alert displays a message and returns no useful value',
        paragraphs: [
          'alert(message) converts its argument to text and presents it in a browser-managed dialog. The call pauses ordinary interaction until the user dismisses the dialog. Its return value is undefined, so it should be used for a message rather than as a way to collect a decision.',
          'A beginner sometimes writes const answer = alert("Saved?") and expects answer to describe what the user did. It will not. If the program needs a choice, confirm is the relevant dialog. For production feedback, an inline status message is generally less disruptive and can remain visible without blocking the page.'
        ],
        code: 'const savedMessage = "Draft saved locally.";\nconst result = alert(savedMessage);\nconsole.log(result); // undefined'
      },
      {
        heading: '2. confirm returns a boolean decision',
        paragraphs: [
          'confirm(message) returns true when the user accepts and false when they cancel or dismiss the dialog. That boolean can drive a branch. Use a clear question that explains the consequence: “Discard this draft?” is more useful than “Are you sure?” because the user can connect the choice to an action.',
          'The result is still only a momentary UI choice. It does not save data, protect an operation, or replace authorization checks on a server. A browser dialog can help a user avoid an accidental action, but security decisions must be enforced where the data is controlled.'
        ],
        code: 'const shouldDiscard = confirm("Discard the unsaved draft?");\n\nif (shouldDiscard) {\n  console.log("Draft discarded");\n} else {\n  console.log("Keep editing");\n}',
        diagram: 'confirm(question)\n      │\n      ├── accept ── true  ── run the requested action\n      └── cancel  ── false ── keep the current state'
      },
      {
        heading: '3. prompt returns text, null, or an initial value',
        paragraphs: [
          'prompt(message, defaultValue) returns the text entered by the user. If the user cancels, it returns null. If the dialog is accepted without changing its initial value, the returned text can be an empty string or the provided default, depending on the interaction. This is why prompt results should be checked before conversion.',
          'The distinction between an empty string and null matters. An empty string means the dialog was accepted but no text was entered. Null means the user cancelled. Decide whether those two states have the same meaning in your program before combining them with truthiness or a fallback.'
        ],
        code: 'const rawName = prompt("What name should appear on the badge?");\n\nif (rawName === null) {\n  console.log("The user cancelled");\n} else if (rawName.trim() === "") {\n  console.log("A name is required");\n} else {\n  console.log(`Badge name: ${rawName.trim()}`);\n}',
        note: 'Do not call Number(prompt(...)) before distinguishing cancellation from an empty response.'
      },
      {
        heading: '4. Convert and validate user input in separate steps',
        paragraphs: [
          'A prompt always provides text when accepted. Convert only after checking the cancellation case, and then validate the conversion result. Number("12") produces 12; Number("") produces 0; Number("twelve") produces NaN. If the application should reject a blank response, check for blank text before conversion so it is not mistaken for zero.',
          'This small flow illustrates a broader pattern for all interfaces: capture raw input, normalize it, validate it, then perform the operation. Keeping those steps distinct makes edge cases visible and gives the user a useful message when something is wrong.'
        ],
        code: 'const rawSeats = prompt("How many seats?");\n\nif (rawSeats === null) {\n  console.log("No change made");\n} else if (rawSeats.trim() === "") {\n  console.log("Enter a seat count");\n} else {\n  const seats = Number(rawSeats);\n  if (!Number.isInteger(seats) || seats < 1) {\n    console.log("Enter a positive whole number");\n  } else {\n    console.log(`Reserved ${seats} seats`);\n  }\n}'
      },
      {
        heading: '5. Replace dialogs with semantic page controls',
        paragraphs: [
          'A real application usually uses a labelled input, a button, and a visible result region. The user can review the surrounding context, correct a value, and operate the page with a keyboard or assistive technology. The interface can also show validation beside the field rather than hiding the whole page behind a modal browser window.',
          'For a first browser exercise, wire a button once and read the field when the click occurs. The listener is the handoff between an event and your program. Avoid embedding JavaScript in HTML attributes such as onclick: addEventListener keeps behavior in JavaScript and makes it easier to remove, test, and understand.'
        ],
        code: 'const nameField = document.querySelector("#name");\nconst result = document.querySelector("#result");\nconst saveButton = document.querySelector("#save");\n\nsaveButton.addEventListener("click", () => {\n  const name = nameField.value.trim();\n  result.textContent = name ? `Welcome, ${name}` : "Enter your name";\n});',
        note: 'When adding this example to a page, include a label for the input and make the result region understandable to screen readers.'
      }
    ],
    challenge: 'Model a small booking prompt. Ask whether the user wants a window seat with confirm, then ask for their name with prompt. Handle cancel separately, reject a blank name, and print the final choice only after both inputs are valid.',
    solution: 'const wantsWindow = confirm("Would you like a window seat?");\nconst name = prompt("Name for the booking?");\n\nif (name === null) {\n  console.log("Booking cancelled");\n} else if (name.trim() === "") {\n  console.log("A name is required");\n} else {\n  const seat = wantsWindow ? "window" : "aisle";\n  console.log(`${name.trim()} has an ${seat} seat`);\n}',
    summary: [
      'alert is for a blocking message and returns undefined.',
      'confirm returns a boolean; prompt returns a string or null.',
      'Check cancellation and blank text before converting prompt input.',
      'Dialogs are learning tools; page controls are better for most products.',
      'A confirmation prompt is not a security boundary.'
    ]
  },
  typeConversions: {
    title: 'Type Conversion and Coercion',
    subtitle: 'Make values explicit before calculation, comparison, or display.',
    introduction: [
      'JavaScript sometimes converts values for you. Adding a number to a string can produce text; using a string in a conditional can treat it as true or false. This behavior is called coercion. It is part of the language, not random magic, but implicit conversions can hide assumptions and create bugs at exactly the places where data enters a program.',
      'A reliable developer learns both the conversion rules and how to avoid relying on them accidentally. This lesson separates explicit conversion from implicit coercion, compares Number, String, and Boolean, explores the difference between parseInt and Number, and builds a safe pipeline for form data. The goal is not “convert everything”; it is to preserve meaning.'
    ],
    sections: [
      {
        heading: '1. Conversion can be explicit or implicit',
        paragraphs: [
          'An explicit conversion is visible in the source, such as Number(rawValue). An implicit conversion happens because an operator or language construct requests a different kind of value. The plus operator is especially important: if either primitive operand becomes a string, plus concatenates. Other arithmetic operators generally request numeric values. Relying on these different rules in the same calculation makes the result difficult to predict at a glance.',
          'For example, a price read from an input is text even if it contains digits. Explicitly convert it once, check that the result is finite, and then calculate with a number. This avoids accidentally concatenating a subtotal with a tax string.'
        ],
        code: 'console.log("5" + 2); // "52" (concatenation)\nconsole.log("5" - 2); // 3 (numeric conversion)\n\nconst rawPrice = "12.50";\nconst price = Number(rawPrice);\nconsole.log(price * 2); // 25',
        diagram: 'raw input (string) → explicit conversion → validation → domain operation → formatted output'
      },
      {
        heading: '2. Number, String, and Boolean conversions',
        paragraphs: [
          'Number(value) converts a value using the language’s numeric conversion rules. Numeric strings become numbers, whitespace-only strings become zero, and nonnumeric text becomes NaN. Boolean(value) applies truthiness rules. String(value) creates a textual representation, which is useful for display but may not be a format suitable for persistence or exchange.',
          'Conversion is not validation. Number("0") is a valid numeric value, but it might be invalid for a field that requires a positive quantity. Boolean("false") is true because the string is non-empty. If a text field represents a yes/no answer, parse the allowed words instead of applying Boolean to the raw text.'
        ],
        code: 'console.log(Number("42"));       // 42\nconsole.log(Number("  "));        // 0\nconsole.log(Number("42px"));      // NaN\nconsole.log(Boolean("false"));    // true\nconsole.log(Boolean(""));          // false\nconsole.log(String(42));            // "42"',
        note: 'Never assume that the word "false" becomes false when passed to Boolean. All non-empty strings are truthy.'
      },
      {
        heading: '3. Number and parseInt answer different questions',
        paragraphs: [
          'Number asks whether the complete input can be represented as a number. parseInt reads an integer from the beginning of a string and stops when it reaches a character that cannot belong to that integer. parseFloat behaves similarly for decimal notation. This makes parsing useful for deliberately extracting a numeric prefix, but it can accidentally accept malformed input when the entire string should be valid.',
          'Always pass a radix to parseInt when parsing integer text. A radix of 10 makes the expected base explicit. For strict form validation, Number plus Number.isFinite or a regular expression can be easier to reason about than accepting the first valid prefix.'
        ],
        code: 'console.log(Number("18px"));       // NaN\nconsole.log(Number.parseInt("18px", 10)); // 18\nconsole.log(Number.parseFloat("3.5kg"));  // 3.5\n\nfunction parseWholeNumber(text) {\n  if (!/^\\d+$/.test(text.trim())) return null;\n  const value = Number(text);\n  return Number.isSafeInteger(value) ? value : null;\n}',
        output: 'Number rejects the whole string "18px"; parseInt accepts the numeric prefix 18.'
      },
      {
        heading: '4. Truthiness can simplify conditions, but not erase meaning',
        paragraphs: [
          'Falsy values include false, 0, -0, 0n, an empty string, null, undefined, and NaN. Objects and arrays are truthy, including empty ones. These rules are useful for short conditions, but sometimes a condition needs to distinguish “missing” from “present with zero” or “present with an empty string.” In those cases, compare the exact value rather than using a truthy check.',
          'A common bug is replacing a valid zero with a default. The expression count || 10 chooses 10 when count is zero because zero is falsy. If only nullish values should trigger the fallback, use ?? instead. If an empty string is also invalid, validate that separately.'
        ],
        code: 'const selectedPage = 0;\nconsole.log(selectedPage || 1); // 1\nconsole.log(selectedPage ?? 1); // 0\n\nif (selectedPage === 0) {\n  console.log("The first page is selected");\n}\n\nconsole.log(Boolean([])); // true\nconsole.log(Boolean({})); // true'
      },
      {
        heading: '5. A practical conversion boundary',
        paragraphs: [
          'A robust input pipeline has named stages: capture the original value, trim or normalize it, convert it, and validate the resulting value against the domain. Returning a structured result makes it possible for a caller to distinguish a valid zero from an invalid entry. The code below uses a small object for clarity; a larger application might use a dedicated result type or a validation library.',
          'This separation is especially valuable for money, dates, identifiers, and measurements. A date string is not automatically a valid calendar date; a numeric identifier is not necessarily a quantity; and string conversion can lose formatting such as leading zeroes. Choose conversion rules based on what the value means, not only on what characters it contains.'
        ],
        code: 'function readPositiveQuantity(rawValue) {\n  const text = rawValue.trim();\n  if (text === "") return { ok: false, reason: "required" };\n\n  const value = Number(text);\n  if (!Number.isSafeInteger(value) || value < 1) {\n    return { ok: false, reason: "positive-whole-number-required" };\n  }\n\n  return { ok: true, value };\n}\n\nconsole.log(readPositiveQuantity(" 3 "));\nconsole.log(readPositiveQuantity("3 items"));'
      }
    ],
    challenge: 'Write parsePercent(text). It should accept values such as "12" and "12.5", reject blank text, trailing units such as "12%", NaN, and values outside 0 through 100. Return an object with ok and value or reason fields.',
    solution: 'function parsePercent(text) {\n  const normalized = text.trim();\n  if (normalized === "") return { ok: false, reason: "required" };\n\n  const value = Number(normalized);\n  if (!Number.isFinite(value) || value < 0 || value > 100) {\n    return { ok: false, reason: "out-of-range" };\n  }\n\n  return { ok: true, value };\n}\n\nconsole.log(parsePercent("12.5")); // { ok: true, value: 12.5 }\nconsole.log(parsePercent("12%")); // { ok: false, reason: "out-of-range" }',
    summary: [
      'Make important conversions explicit at the boundary where data enters.',
      'Number converts the full input; parseInt and parseFloat accept numeric prefixes.',
      'Conversion does not establish that a value meets business rules.',
      'Boolean("false") is true because the string is non-empty.',
      'Use ?? when zero and empty string should remain meaningful values.'
    ]
  },
  operators: {
    title: 'JavaScript Operators: Build Expressions You Can Read',
    subtitle: 'Understand precedence, arithmetic, assignment, and the operators used in everyday code.',
    introduction: [
      'An operator takes one or more values and produces a result or changes a binding. The familiar arithmetic symbols are only part of the story: JavaScript also has comparison, logical, assignment, conditional, and bitwise operators. Learning them is less about memorizing every symbol and more about knowing what each expression means, what it returns, and when a longer expression should be split into named steps.',
      'This lesson focuses on the operators that show up in application code. We will distinguish addition from concatenation, use remainder for repeating patterns, understand assignment and increment, read precedence without guesswork, and see why bitwise operators are usually not the right tool for ordinary numeric calculations.'
    ],
    sections: [
      {
        heading: '1. Arithmetic and the difference between + and the rest',
        paragraphs: [
          'Subtraction, multiplication, division, and remainder request numeric operands. Addition can either add numbers or concatenate strings after primitive conversion. That makes + context-sensitive. When both operands are known numbers, it performs arithmetic. When a string participates, the result can become text. Converting input before a calculation is clearer than hoping the operator chooses the intended behavior.',
          'Remainder (%) is often used to group values into cycles. If an index is incremented continually, index % 4 maps it into the repeating range 0, 1, 2, 3. Remainder is not the same as mathematical modulo for negative values, so normalize a negative result if the application depends on a non-negative cycle.'
        ],
        code: 'const subtotal = 18 + 7;\nconst total = subtotal * 1.08;\nconst nextSeat = 17 % 4;\n\nconsole.log(subtotal); // 25\nconsole.log(total);    // 27\nconsole.log(nextSeat); // 1\nconsole.log("Seat " + 3); // "Seat 3"'
      },
      {
        heading: '2. Assignment updates a binding',
        paragraphs: [
          'The equals sign assigns a value; it does not test equality. Compound assignment such as += combines an operation with assignment. It is convenient for counters and accumulators, but remember that for strings, += concatenates. Prefix and postfix increment both add one, but they produce different expression values: prefix returns the updated value, while postfix returns the old value.',
          'Using increment inside a larger expression can make evaluation order difficult to see. In most application code, give each state change its own line. The tiny extra space makes review and debugging easier, especially if the expression has side effects.'
        ],
        code: 'let points = 10;\npoints += 5;\nconsole.log(points); // 15\n\nlet step = 2;\nconst oldStep = step++;\nconsole.log(oldStep, step); // 2 3\n\nconst newStep = ++step;\nconsole.log(newStep, step); // 4 4'
      },
      {
        heading: '3. Precedence and parentheses',
        paragraphs: [
          'When an expression contains several operators, precedence rules determine which operation happens first. Multiplication binds more tightly than addition, so 2 + 3 * 4 evaluates to 14. Parentheses make a desired grouping explicit and can make code easier to read even when they are not strictly required. They are especially helpful around logical conditions and ternary expressions.',
          'Do not try to memorize a large precedence table before writing useful programs. Learn the common cases and use parentheses whenever a reviewer might have to pause. A small function or named intermediate value can be clearer still, because it gives a meaningful name to the calculation.'
        ],
        code: 'const withoutGrouping = 2 + 3 * 4;\nconst withGrouping = (2 + 3) * 4;\n\nconsole.log(withoutGrouping); // 14\nconsole.log(withGrouping);    // 20\n\nconst isEligible = (age >= 18) && (hasInvitation || isStaff);',
        diagram: '2 + 3 * 4\n    └── multiply first: 3 * 4 = 12\n└── then add: 2 + 12 = 14'
      },
      {
        heading: '4. Logical and conditional operators produce values',
        paragraphs: [
          'Logical AND and OR short-circuit: they may return one of their operands without evaluating the expression on the right. This is useful for guarded work and defaults, but it means these operators do not always return a boolean. The conditional operator evaluates one of two expressions based on a condition and is most readable when the alternatives are short.',
          'If a ternary starts nesting, or either branch requires several operations, use if/else. Concision is not the same as clarity. A function should make the choice obvious to the next person who reads it, including your future self.'
        ],
        code: 'const user = { name: "Mina" };\nconst displayName = user && user.name;\nconst greeting = user ? `Hi, ${user.name}` : "Welcome";\n\nconst count = 0;\nconst labelWithOr = count || 10; // 10\nconst labelWithNullish = count ?? 10; // 0'
      },
      {
        heading: '5. Bitwise operators are not ordinary arithmetic',
        paragraphs: [
          'Bitwise operators work on 32-bit integer representations of numbers. They are useful for low-level flags, binary protocols, and specialized algorithms. They are not a shortcut for general integer math: large values can be truncated to 32 bits, and signedness rules can surprise developers who only expect arithmetic.',
          'For everyday code, use Math.floor, Math.trunc, or explicit arithmetic to express numeric intent. If you use bitwise flags, name the flags and document the representation. BigInt has its own bitwise operators, but it cannot be mixed directly with Number values.'
        ],
        code: 'const read = 1;\nconst write = 2;\nconst permissions = read | write;\nconst canWrite = (permissions & write) !== 0;\n\nconsole.log(canWrite); // true\nconsole.log(Math.trunc(4.9)); // 4'
      }
    ],
    challenge: 'Build a cart summary from unitPrice, quantity, and discountPercent. Calculate subtotal, discount amount, and final total. Use parentheses to make the order clear, and format the final amount to two decimal places. Keep calculations separate from formatting.',
    solution: 'const unitPrice = 24.5;\nconst quantity = 3;\nconst discountPercent = 10;\n\nconst subtotal = unitPrice * quantity;\nconst discount = subtotal * (discountPercent / 100);\nconst total = subtotal - discount;\nconst receiptTotal = `$${total.toFixed(2)}`;\n\nconsole.log({ subtotal, discount, receiptTotal });',
    summary: [
      'Addition can add numbers or concatenate strings; other arithmetic operators coerce to numbers.',
      'Compound assignments update the existing binding and can have type-dependent behavior.',
      'Use parentheses or named intermediate values to make precedence obvious.',
      'Logical operators short-circuit and return operands, not necessarily booleans.',
      'Bitwise operations are specialized; prefer arithmetic operators for general calculations.'
    ]
  },
  comparisons: {
    title: 'Comparisons and Equality',
    subtitle: 'Write conditions that compare the values you mean, without hidden coercion.',
    introduction: [
      'Comparisons turn program data into decisions. They answer questions such as whether a score meets a threshold, whether two values represent the same state, or where one item belongs in an ordering. The comparison operator is small, but the assumptions around types, coercion, object identity, and special numeric values can change the result.',
      'In modern application code, strict equality is the normal starting point. This lesson explains why, how relational comparisons work, what NaN and object references do to equality, and how to write stable sorting comparators. We will also see why comparing dates or version strings requires more care than simply using greater-than.'
    ],
    sections: [
      {
        heading: '1. Prefer strict equality for everyday checks',
        paragraphs: [
          'Strict equality (===) compares without converting the operands to a shared type. A number and a numeric string are different values, so 7 === "7" is false. Strict inequality (!==) is its opposite. This behavior helps a condition reveal the data it expects instead of silently accepting a different representation.',
          'Loose equality (==) applies a set of coercion rules before comparison. Those rules have historical reasons, but they can make edge cases hard to predict. A team may define a narrow use for ==, but unless you can explain the conversion it performs, strict equality is a better default. The special case null == undefined is sometimes used intentionally, but an explicit pair of checks is easier for many readers.'
        ],
        code: 'console.log(7 === 7);    // true\nconsole.log(7 === "7");  // false\nconsole.log(7 == "7");   // true (coercion)\nconsole.log(null === undefined); // false\nconsole.log(null == undefined);  // true',
        note: 'If a value arrives from a text input, convert or validate it before comparing it with a number.'
      },
      {
        heading: '2. Relational operators compare numbers or strings',
        paragraphs: [
          'The operators <, <=, >, and >= compare numeric values when the operands are numbers. When both operands are strings, they compare lexicographically by UTF-16 code units, not by human language rules. That is why "12" < "3" is true: the first character "1" comes before "3". It is also why alphabetic sorting can differ from locale-aware sorting.',
          'Normalize values before comparison. Parse numeric strings into numbers. Use Intl.Collator or localeCompare when sorting human language text. For dates, compare timestamps or valid Date objects rather than arbitrary display strings.'
        ],
        code: 'console.log(12 < 3);       // false\nconsole.log("12" < "3");   // true: string comparison\n\nconst scores = [8, 15, 2];\nscores.sort((left, right) => left - right);\nconsole.log(scores); // [2, 8, 15]\n\nconst names = ["Émile", "Ada", "Zoë"];\nnames.sort((a, b) => a.localeCompare(b));'
      },
      {
        heading: '3. NaN and object identity are special cases',
        paragraphs: [
          'NaN is the result of an invalid numeric operation. Every equality comparison with NaN is false, including NaN === NaN. Use Number.isNaN to detect it. If the requirement is that a value be a usable finite number, Number.isFinite is usually a stronger validation because it rejects both NaN and infinities.',
          'Objects compare by identity. Two object literals with the same keys and values are still two separate objects. To compare their content, define what equality means for that domain: perhaps matching IDs, selected fields, or a deliberate deep comparison. Generic deep equality is not always simple because objects can contain cycles, dates, maps, or values whose equality has domain-specific meaning.'
        ],
        code: 'const invalid = Number("not-a-number");\nconsole.log(invalid === invalid); // false\nconsole.log(Number.isNaN(invalid)); // true\n\nconst first = { id: 4, name: "Ada" };\nconst second = { id: 4, name: "Ada" };\nconsole.log(first === second); // false\nconsole.log(first.id === second.id); // true'
      },
      {
        heading: '4. Sorting requires a three-way comparator',
        paragraphs: [
          'Array.prototype.sort expects a comparator that returns a negative number when the first item belongs before the second, zero when they are equal for this ordering, or a positive number when the first belongs after the second. Returning only true or false is a common mistake because sort interprets those values as zero or one rather than as a complete ordering.',
          'The comparator should be consistent. If A is before B and B is before C, the ordering should not claim that C is before A. Inconsistent comparisons can produce confusing results. For text, use localeCompare; for numbers, subtract; for multiple fields, compare the first field and use the next only when the first comparison ties.'
        ],
        code: 'const products = [\n  { name: "Notebook", price: 8 },\n  { name: "Pen", price: 2 },\n  { name: "Folder", price: 2 }\n];\n\nproducts.sort((a, b) => {\n  const priceOrder = a.price - b.price;\n  return priceOrder || a.name.localeCompare(b.name);\n});\n\nconsole.log(products.map(product => product.name));\n// ["Folder", "Pen", "Notebook"]'
      },
      {
        heading: '5. Turn comparisons into named domain questions',
        paragraphs: [
          'A long boolean expression is difficult to inspect when its parts are unnamed. If a comparison expresses a business concept, give that concept a name. A function such as isEligibleForFreeShipping is easier to reuse and review than repeating an assortment of thresholds throughout a checkout flow.',
          'This also gives you a natural place to test boundary cases. If free shipping begins at 50 dollars, check values just below, exactly at, and just above 50. Those are the cases most likely to reveal whether the comparison should be greater than or greater-than-or-equal.'
        ],
        code: 'function isEligibleForFreeShipping(subtotal, region) {\n  const minimum = region === "local" ? 35 : 50;\n  return Number.isFinite(subtotal) && subtotal >= minimum;\n}\n\nconsole.log(isEligibleForFreeShipping(49.99, "remote")); // false\nconsole.log(isEligibleForFreeShipping(50, "remote")); // true'
      }
    ],
    challenge: 'Write a comparator that sorts tasks by priority (higher first), then by dueDate (earlier first), then by title alphabetically. Use valid Date objects and a locale-aware text comparison.',
    solution: 'function compareTasks(a, b) {\n  const priorityOrder = b.priority - a.priority;\n  if (priorityOrder !== 0) return priorityOrder;\n\n  const dateOrder = a.dueDate.getTime() - b.dueDate.getTime();\n  if (dateOrder !== 0) return dateOrder;\n\n  return a.title.localeCompare(b.title);\n}',
    summary: [
      'Use === and !== so comparisons do not silently coerce types.',
      'Relational string comparison is not numeric comparison or locale-aware sorting.',
      'NaN is unequal to itself; use Number.isNaN or Number.isFinite.',
      'Objects compare by identity unless your code defines domain equality.',
      'A sort comparator should consistently return negative, zero, or positive values.'
    ]
  },
  conditionals: {
    title: 'Conditional Branching with if, else, and the Conditional Operator',
    subtitle: 'Translate requirements into branches whose boundaries and fallbacks are easy to verify.',
    introduction: [
      'Programs become useful when they respond differently to different facts. A checkout may accept a discount only when a code is valid; a game may change the next move based on the player’s health; a form may explain which field needs attention. Conditional branching is the language feature that turns those rules into a path through the program.',
      'The important skill is not writing an if statement. It is turning a rule into clear, complete cases. We will examine truthy conditions, else-if ordering, boundary values, guard clauses, nested branches, and the conditional operator. Each example starts with a decision that could appear in a real program and makes its assumptions visible.'
    ],
    sections: [
      {
        heading: '1. if evaluates a condition as truthy or falsy',
        paragraphs: [
          'An if statement evaluates its expression and runs its block when the result is truthy. The condition does not have to be a boolean, though an explicit boolean condition often communicates intent best. For example, if (items.length > 0) says exactly what matters. if (items.length) is shorter, but requires the reader to remember that zero is falsy.',
          'Braces should be used even for a one-line block. They make it obvious which statements belong to the branch and reduce accidental behavior changes when a second statement is added later.'
        ],
        code: 'const cart = ["book", "pen"];\n\nif (cart.length > 0) {\n  console.log(`Ready to check out with ${cart.length} items.`);\n} else {\n  console.log("Add an item before checking out.");\n}'
      },
      {
        heading: '2. Order else-if branches from specific to general',
        paragraphs: [
          'In an if / else-if / else chain, JavaScript checks conditions in order and runs only the first matching branch. That means branch order is part of the program’s meaning. If a broad condition appears before a more specific one, it can make the specific branch unreachable.',
          'For numeric bands, define the boundaries deliberately. Does a score of 80 belong to the “good” group or the “excellent” group? Try values just below, exactly at, and just above each boundary. This simple habit catches off-by-one errors before they reach users.'
        ],
        code: 'function describeScore(score) {\n  if (score < 0 || score > 100) return "invalid";\n  if (score >= 90) return "excellent";\n  if (score >= 75) return "good";\n  if (score >= 50) return "passing";\n  return "keep practicing";\n}\n\nconsole.log(describeScore(90)); // "excellent"\nconsole.log(describeScore(89)); // "good"'
      },
      {
        heading: '3. Guard clauses keep the main path visible',
        paragraphs: [
          'A guard clause handles an invalid or exceptional case early, then lets the normal path continue without another layer of nesting. This is especially helpful in functions that validate several conditions. It lets a reader see the successful case as a straight line rather than searching through nested blocks.',
          'Use early returns when they simplify the story, not as a goal by themselves. If multiple conditions must be evaluated together or an action needs a single cleanup point, another structure may be clearer. The test is whether the function’s normal path is easy to follow.'
        ],
        code: 'function publish(article) {\n  if (!article) return "Article is required";\n  if (article.title.trim() === "") return "A title is required";\n  if (article.status !== "draft") return "Only drafts can be published";\n\n  article.status = "published";\n  return "Published";\n}'
      },
      {
        heading: '4. Avoid conditions that mix several unrelated ideas',
        paragraphs: [
          'A condition can combine comparisons and logical operators, but long boolean expressions are easy to misread. Parenthesize groups that belong together, and consider naming a meaningful concept. If a rule is repeated or has a business name, extract a function such as canAccessReport rather than copying its logic into several places.',
          'Nested if statements are sometimes necessary, but nesting should not be the default response to every decision. Combine conditions when they describe one gate. Use separate branches when each condition leads to a different action. These choices make the structure match the rule instead of merely matching the syntax.'
        ],
        code: 'function canReserve(user, room) {\n  const isSignedIn = user !== null;\n  const hasAccess = user?.role === "member" || user?.role === "staff";\n  const roomIsOpen = room.status === "open";\n\n  return isSignedIn && hasAccess && roomIsOpen;\n}\n\nif (canReserve(user, room)) {\n  reserveRoom(room);\n} else {\n  showReservationMessage();\n}'
      },
      {
        heading: '5. Use the conditional operator for a small choice',
        paragraphs: [
          'The conditional operator has the form condition ? valueWhenTrue : valueWhenFalse. It is an expression, so it produces a value and can be assigned or returned. It is useful when both alternatives are short and closely related. For a multi-step action or nested choice, if/else is easier to scan.',
          'A ternary should not become a puzzle compressed onto one line. If each branch needs explanation, use a normal block. A small amount of vertical space is a good trade for code that a teammate can understand quickly.'
        ],
        code: 'const greeting = isReturningUser ? "Welcome back" : "Welcome";\n\nfunction shippingLabel(isExpress) {\n  return isExpress ? "Arrives tomorrow" : "Standard delivery";\n}'
      }
    ],
    challenge: 'Write chooseShipping(subtotal, isMember). Free shipping applies to members at $40 or more and everyone else at $75 or more. Reject invalid subtotals, then return a short message for each outcome. Test values just below and exactly at both thresholds.',
    solution: 'function chooseShipping(subtotal, isMember) {\n  if (!Number.isFinite(subtotal) || subtotal < 0) {\n    return "Invalid subtotal";\n  }\n\n  const threshold = isMember ? 40 : 75;\n  if (subtotal >= threshold) return "Free shipping";\n  return `Add $${(threshold - subtotal).toFixed(2)} for free shipping`;\n}',
    summary: [
      'A condition runs its branch when its value is truthy.',
      'In an else-if chain, the first matching branch wins.',
      'Test values immediately below, at, and above decision boundaries.',
      'Guard clauses can reduce nesting and expose the normal path.',
      'Use a ternary only when both value alternatives are short and related.'
    ]
  },
  logical: {
    title: 'Logical Operators and Short-Circuit Evaluation',
    subtitle: 'Combine conditions while understanding that && and || return values, not just true or false.',
    introduction: [
      'Logical operators let a program combine facts. A user may need to be signed in and have a particular role; a warning may appear when a field is empty or invalid. JavaScript provides AND (&&), OR (||), and NOT (!), plus nullish coalescing (??), which has its own focused lesson.',
      'The subtle point is that && and || are value selectors. They evaluate operands from left to right and stop as soon as the result is determined. This behavior is called short-circuiting. It is useful for guarded operations, but it can also make code behave unexpectedly if you assume the result is always a boolean. We will practice reading the evaluation order and choosing explicit conditions.'
    ],
    sections: [
      {
        heading: '1. AND requires every condition to pass',
        paragraphs: [
          'A && B evaluates A first. If A is falsy, the expression returns A without evaluating B. If A is truthy, JavaScript evaluates B and returns B. In a condition, that means both sides need to be truthy for the whole expression to take the true branch. Outside a condition, the resulting value may be something other than true or false.',
          'Short-circuiting makes AND useful when the right side should only run if the left side establishes a prerequisite. For example, checking that a value exists before reading a property avoids an error. Optional chaining is often a clearer option when the task is specifically safe property access.'
        ],
        code: 'const account = { active: true, plan: "pro" };\nconst mayExport = account.active && account.plan === "pro";\nconsole.log(mayExport); // true\n\nconst isReady = false;\nconst result = isReady && "Start";\nconsole.log(result); // false, not the boolean expression text'
      },
      {
        heading: '2. OR chooses the first truthy operand',
        paragraphs: [
          'A || B evaluates A first. If A is truthy, JavaScript returns A and skips B. Otherwise it evaluates and returns B. In a condition, this means at least one side needs to be truthy. As a value expression, it is often used to provide a fallback—but that fallback applies to every falsy value, including zero and the empty string.',
          'Do not use OR for a default if zero is a valid value. A page number of zero, a volume set to zero, or an empty but intentional label can be replaced by the fallback. Nullish coalescing is a better fit when only null and undefined mean “not provided.”'
        ],
        code: 'const firstName = "Ari";\nconst greeting = firstName || "Guest";\nconsole.log(greeting); // "Ari"\n\nconst savedVolume = 0;\nconsole.log(savedVolume || 50); // 50\nconsole.log(savedVolume ?? 50); // 0'
      },
      {
        heading: '3. NOT reverses truthiness',
        paragraphs: [
          'The ! operator converts its operand to a boolean and reverses it. Double NOT (!!value) converts a value to its boolean equivalent. It can be useful when an API specifically needs a boolean, but it can conceal what is being tested. Prefer an explicit comparison if the domain question is more specific than “is this truthy?”',
          'For example, !items.length works because zero is falsy, but items.length === 0 states the intention directly. Readability matters most for conditions that control payments, permissions, or data loss.'
        ],
        code: 'console.log(!"");       // true\nconsole.log(!"hello");  // false\nconsole.log(!!"hello"); // true\n\nconst hasItems = items.length > 0;\nif (!hasItems) {\n  showEmptyState();\n}'
      },
      {
        heading: '4. Order checks so prerequisites are clear',
        paragraphs: [
          'Since operands are evaluated left to right, order matters whenever a later operand has a side effect or depends on earlier data. Put cheap, safe checks first when they short-circuit expensive or unsafe work. Avoid calling functions with hidden effects inside a complicated condition; the reader should not have to simulate a chain of calls to know what the branch means.',
          'If a condition becomes a sentence with several “and” and “or” phrases, split it into named boolean values or a function. Parentheses are useful but are not a substitute for a clear model of the rule.'
        ],
        code: 'const hasSession = session !== null;\nconst canRead = hasSession && session.permissions.includes("read");\nconst shouldRefresh = hasSession && session.expiresAt < Date.now();\n\nif (canRead && !shouldRefresh) {\n  loadPrivateReport();\n}'
      },
      {
        heading: '5. Logical operators are control-flow tools',
        paragraphs: [
          'Because of short-circuiting, the right side of an expression may not run at all. That makes expressions like condition && doSomething() possible, but a regular if statement is usually clearer when the purpose is to perform an action. Keep value selection and side effects separate when it helps make the program predictable.',
          'One important syntax restriction is that JavaScript does not allow ?? to be mixed directly with && or || without parentheses. This forces the author to show which fallback rule is intended. Follow that rule rather than adding parentheses mechanically: choose one semantic distinction and express it clearly.'
        ],
        code: 'const hasPermission = user && user.permissions.includes("edit");\n\nif (hasPermission) {\n  enableEditButton();\n}\n\n// Explicit grouping is required when mixing these operators.\nconst label = (customLabel ?? defaultLabel) || "Untitled";'
      }
    ],
    challenge: 'Create canSubmit(form). A form is submittable only when it exists, is not already submitting, has a non-empty trimmed email, and has accepted terms. Write the conditions as named booleans before returning the final result.',
    solution: 'function canSubmit(form) {\n  if (!form) return false;\n\n  const hasEmail = typeof form.email === "string" && form.email.trim() !== "";\n  const isAvailable = form.isSubmitting === false;\n  const acceptedTerms = form.acceptedTerms === true;\n\n  return hasEmail && isAvailable && acceptedTerms;\n}',
    summary: [
      '&& returns the first falsy operand or the last evaluated operand.',
      '|| returns the first truthy operand or the last evaluated operand.',
      'Short-circuiting means the right operand may never run.',
      'Use ?? for defaults that should preserve zero and empty string.',
      'Prefer named conditions and if blocks when side effects are involved.'
    ]
  },
  nullish: {
    title: 'Nullish Coalescing and Optional Chaining',
    subtitle: 'Handle missing data without confusing absence with valid values such as zero or an empty string.',
    introduction: [
      'Many values are optional. A user may not have chosen a nickname; an API response may omit a nested field; a setting may be intentionally set to zero. The challenge is deciding which states mean “use a fallback.” JavaScript’s nullish coalescing operator (??) uses a fallback only for null and undefined. Optional chaining (?.) safely stops a property access or call when the value to its left is nullish.',
      'These operators are helpful, but they do not validate data or make every absent property safe. A missing field can signal a bug, an incomplete response, or an expected optional value. We will make that decision explicit, preserve meaningful falsy values, and avoid chaining our way past a broken data contract.'
    ],
    sections: [
      {
        heading: '1. ?? falls back only for null and undefined',
        paragraphs: [
          'The expression value ?? fallback returns value unless value is null or undefined. Unlike ||, it preserves false, zero, an empty string, and NaN. That makes it a strong choice when the fallback rule is specifically “no value was supplied.” If an empty string should also be treated as missing, combine ?? with deliberate validation rather than switching blindly to ||.',
          'The right-hand expression is lazy: it is evaluated only when the left side is nullish. This is useful when creating a default is expensive or has a side effect, although defaults are usually simplest when they are pure.'
        ],
        code: 'const retryLimit = 0;\nconst enabled = false;\nconst label = "";\n\nconsole.log(retryLimit ?? 3); // 0\nconsole.log(enabled ?? true); // false\nconsole.log(label ?? "Default"); // ""\nconsole.log(null ?? "Default"); // "Default"',
        diagram: 'value ?? fallback\n  │\n  ├── value is null or undefined → evaluate and return fallback\n  └── otherwise                 → return value unchanged'
      },
      {
        heading: '2. Optional chaining stops at a nullish value',
        paragraphs: [
          'Optional chaining can be used for property access, bracket access, and function calls. When the value before ?. is null or undefined, the chain evaluates to undefined instead of throwing a TypeError. This is convenient for genuinely optional relationships such as a user profile with an optional address.',
          'Optional chaining only protects the point where it appears. It does not protect a later unrelated access, and it can hide data problems if used everywhere. A required field should usually be validated and reported rather than quietly replaced with undefined. Use the operator where absence is part of the data model.'
        ],
        code: 'const customer = { profile: { city: "Pune" } };\nconst city = customer.profile?.city;\nconst missingCity = customer.shippingAddress?.city;\n\nconsole.log(city); // "Pune"\nconsole.log(missingCity); // undefined\n\nconst noCustomer = null;\nconsole.log(noCustomer?.profile?.city); // undefined'
      },
      {
        heading: '3. Combine optional chaining and a meaningful fallback',
        paragraphs: [
          'Optional chaining answers “can I safely attempt this access?” Nullish coalescing answers “what should I use if the result is absent?” Together they make a readable expression when the property is truly optional. The fallback should be chosen with the meaning of the value in mind: an absent page size may have a default, while an absent account ID should probably stop the operation.',
          'A fallback can make malformed input look valid. In production systems, consider validating the object once when it arrives, then keep deeper code simpler. Repeated chains such as response?.data?.user?.profile?.name ?? "Guest" are sometimes fine, but may indicate a response contract that deserves a named parser.'
        ],
        code: 'const preferences = { display: { compact: false } };\nconst compactMode = preferences.display?.compact ?? true;\nconst fontSize = preferences.display?.fontSize ?? 16;\n\nconsole.log(compactMode); // false, preserved\nconsole.log(fontSize); // 16, fallback used'
      },
      {
        heading: '4. Optional calls and dynamic properties',
        paragraphs: [
          'Use optional call syntax when a property may or may not contain a function. For example, a library may expose an optional callback. The call is skipped if that method is nullish. This does not protect against a non-function value such as a string; if the data is untrusted, check typeof before calling.',
          'Bracket notation can also be optional when a key is computed. This is useful for reading a property whose name comes from a selection, while still safely handling a missing object. Keep computed keys constrained when they come from users, especially if they are used to access sensitive object properties.'
        ],
        code: 'const hooks = { onSave: message => console.log(message) };\nhooks.onSave?.("Saved");\nhooks.onCancel?.(); // safely skipped\n\nconst settings = null;\nconst key = "theme";\nconsole.log(settings?.[key]); // undefined'
      },
      {
        heading: '5. Know the syntax boundaries',
        paragraphs: [
          'Optional chaining cannot be used as an assignment target. It is a read operation: object?.property = value is invalid because the language cannot decide where a write should go if the object is absent. Check the object before writing. Similarly, ?? cannot be mixed directly with || or && without parentheses; grouping communicates which fallback takes priority.',
          'Do not add optional chaining to a value that is required by the program merely to silence an error. If a required object disappears, fail close to the boundary with a useful message. A clear failure is often safer than a page that renders partly empty and conceals a broken API contract.'
        ],
        code: 'if (settings) {\n  settings.theme = "dark";\n}\n\nconst preferred = (userChoice ?? savedChoice) || "system";'
      }
    ],
    challenge: 'Given config = { audio: { volume: 0, muted: false } }, preserve volume zero and muted false. Use safe access and defaults of 50 and true only when a value is actually missing. Then explain what should happen if config itself is null.',
    solution: 'const volume = config?.audio?.volume ?? 50;\nconst muted = config?.audio?.muted ?? true;\n\nconsole.log(volume); // 0\nconsole.log(muted); // false\n\n// If config is null, the defaults are used.\n// If config is required, validate it before this point instead.',
    summary: [
      '?? falls back only for null and undefined; || falls back for all falsy values.',
      '?. safely reads or calls through a nullish value and returns undefined.',
      'Use these operators for optional data, not to hide broken required contracts.',
      'Validate untrusted data before relying on optional chains.',
      'Use parentheses when combining ?? with logical operators.'
    ]
  },
  loops: {
    title: 'Loops and Iteration',
    subtitle: 'Repeat work safely, choose the right iteration form, and avoid common off-by-one errors.',
    introduction: [
      'A loop runs a block of code repeatedly. It might process every item in a cart, count attempts, or read values until a condition changes. Loops save you from writing the same operation again and again, but repetition also creates failure modes: a condition may never become false, a boundary may skip an item, or a loop may mutate the collection it is traversing.',
      'JavaScript offers several loop forms. The traditional for loop gives precise control over initialization, continuation, and update. while repeats while a condition remains true. for...of visits values from an iterable such as an array or string. for...in visits enumerable property keys and is usually not the right choice for array values. Selecting a loop begins with the shape of the task.'
    ],
    sections: [
      {
        heading: '1. The for loop has three visible stages',
        paragraphs: [
          'A for loop contains initialization, a continuation condition, and an update expression. Initialization runs once. Before each pass, the condition is checked; if it is true, the body runs. After the body, the update runs. This structure is ideal when the number of repetitions or the index progression is known.',
          'The usual array pattern starts at index zero and continues while the index is less than the array length. The less-than check is important: the final valid index is length minus one. A condition that uses <= will try to read one position beyond the end.'
        ],
        code: 'const temperatures = [18, 21, 19];\nlet total = 0;\n\nfor (let index = 0; index < temperatures.length; index += 1) {\n  total += temperatures[index];\n}\n\nconst average = total / temperatures.length;\nconsole.log(average); // 19.333...',
        diagram: 'initialize index = 0\n        ↓\nindex < length? ── no ──> continue after loop\n        │ yes\n        ↓\n      run body\n        ↓\n  index += 1 ────────────┐\n        └──────────────────┘'
      },
      {
        heading: '2. while is for repetition controlled by changing state',
        paragraphs: [
          'A while loop checks its condition before each pass. It is a good fit when you do not know the exact number of iterations ahead of time, such as retrying while attempts remain or processing input until a sentinel value appears. The state that changes must eventually make the condition false.',
          'An accidental infinite loop often happens because the update is missing or affects a different variable than the condition reads. When designing a while loop, write down its progress measure: what becomes closer to stopping on each pass? If there is no clear answer, the loop probably needs a different structure.'
        ],
        code: 'let attempts = 0;\nlet connected = false;\n\nwhile (!connected && attempts < 3) {\n  attempts += 1;\n  connected = tryConnect();\n}\n\nif (!connected) {\n  console.log(`Stopped after ${attempts} attempts`);\n}'
      },
      {
        heading: '3. for...of visits values from an iterable',
        paragraphs: [
          'When the task is “do this for every value,” for...of is usually the clearest loop for arrays, strings, sets, maps, and other iterables. It avoids manual index bookkeeping and communicates that the index is not the point. Use entries() if both the index and value are needed.',
          'A for...of loop does not automatically make values immutable. If the values are objects, the loop variable receives a reference to each object, and mutating its properties changes that object. Choosing const for the loop binding prevents reassignment of the binding; it does not freeze the referenced object.'
        ],
        code: 'const tasks = [\n  { title: "Plan", done: true },\n  { title: "Build", done: false }\n];\n\nfor (const task of tasks) {\n  console.log(task.title, task.done);\n}\n\nfor (const [index, task] of tasks.entries()) {\n  console.log(index, task.title);\n}'
      },
      {
        heading: '4. for...in visits property keys',
        paragraphs: [
          'for...in iterates over enumerable string keys on an object, including inherited enumerable properties. It does not promise the array-value iteration behavior that beginners often expect. For arrays, use for...of, array methods, or an indexed loop. For plain objects, Object.keys, Object.values, or Object.entries make the intended set of own properties explicit.',
          'If you do use for...in on an object, consider whether inherited properties should be excluded. In most application code, Object.entries is simpler because it produces pairs for the object’s own enumerable properties.'
        ],
        code: 'const settings = { theme: "dark", language: "en" };\n\nfor (const [key, value] of Object.entries(settings)) {\n  console.log(`${key}: ${value}`);\n}\n\nfor (const value of ["a", "b", "c"]) {\n  console.log(value);\n}'
      },
      {
        heading: '5. break and continue change the loop path',
        paragraphs: [
          'break exits the nearest loop immediately. continue skips the rest of the current pass and proceeds to the next one. Both can make a search or filter loop more direct, but many continue statements can make the main behavior hard to see. A clear if statement or a built-in array method may be easier to read.',
          'For nested loops, break only exits the innermost loop. If the algorithm needs to stop several levels, move the work into a function and return from it, or use a labeled break only when the label genuinely clarifies the algorithm.'
        ],
        code: 'const values = [4, -1, 8, 0, 5];\nlet firstPositive = null;\n\nfor (const value of values) {\n  if (value === 0) continue;\n  if (value > 0) {\n    firstPositive = value;\n    break;\n  }\n}\n\nconsole.log(firstPositive); // 4'
      },
      {
        heading: '6. Repeated work has a cost',
        paragraphs: [
          'A loop that visits n items once usually does work proportional to n. A nested loop over two arrays can do work proportional to the product of their lengths. This difference matters when collections grow. A straightforward loop is often the right solution for small inputs, but repeated searching inside another loop may suggest a Set or Map for faster lookup.',
          'Measure before optimizing. First ensure the algorithm is correct and the input size justifies a change. Then choose data structures that match the question: Set for membership, Map for key-to-value lookup, and arrays for ordered sequences. Readable code with a clear complexity profile is easier to improve than clever code written without a reason.'
        ],
        code: 'const wantedIds = new Set(["p-2", "p-9"]);\nconst products = [\n  { id: "p-1", name: "Pen" },\n  { id: "p-2", name: "Book" },\n  { id: "p-9", name: "Bag" }\n];\n\nconst wanted = products.filter(product => wantedIds.has(product.id));'
      }
    ],
    challenge: 'Write summarizeReadings(readings), returning { count, min, max, average } for a non-empty array of finite numbers. Do not mutate the array. Return null for invalid or empty input. Solve it once with for...of and consider whether reduce would make the code clearer.',
    solution: 'function summarizeReadings(readings) {\n  if (!Array.isArray(readings) || readings.length === 0) return null;\n  if (!readings.every(Number.isFinite)) return null;\n\n  let min = readings[0];\n  let max = readings[0];\n  let total = 0;\n\n  for (const reading of readings) {\n    if (reading < min) min = reading;\n    if (reading > max) max = reading;\n    total += reading;\n  }\n\n  return { count: readings.length, min, max, average: total / readings.length };\n}',
    summary: [
      'Use for when index control matters, while when repetition depends on changing state, and for...of to visit iterable values.',
      'Use Object.entries for a predictable walk over an object’s own key-value pairs.',
      'Check loop boundaries and make progress toward termination visible.',
      'break exits the nearest loop; continue skips the remainder of its current pass.',
      'Choose data structures based on the repeated operation, then measure before optimizing.'
    ]
  },
  switch: {
    title: 'The switch Statement',
    subtitle: 'Use multi-way branching for exact discrete cases, with deliberate fall-through and a safe default.',
    introduction: [
      'A switch statement compares one expression against a list of case values. It is useful when one value can be one of several known options: a command name, a menu selection, a status code, or a weekday. For a few branches, if/else can be clearer. For a long list of discrete values, switch can make the alternatives easy to scan.',
      'The two details that matter most are strict matching and fall-through. A case is matched using strict equality, and execution continues into the next case unless you break, return, or throw. This behavior is intentional and occasionally useful, but accidental fall-through is a classic bug. We will structure cases so every outcome is explicit.'
    ],
    sections: [
      {
        heading: '1. Cases use strict equality',
        paragraphs: [
          'The switch expression is evaluated once. JavaScript checks each case using strict equality until it finds a match. A numeric case and a string value containing digits are different: case 2 will not match the value "2". Normalize input before the switch if values can arrive in multiple representations.',
          'This makes switch well suited to enums represented by strings, such as "pending", "approved", and "rejected". String cases are readable, and their values can be validated at the boundary before the control flow begins.'
        ],
        code: 'function statusMessage(status) {\n  switch (status) {\n    case "pending":\n      return "Waiting for review";\n    case "approved":\n      return "Ready to continue";\n    case "rejected":\n      return "Please revise and resubmit";\n    default:\n      return "Unknown status";\n  }\n}'
      },
      {
        heading: '2. break prevents accidental fall-through',
        paragraphs: [
          'When a case matches, execution begins at that label and continues through subsequent statements. break exits the switch. A return exits the whole function, so a break is not needed after a return. Missing break statements can cause more than one branch’s statements to run, producing confusing output or repeating a side effect.',
          'Some code intentionally groups several cases together when they share an action. In that case, show the shared behavior clearly. Never rely on accidental fall-through.'
        ],
        code: 'function weekdayKind(day) {\n  switch (day) {\n    case "Saturday":\n    case "Sunday":\n      return "weekend";\n    case "Monday":\n    case "Tuesday":\n    case "Wednesday":\n    case "Thursday":\n    case "Friday":\n      return "weekday";\n    default:\n      return "unknown";\n  }\n}',
        diagram: 'switch(value)\n  ├── matching case → run statements → break / return\n  └── no match      → default branch'
      },
      {
        heading: '3. default makes the unknown case visible',
        paragraphs: [
          'The default branch runs when no case matches. Whether it should show a fallback, return an error, or throw depends on the contract. For user-controlled values, a gentle fallback may be appropriate. For a supposedly exhaustive internal state, throwing can reveal a programming mistake earlier.',
          'A default branch is not a substitute for validation. It makes handling explicit here, while validation communicates which values are allowed throughout the program.'
        ],
        code: 'function runCommand(command) {\n  switch (command) {\n    case "start":\n      return startService();\n    case "stop":\n      return stopService();\n    default:\n      throw new Error(`Unsupported command: ${command}`);\n  }\n}'
      },
      {
        heading: '4. When switch is not the right shape',
        paragraphs: [
          'Switch is best for exact discrete matches. It is less natural for ranges such as “less than 10” or compound rules such as “the user is active and owns this item.” Those are often more clearly represented with if/else. A long switch whose cases only map keys to values may be better represented by an object or Map.',
          'A lookup table separates data from control flow. It can help when adding labels should not require changing a large branch. Use a plain object for a fixed mapping with trusted keys, and be careful when the key comes from an untrusted source.'
        ],
        code: 'const labels = {\n  draft: "Not published",\n  live: "Available now",\n  archived: "No longer active"\n};\n\nfunction labelFor(status) {\n  return Object.hasOwn(labels, status) ? labels[status] : "Unknown";\n}'
      },
      {
        heading: '5. Keep each case small enough to scan',
        paragraphs: [
          'When a case contains many steps, move those steps into a function with a name that explains the operation. The switch then handles selection and the function handles the work. This makes individual behaviors easier to test and reuse.',
          'Avoid case expressions that depend on a reader knowing unusual coercion behavior. Keep the input type stable and case labels obvious. Each entry should read like one choice and one action.'
        ],
        code: 'function handleAction(action, payload) {\n  switch (action) {\n    case "save":\n      return saveDraft(payload);\n    case "publish":\n      return publishArticle(payload);\n    case "preview":\n      return renderPreview(payload);\n    default:\n      return { ok: false, reason: "unsupported-action" };\n  }\n}'
      }
    ],
    challenge: 'Write getTaxRate(region) with a switch. Group two region codes that share a rate, return zero for an exempt region, and throw for an unknown code.',
    solution: 'function getTaxRate(region) {\n  switch (region) {\n    case "north":\n      return 0.08;\n    case "east":\n    case "west":\n      return 0.06;\n    case "exempt":\n      return 0;\n    default:\n      throw new Error(`Unknown region: ${region}`);\n  }\n}',
    summary: [
      'switch compares case values using strict equality.',
      'Use break, return, or throw to prevent unintended fall-through.',
      'Group cases only when they truly share the same behavior.',
      'Add a default branch that reflects the data contract.',
      'Prefer if/else for ranges and lookup tables for simple key-to-value mappings.'
    ]
  },
  functions: {
    title: 'Functions: Inputs, Work, and Results',
    subtitle: 'Design reusable behavior with clear parameters, return values, and boundaries.',
    introduction: [
      'A function packages a behavior behind a name. It can receive values, perform work, and return a result. Functions are the main way JavaScript programs divide a complicated task into pieces that can be understood and reused. A good function has a purpose that can be described in a sentence and a contract that tells a caller what inputs it expects and what result it provides.',
      'JavaScript functions are values: they can be stored in variables, passed to other functions, and returned from functions. That flexibility makes callbacks and higher-order functions possible. Before those advanced patterns, it is worth becoming precise about declarations, parameters, arguments, defaults, return, scope, and side effects.'
    ],
    sections: [
      {
        heading: '1. A declaration names behavior',
        paragraphs: [
          'A function declaration uses the function keyword and a name. It can be called from other code in its scope. A function body runs only when the function is called. Defining a function does not automatically perform its work, which makes declarations useful for describing operations before the code path that invokes them.',
          'Choose a name that starts with an action when possible: calculateTotal, formatDate, or saveDraft. Names like process or handle do not tell a caller what changes or what result to expect. A useful function name is documentation that stays close to the behavior.'
        ],
        code: 'function calculateTotal(unitPrice, quantity) {\n  return unitPrice * quantity;\n}\n\nconst amountDue = calculateTotal(12, 3);\nconsole.log(amountDue); // 36'
      },
      {
        heading: '2. Parameters describe the inputs; arguments are supplied values',
        paragraphs: [
          'The parameter names appear in the function definition. The argument values appear at the call site. This distinction helps when reading code: the function describes its expected slots, and the caller supplies values for those slots. JavaScript does not enforce declared types, so validate input where it enters a function if the function needs a specific shape.',
          'Default parameters apply when an argument is omitted or explicitly undefined. They do not replace null, zero, false, or an empty string. This is usually helpful because a deliberate zero remains zero. If null should also mean “use the default,” handle that rule explicitly.'
        ],
        code: 'function greet(name = "friend") {\n  return `Hello, ${name}`;\n}\n\nconsole.log(greet()); // "Hello, friend"\nconsole.log(greet(undefined)); // "Hello, friend"\nconsole.log(greet("")); // "Hello, "\nconsole.log(greet(null)); // "Hello, null"'
      },
      {
        heading: '3. return sends a result to the caller',
        paragraphs: [
          'return ends the current function immediately and provides a value to the caller. If a function reaches its end without returning, its result is undefined. This distinction matters when a function is used to calculate something: logging a result is not the same as returning it. Logging is an effect for people inspecting a program; returning is how one part of the program communicates with another.',
          'A function can return early from several validation branches. Keep return types conceptually consistent. A function that returns a number on success and an unrelated string on failure forces every caller to guess. A structured result such as { ok, value, error } communicates both the outcome and its meaning.'
        ],
        code: 'function findDiscount(price, rate) {\n  if (!Number.isFinite(price) || price < 0) {\n    return { ok: false, reason: "invalid-price" };\n  }\n  if (!Number.isFinite(rate) || rate < 0 || rate > 1) {\n    return { ok: false, reason: "invalid-rate" };\n  }\n\n  return { ok: true, amount: price * rate };\n}'
      },
      {
        heading: '4. Keep effects and calculations understandable',
        paragraphs: [
          'A pure calculation returns a result based on its inputs and does not change outside state. Pure functions are easy to call repeatedly and easy to test because their behavior does not depend on hidden context. Other functions intentionally have effects: they write to storage, update the page, send a request, or change an object. Both forms are useful; the key is to make effects visible.',
          'A common design is to keep most business rules in small calculations and place effects at the edge. Parse and validate a form, calculate the result, then update the interface or send the request. This separation reduces the number of places where a bug can hide.'
        ],
        code: 'function applyTax(subtotal, rate) {\n  return subtotal * (1 + rate);\n}\n\nfunction showReceipt(subtotal, rate) {\n  const total = applyTax(subtotal, rate);\n  document.querySelector("#receipt").textContent = total.toFixed(2);\n}'
      },
      {
        heading: '5. Functions can accept other functions',
        paragraphs: [
          'A higher-order function accepts a function or returns one. Array methods such as map and filter use callbacks this way. The outer function controls when the callback runs; the callback describes the behavior for each value. This separation lets an API provide the iteration mechanics while the caller provides the task.',
          'Callbacks should be small and focused. If the callback becomes a multi-page function, name it separately. Named functions improve stack traces and make the intent reusable, while short inline callbacks keep one-off transformations compact.'
        ],
        code: 'function formatPrice(price) {\n  return `$${price.toFixed(2)}`;\n}\n\nconst prices = [8, 12.5, 3];\nconst labels = prices.map(formatPrice);\nconsole.log(labels); // ["$8.00", "$12.50", "$3.00"]'
      },
      {
        heading: '6. Scope limits which bindings a function can read',
        paragraphs: [
          'A function can read bindings from the scope where it was defined. Parameters and local variables belong to the function’s own scope. This lexical scoping rule is the basis for closures: an inner function can keep access to variables in an outer function even after the outer call has finished.',
          'Avoid using global variables as hidden inputs. A function that reads a global setting can produce different results depending on when it is called and what other code changed. Pass important inputs explicitly so callers and tests can see the dependencies.'
        ],
        code: 'function makeTaxCalculator(rate) {\n  return function calculate(price) {\n    return price * (1 + rate);\n  };\n}\n\nconst localTax = makeTaxCalculator(0.08);\nconsole.log(localTax(100)); // 108'
      }
    ],
    challenge: 'Write createReceipt(items, taxRate). Each item has name, unitPrice, and quantity. Validate the input, calculate subtotal and total, and return a structured receipt object. Do not log or modify the input array inside the calculation.',
    solution: 'function createReceipt(items, taxRate) {\n  if (!Array.isArray(items) || !Number.isFinite(taxRate) || taxRate < 0) {\n    return { ok: false, reason: "invalid-input" };\n  }\n\n  const subtotal = items.reduce((sum, item) => {\n    return sum + item.unitPrice * item.quantity;\n  }, 0);\n\n  return { ok: true, subtotal, tax: subtotal * taxRate, total: subtotal * (1 + taxRate) };\n}',
    summary: [
      'A function definition describes behavior; calling it runs that behavior.',
      'Parameters are named inputs; arguments are values supplied by a caller.',
      'return communicates a result; console.log only displays one.',
      'Default parameters replace omitted or undefined arguments, not null or zero.',
      'Make dependencies and side effects visible in a function’s design.'
    ]
  },
  expressions: {
    title: 'Expressions and Statements',
    subtitle: 'Tell apart code that produces a value from code that directs what the program does.',
    introduction: [
      'JavaScript source is made of expressions and statements. An expression evaluates to a value: 2 + 3, a function call, an object literal, or a conditional expression. A statement performs an action in the program’s control flow: declaring a variable, branching with if, or repeating work with a loop. Some syntax can be used in more than one way depending on context, but this distinction is a useful compass.',
      'Why learn the distinction? It explains why an expression can be placed after return or inside a function call, while an if statement cannot be used as an argument. It helps you understand arrow functions, assignment, automatic semicolon insertion, and errors from mixing syntax forms. Most importantly, it helps you choose a shape that communicates whether code is calculating a value or performing a sequence of actions.'
    ],
    sections: [
      {
        heading: '1. Expressions produce values',
        paragraphs: [
          'A literal such as 42 or "hello" is an expression. So are arithmetic calculations, comparisons, function calls, and object construction. Expressions can be nested: the result of one expression becomes an input to another. That composition is powerful, but deeply nested expressions can be hard to debug and may hide intermediate decisions.',
          'When a calculation has domain meaning, assign it to a descriptive variable. The variable becomes a small explanation of the expression and gives you a place to inspect its value during debugging.'
        ],
        code: 'const itemPrice = 24;\nconst quantity = 2;\nconst subtotal = itemPrice * quantity; // expression: itemPrice * quantity\nconst isLargeOrder = subtotal >= 40;\nconst label = isLargeOrder ? "bulk" : "standard";'
      },
      {
        heading: '2. Statements organize actions',
        paragraphs: [
          'A variable declaration introduces a binding. An if statement chooses a path. A loop repeats a block. These structures do not generally evaluate to a value that can be passed directly into a function. Their job is to arrange actions over time.',
          'A function body can contain both statements and expressions. The statements decide when work happens; expressions compute the values used by that work. Thinking in those two layers makes unfamiliar code easier to parse.'
        ],
        code: 'let message;\n\nif (isLargeOrder) {\n  message = "Bulk order";\n} else {\n  message = "Standard order";\n}\n\nconsole.log(message);'
      },
      {
        heading: '3. Blocks group statements',
        paragraphs: [
          'A block is a sequence of statements surrounded by braces. Blocks appear after functions, conditionals, loops, and standalone block statements. With let and const, a block also creates a scope: a binding declared inside the block is not visible outside it. This helps prevent temporary names from leaking into the rest of a function.',
          'Braces also show readers where one branch ends and another begins. Omitting them from a one-line if may be legal, but adding a second line later can change which code is conditional. Use braces consistently and keep indentation aligned with the actual structure.'
        ],
        code: 'if (hasPermission) {\n  const report = loadReport();\n  renderReport(report);\n}\n\n// report is scoped to the block above.\n// console.log(report) would cause a ReferenceError here.'
      },
      {
        heading: '4. Arrow functions expect an expression or a block',
        paragraphs: [
          'An arrow function with an expression body returns that expression implicitly. When its body uses braces, it becomes a block body and needs an explicit return to produce a value. This difference causes a common bug in callbacks: adding braces for multiple lines and forgetting to add return.',
          'Object literals also need parentheses when returned from an expression body, because braces by themselves are parsed as a function block. Naming a function or using a block with an explicit return can make a complex transformation clearer.'
        ],
        code: 'const double = value => value * 2;\n\nconst getLabel = value => {\n  const normalized = value.trim();\n  return normalized.toUpperCase();\n};\n\nconst makeUser = name => ({ name, active: true });'
      },
      {
        heading: '5. Semicolons and line breaks',
        paragraphs: [
          'JavaScript automatically inserts semicolons in certain situations, but it does not simply add one at every newline. A line beginning with a bracket or parenthesis can continue the previous expression. A return followed by a line break ends the return statement before the next line, which can produce undefined unexpectedly.',
          'Choose a consistent style and use a formatter. The formatter handles routine punctuation; your responsibility is to avoid ambiguous line breaks and make each expression’s boundaries easy to see.'
        ],
        code: 'function buildMessage() {\n  return {\n    text: "Ready"\n  };\n}\n\nconst message = buildMessage();\nconsole.log(message.text);'
      }
    ],
    challenge: 'Rewrite a nested expression that calculates a discounted, taxed total into named intermediate values. Then write the same selection once with a ternary expression and once with if/else, and choose the version that reads best.',
    solution: 'const subtotal = unitPrice * quantity;\nconst discountAmount = subtotal * discountRate;\nconst discountedSubtotal = subtotal - discountAmount;\nconst taxAmount = discountedSubtotal * taxRate;\nconst total = discountedSubtotal + taxAmount;\n\nlet deliveryLabel;\nif (isExpress) {\n  deliveryLabel = "Express";\n} else {\n  deliveryLabel = "Standard";\n}',
    summary: [
      'Expressions produce values; statements arrange actions and control flow.',
      'Blocks group statements and create scope for let and const.',
      'An arrow expression body returns implicitly; a block body needs return.',
      'Parenthesize an object literal returned from an arrow expression body.',
      'Use formatter rules and clear line boundaries to avoid semicolon surprises.'
    ]
  },
  arrowFunctions: {
    title: 'Arrow Functions: Syntax, Scope, and Appropriate Use',
    subtitle: 'Use concise callbacks confidently while knowing what arrows do not provide.',
    introduction: [
      'Arrow functions are a compact function syntax introduced in modern JavaScript. They are common in callbacks, array transformations, and short functions that capture their surrounding context. The syntax is shorter than a function expression, but an arrow is not merely a shorter spelling for every function: it has no own this, arguments, super, or new.target, and it cannot be used as a constructor.',
      'Choosing between a declaration, a regular function expression, and an arrow should reflect the role of the function. We will compare their forms, understand implicit return, follow lexical this, and identify cases where a regular method or function expression is the better fit.'
    ],
    sections: [
      {
        heading: '1. Read the syntax from parameters to body',
        paragraphs: [
          'The arrow token => separates parameters from the body. One parameter can omit parentheses; zero or multiple parameters need parentheses. A concise body contains one expression whose value is returned automatically. Add braces to create a statement block, and then write return explicitly when the function should produce a result.',
          'As callbacks become longer, a named function can make the transformation easier to identify in stack traces and surrounding code. Concision is useful when it removes noise; it is not a reason to pack unrelated work into a dense line.'
        ],
        code: 'const triple = value => value * 3;\nconst currentUser = () => getSessionUser();\nconst add = (left, right) => left + right;\n\nconst normalize = value => {\n  const trimmed = value.trim();\n  return trimmed.toLowerCase();\n};'
      },
      {
        heading: '2. Braces change the return rule',
        paragraphs: [
          'An expression body returns its result without a return keyword. A block body behaves like a normal function block and returns undefined unless a return statement runs. This means refactoring a one-expression arrow into multiple lines can silently remove its result if return is forgotten.',
          'When an expression body returns an object, wrap the object in parentheses so the braces are treated as an expression rather than as the function body. If the object needs several computed fields, a block with an explicit return is often easier to read.'
        ],
        code: 'const toUpper = text => text.toUpperCase();\n\nconst broken = text => {\n  text.toUpperCase(); // no returned value\n};\n\nconst userSummary = user => ({\n  id: user.id,\n  label: user.name.trim()\n});'
      },
      {
        heading: '3. this is captured from the surrounding scope',
        paragraphs: [
          'A regular function’s this depends on how that function is called. An arrow function does not create its own this; it uses the this value from the surrounding lexical scope. This is useful for callbacks nested inside a class method, because the arrow keeps the instance context without a bind call.',
          'The same behavior makes arrows a poor choice for object methods when the method needs to refer to the object through this. In that case, use method syntax. Choose based on the intended receiver, not a general preference for one syntax.'
        ],
        code: 'const timer = {\n  seconds: 0,\n  start() {\n    setInterval(() => {\n      this.seconds += 1;\n      console.log(this.seconds);\n    }, 1000);\n  }\n};'
      },
      {
        heading: '4. Arrows are values, not constructors',
        paragraphs: [
          'An arrow function cannot be called with new and does not have a prototype property for constructor use. It also has no local arguments object. If a function needs a variable number of arguments, use rest parameters. If it is intended to construct instances, use a class or a regular constructor function.',
          'This is another reason the arrow syntax should not replace every function declaration mechanically. Function declarations are hoisted within their scope and can make named behavior available before its textual definition; arrow expressions are assigned when execution reaches their declaration.'
        ],
        code: 'const sum = (...numbers) => {\n  return numbers.reduce((total, number) => total + number, 0);\n};\n\nconsole.log(sum(2, 3, 4)); // 9\n\n// Arrow functions are not constructors:\n// new sum() would throw a TypeError.'
      },
      {
        heading: '5. Use arrows where their behavior fits',
        paragraphs: [
          'Arrows are especially effective for short callbacks passed to map, filter, sort, and event-related utilities. A regular named function often fits reusable operations, constructors, and methods that rely on dynamic this. Avoid choosing by character count; choose the syntax that makes invocation, context, and return behavior clear.',
          'When a callback needs several steps, extract it. A name such as isCurrentMember communicates more than a multi-clause arrow buried inside filter. This small change improves readability and gives you a unit that can be exercised independently.'
        ],
        code: 'function isAffordable(product, budget) {\n  return product.price <= budget && product.inStock;\n}\n\nconst options = products.filter(product => isAffordable(product, budget));'
      }
    ],
    challenge: 'Refactor a regular function that trims and normalizes a string into an arrow expression. Then create an object method that uses this and a timer callback that needs to preserve the method’s this. Choose arrows only where their lexical this behavior is useful.',
    solution: 'const normalizeName = name => name.trim().toLowerCase();\n\nconst counter = {\n  value: 0,\n  start() {\n    setInterval(() => {\n      this.value += 1;\n    }, 1000);\n  }\n};',
    summary: [
      'Arrow functions use => and may return a single expression implicitly.',
      'A block body requires an explicit return to produce a result.',
      'Arrow functions capture this from their surrounding lexical scope.',
      'Use normal methods when this should refer to the object receiver.',
      'Arrows cannot be constructors and do not have their own arguments object.'
    ]
  },
  specialValues: {
    title: 'Special Values: undefined, null, NaN, Infinity, BigInt, and Symbol',
    subtitle: 'Know the unusual values that explain many JavaScript edge cases and API decisions.',
    introduction: [
      'Most values in an application are ordinary strings, numbers, booleans, arrays, and objects. JavaScript also has a small set of values with special behavior. undefined often represents a missing value; null is commonly used to represent an intentional absence; NaN marks an invalid numeric result; Infinity represents a value beyond the finite Number range; BigInt represents integers larger than Number can safely distinguish; and Symbol creates unique property keys.',
      'These values are not trivia. They affect comparisons, defaults, serialization, arithmetic, and object design. Learning when they appear lets you write boundary checks that are precise rather than defensive in a random way. We will also distinguish an absent object property from a property whose value is undefined, because that difference can matter when data is serialized or inspected.'
    ],
    sections: [
      {
        heading: '1. undefined means a value was not supplied or produced',
        paragraphs: [
          'A variable declared with let but not initialized has the value undefined. A function with no return statement also returns undefined. Reading a missing object property returns undefined. Default parameters are used for omitted or explicitly undefined arguments. These cases often mean the same thing—no value was provided—but not always. An undefined result from a required function can signal a bug.',
          'Use explicit checks when absence matters. The in operator asks whether a property exists somewhere on the object’s prototype chain; Object.hasOwn checks for an own property. Comparing a value to undefined cannot tell you whether the property is absent or explicitly set to undefined.'
        ],
        code: 'const profile = { nickname: undefined };\nconst blank = {};\n\nconsole.log(profile.nickname); // undefined\nconsole.log(blank.nickname); // undefined\nconsole.log(Object.hasOwn(profile, "nickname")); // true\nconsole.log(Object.hasOwn(blank, "nickname")); // false'
      },
      {
        heading: '2. null is an intentional absence',
        paragraphs: [
          'null is a primitive value often used when a program intentionally has no object or result. The language does not automatically produce null as often as it produces undefined, so teams commonly use it as an explicit signal: “this field is known, and it currently has no value.” Consistency matters more than choosing one universal convention.',
          'Check null directly with ===. Remember that typeof null returns "object" for historical reasons. Optional chaining and nullish coalescing both treat null and undefined as nullish, but strict comparisons keep the distinction available when the program needs it.'
        ],
        code: 'let selectedAccount = null;\n\nif (selectedAccount === null) {\n  console.log("Choose an account first");\n}\n\nconsole.log(typeof null); // "object" (legacy behavior)'
      },
      {
        heading: '3. NaN and Infinity deserve explicit checks',
        paragraphs: [
          'NaN is produced by invalid numeric operations such as Number("hello"). It propagates through most arithmetic: NaN plus 1 remains NaN. Since NaN is not equal to itself, use Number.isNaN. Infinity can appear from division by zero or overflow. Number.isFinite is useful when calculations must stay within the finite Number range.',
          'Neither check establishes a business rule by itself. A finite number might still be too large, negative, or outside a valid percentage range. Validate the mathematical category first, then validate the domain.'
        ],
        code: 'const parsed = Number("twelve");\nconsole.log(Number.isNaN(parsed)); // true\n\nconst ratio = 10 / 0;\nconsole.log(ratio); // Infinity\nconsole.log(Number.isFinite(ratio)); // false\n\nconst percentage = 125;\nconst isValidPercent = Number.isFinite(percentage) && percentage <= 100;'
      },
      {
        heading: '4. BigInt represents large whole numbers',
        paragraphs: [
          'Number can exactly represent integers only through Number.MAX_SAFE_INTEGER. BigInt can represent integers with far more digits, which is useful for large counters, cryptographic values, or identifiers that require exact integer arithmetic. A BigInt literal uses an n suffix, and BigInt values cannot be mixed directly with Number values in arithmetic.',
          'BigInt is not a replacement for Number. It cannot represent fractions, and many browser APIs expect Number. Converting a large BigInt to Number can lose precision. Before choosing it, check the interface requirements of the data source and every API that will consume the value.'
        ],
        code: 'const largeCount = 9007199254740993n;\nconst nextCount = largeCount + 1n;\nconsole.log(nextCount); // 9007199254740994n\n\n// Mixing numeric types is an error:\n// console.log(largeCount + 1);\n\nconst approximate = Number(largeCount); // may lose precision'
      },
      {
        heading: '5. Symbol creates unique keys',
        paragraphs: [
          'Calling Symbol creates a unique primitive value, even when two symbols have the same description. Symbols are sometimes used for keys that should not collide with ordinary string property names. They are less common in everyday application code than strings, but understanding them helps when reading built-in APIs and libraries.',
          'A symbol-keyed property is not included by Object.keys or JSON.stringify. Reflect.ownKeys can inspect both string and symbol keys. Symbols are not a security boundary: code with a reference to the symbol can read the property, and reflection can discover symbol keys on an object.'
        ],
        code: 'const internalId = Symbol("id");\nconst record = { name: "Ari", [internalId]: 42 };\n\nconsole.log(record[internalId]); // 42\nconsole.log(Object.keys(record)); // ["name"]\nconsole.log(Reflect.ownKeys(record)); // ["name", Symbol(id)]'
      },
      {
        heading: '6. Serialization changes which values survive',
        paragraphs: [
          'JSON is a data interchange format, not a complete snapshot of every JavaScript value. Object properties with undefined, functions, or symbols are generally omitted when stringified. undefined in an array becomes null. BigInt cannot be serialized by JSON.stringify by default and throws a TypeError. These behaviors can make round-tripped data differ from the original object.',
          'If a value must cross an API boundary, define a serialization format deliberately. Convert BigInt to a string when that is the agreed representation, represent absence consistently, and avoid expecting functions or symbols to survive JSON. Serialization is a transformation with rules, not a transparent copy.'
        ],
        code: 'const payload = {\n  name: "Ari",\n  optional: undefined,\n  values: [undefined, null]\n};\n\nconsole.log(JSON.stringify(payload));\n// {"name":"Ari","values":[null,null]}\n\n// JSON.stringify({ count: 1n }) throws unless you define a conversion.'
      }
    ],
    challenge: 'Write describeNumber(value) to return a different message for non-numbers, NaN, positive or negative Infinity, and finite numbers. Then add a check for a safe integer. Avoid using global isNaN, which performs coercion.',
    solution: 'function describeNumber(value) {\n  if (typeof value !== "number") return "not a number value";\n  if (Number.isNaN(value)) return "invalid numeric result";\n  if (value === Infinity) return "positive infinity";\n  if (value === -Infinity) return "negative infinity";\n  if (Number.isSafeInteger(value)) return "safe integer";\n  return "finite number";\n}',
    summary: [
      'undefined often means no value was supplied; null commonly represents intentional absence.',
      'Object.hasOwn distinguishes an absent property from an own property set to undefined.',
      'Use Number.isNaN and Number.isFinite rather than coercive global checks.',
      'BigInt supports exact large integers but cannot mix directly with Number.',
      'Symbols are unique keys, not a security feature.',
      'JSON serialization omits or transforms several JavaScript values.'
    ]
  }
};
