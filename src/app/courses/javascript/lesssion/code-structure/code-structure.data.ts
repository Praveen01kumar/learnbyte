import { CodeSection } from './code-section.interface';

export const codeStructureContent: CodeSection[] = [
  {
    id: 'Overview_of_JavaScript_Code_Structure',
    title: 'Overview of JavaScript Code Structure',
    items: [
      {
        text: 'JavaScript code consists of statements, which are instructions that the interpreter can execute.'
      },
      {
        text: 'Statements are composed of expressions, variables, functions, and other constructs that perform specific tasks.'
      },
      {
        text: 'Proper indentation, whitespace, and comments are essential components of code structure, aiding in code organization and clarity.'
      }
    ]
  },
  {
    id: 'Statements',
    title: 'Statements',
    items: [
      {
        text: 'In JavaScript, a statement is a command that performs an action or declares a variable.'
      },
      {
        text: 'Common types of statements include variable declarations, control flow statements (e.g., if-else statements, loops), and function declarations.'
      },
      {
        text: 'Each statement typically ends with a semicolon (;), although JavaScript allows for optional semicolons in certain contexts due to automatic semicolon insertion (ASI).',
        code: `let message = "Hello, World!";

if (condition) {
    // Code block executed if condition is true
} else {
    // Code block executed if condition is false
}

function greet(name) {
    return "Hello, " + name + "!";
}`
      }
    ]
  },
  {
    id: 'Whitespace',
    title: 'Whitespace',
    items: [
      {
        text: 'Whitespace refers to spaces, tabs, and line breaks within the code.'
      },
      {
        text: 'While JavaScript ignores whitespace during execution, it plays a crucial role in enhancing code readability.'
      },
      {
        text: 'Consistent indentation helps delineate code blocks and improves visual clarity.'
      },
      {
        text: 'Excessive whitespace should be avoided to prevent code clutter and maintain a clean coding style.',
        code: `function calculateSum(a, b) {
    return a + b;
}

function calculateSum(a, b) {
return a + b;
}`
      }
    ]
  },
  {
    id: 'Comments',
    title: 'Comments',
    items: [
      {
        text: 'Comments are annotations within the code that provide additional context, explanations, or reminders to developers.'
      },
      {
        text: 'JavaScript supports two types of comments: single-line comments and multi-line comments.',
        code: `// Single-line comment
let result = calculateSum(3, 5); // Calculate sum of 3 and 5

/*
 Multi-line comment
 This function returns the sum of two numbers
*/
function calculateSum(a, b) {
    return a + b;
}`
      },
      {
        text: 'Semicolons:',
        children: [
          {
            text: 'In JavaScript, semicolons are used to terminate statements.'
          },
          {
            text: 'While JavaScript allows for automatic semicolon insertion (ASI) in certain cases, it is considered a best practice to include semicolons explicitly to avoid ambiguity and potential errors.'
          },
          {
            text: 'Although ASI can automatically insert semicolons, it is not foolproof and may lead to unexpected behavior, especially when minifying code or working with complex expressions.',
            code: `let greeting = "Hello";
console.log(greeting);`
          },
          {
            text: 'By consistently using semicolons to terminate statements, developers mitigate the risk of syntax errors and improve code clarity.'
          }
        ]
      },
      {
        text: 'Nested Comments are not supported:',
        children: [
          {
            text: 'Unlike some programming languages, JavaScript does not support nested comments.'
          },
          {
            text: 'Attempting to nest comments within one another will result in a syntax error.',
            code: `/* This is a valid multi-line comment */

/* Nested comments are not supported in JavaScript
   /* This will cause a syntax error */
*/`
          },
          {
            text: 'Developers should avoid attempting to nest comments and instead use single-line or multi-line comments as appropriate.'
          }
        ]
      }
    ]
  },
  {
    id: 'Best_Practices_for_Code_Structure',
    title: 'Best Practices for Code Structure',
    items: [
      {
        text: 'Consistently apply indentation and whitespace to improve code readability.'
      },
      {
        text: 'Use descriptive variable and function names to enhance code clarity.'
      },
      {
        text: 'Employ comments judiciously to document complex logic, edge cases, and API usage.'
      },
      {
        text: 'Follow a consistent coding style guide or conventions adopted by the development team or community.'
      }
    ]
  },
  {
    id: 'Conclusion_Code_Structure',
    title: 'Conclusion',
    items: [
      {
        text: 'Understanding and implementing sound code structure practices is essential for writing maintainable and scalable JavaScript code.'
      },
      {
        text: 'By mastering concepts such as statements, whitespace, and comments, developers can craft code that is not only functional but also comprehensible to others.'
      },
      {
        text: 'Embracing best practices in code structuring fosters collaboration, accelerates development cycles, and contributes to the overall quality of software solutions.'
      },
      {
        text: 'In summary, code structure serves as the foundation upon which robust and maintainable JavaScript applications are built.'
      }
    ]
  }
];