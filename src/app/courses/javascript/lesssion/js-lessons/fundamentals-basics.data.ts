import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

export const fundamentalsBasicsLessons: Record<string, JavaScriptLesson> = {
  'hello-world': {
    title: `JavaScript Hello, World: Your First Script in Node.js and the Browser`,
    subtitle: `Print one line of text, then learn exactly how that line gets from your editor to a screen, in a terminal and in a web page.`,
    introduction: [
      `Nearly every programmer starts with the same tiny program: print "Hello, World!" and stop. It looks trivial, and the program is. The value is in everything around it. To see that one line of output you have to save a file, pick a place to run it, and read whatever the machine tells you back. If any step is wrong, you get your first real error message, and learning to read those early saves hours later.`,
      `JavaScript is a little unusual because it runs in two very different homes. A browser loads it from a script tag inside an HTML page, and Node.js runs it straight from a terminal. The program is the same, but the way you start it, and the place where console output shows up, are not. This lesson walks through both, including the script tag attributes (src, type, defer, async) that decide when your code runs in a page.`,
      `We start with the history and the one-line program, take it apart piece by piece, run it in Node, then move to the browser and finish with modern script loading and where the output actually appears.`
    ],
    sections: [
      {
        heading: `1. Why "Hello, World!" exists and where JavaScript runs`,
        paragraphs: [
          `The tradition goes back to the early 1970s. The best-known early version is a short example in Brian Kernighan's 1972 tutorial for the B language, and it spread widely after the 1978 book on C that he co-wrote. Since then almost every language manual has opened with it. The reason is practical: it is the smallest program that proves your whole toolchain works. Editor, file, runtime, output. If those four connect, you can start learning the language itself.`,
          `JavaScript was created at Netscape in 1995 to make web pages react to the user, and for the first fifteen years it lived only inside browsers. In 2009 Node.js took the same language engine outside the browser, which is why you can now write servers, command line tools and build scripts in it. The language itself is standardised as ECMAScript; browsers and Node both implement it and then add their own extras on top (the document object in browsers, the file system module in Node).`,
          `That split matters for your first program, because "run it" means something different in each place. In Node you hand a file to the runtime. In a browser you point an HTML page at the script and open the page.`
        ],
        analogy: `Think of a musical score. The notes on paper are the same whether a school orchestra or a street band plays them, but the hall, the instruments and the audience differ. Your JavaScript file is the score; Node and the browser are two different halls.`,
        code: `// hello.js
console.log("Hello, World!");`,
        output: `Run with Node, the terminal prints exactly: Hello, World! The same line inside a web page prints the text in the browser's developer console instead of on the page.`,
        note: `Hello, World proves the toolchain works. If it does not print, do not move on to variables and loops yet. Fix the setup first.`,
        mistakes: [
          `Skipping the first program because it feels childish, then spending an hour debugging a setup problem that a one-line test would have exposed.`,
          `Expecting console.log to put text on the web page. It writes to the developer console, which is a different place.`
        ],
        subsections: [
          {
            heading: `1.1 The same code, two runtimes`,
            paragraphs: [
              `Core language features such as variables, functions, arrays and promises behave identically in a browser and in Node. What changes is the surrounding environment. A browser gives you window and document so you can touch the page. Node gives you process and require so you can read files and arguments. Code that touches one of those only works in its own home.`,
              `You can test which environment you are in by asking for something only one of them has. The typeof operator is safe for this, because it returns the string "undefined" instead of throwing when a name does not exist.`
            ],
            analogy: `A plumber and an electrician both read the same building blueprint, but the plumber's toolbox only helps with pipes. The blueprint is shared; the tools belong to the trade.`,
            code: `console.log("window:", typeof window);
console.log("process:", typeof process);`,
            output: `In Node the two lines read "window: undefined" and "process: object". Pasted into a browser console, the answers flip: "window: object" and "process: undefined".`,
            note: `When a snippet from a tutorial throws "document is not defined" in your terminal, you ran browser code in Node. Nothing is broken.`
          },
          {
            heading: `1.2 A very short history of the language`,
            paragraphs: [
              `Brendan Eich wrote the first version in about ten days in 1995, first under the names Mocha and LiveScript before it became JavaScript. It has nothing to do with Java beyond a marketing decision made at the time. Standardisation under the name ECMAScript began in 1997. Since 2015 a new edition is published every year, which is why people say ES2015, ES2022 and so on.`,
              `You will mostly meet this history as compatibility notes: a feature "added in ES2020" will not work in a browser from 2017. For new code today, treat yearly editions as additive and check the support tables on MDN when something looks new.`
            ],
            analogy: `A city grows by adding new districts on top of old streets. The old streets never disappear, because people still live on them, so new maps keep showing every layer.`,
            code: `// Features carry the edition in which they landed.
const readingList = ["JavaScript", "TypeScript"];
console.log(readingList.at(-1));        // ES2022
console.log("hello".padStart(8, "."));  // ES2017`,
            output: `Two lines: "TypeScript" (the last element, via at(-1)) and "...hello" (the word padded with dots to width 8).`,
            note: `Old browsers do not understand new syntax at all, they do not just ignore it. A SyntaxError on page load often means "this browser is older than this feature".`
          }
        ]
      },
      {
        heading: `2. Anatomy of the program: console.log and string literals`,
        paragraphs: [
          `The whole program is one statement, and it has a few distinct pieces. The word console is an object the environment provides. The dot reaches for one of its properties. log is a function stored on that object, and the parentheses call it. Inside the parentheses sits the argument, the text in quotes, which is a string literal. The semicolon ends the statement.`,
          `The Console API is not part of the ECMAScript standard itself. It is defined by a separate specification and both browsers and Node implement it, which is why console.log works nearly everywhere JavaScript does. Its job is to give you a debugging output channel that does not change what the user sees.`,
          `When the line executes, the engine evaluates the string, hands it to log, and log writes it, followed by a newline, to the runtime's standard output (a terminal in Node, the developer console in a browser). Nothing else happens, and the function returns undefined.`
        ],
        analogy: `Picture writing a note and dropping it into the office suggestion box. The note is the string, the box is the console, and dropping is the call to log. The customers in the shop never see the box; only the staff do.`,
        code: `// object . method ( argument ) ;
console.log("Hello, World!");

const result = console.log("Does log return anything?");
console.log(result);`,
        output: `Three lines: "Hello, World!", then "Does log return anything?", then "undefined". The call prints text, but its return value is undefined.`,
        note: `JavaScript is case-sensitive. console.log works, Console.log and console.Log do not.`,
        mistakes: [
          `Writing Console.log and getting "ReferenceError: Console is not defined". The name is lowercase.`,
          `Writing console.Log and getting "TypeError: console.Log is not a function". Property names are case-sensitive too.`,
          `Forgetting the closing quote: console.log("Hello) fails with "SyntaxError: Invalid or unexpected token" before any code runs.`,
          `Forgetting a closing parenthesis gives "SyntaxError: missing ) after argument list". The error usually points to the line after the real mistake.`
        ],
        subsections: [
          {
            heading: `2.1 console.log in more detail`,
            paragraphs: [
              `console.log accepts any number of arguments and prints them separated by single spaces. Strings print as plain text, numbers and booleans print as themselves, and objects and arrays are shown in a readable inspected form. That makes it the fastest way to look at a value while you are working.`,
              `It also supports printf-style placeholders: %s for a string, %d for an integer, %f for a float and %o or %O for objects. Most people just use commas or template literals, but you will see placeholders in older code and log libraries.`,
              `The same object has siblings with different meanings: console.error and console.warn write to the error stream (in the browser they get red and yellow styling), and console.info is for informational lines. In Node, error and warn go to stderr, which matters when you redirect output to a file.`
            ],
            analogy: `A shop till prints a receipt line for every item you scan. You do not have to describe the types of the items; the till just prints whatever you pass it, one after another.`,
            code: `console.log("Cart:", "Mia", 3, true, null);
console.log("Cart: %s has %d items, total %f", "Mia", 3, 19.5);
console.log({ item: "pen", qty: 2 }, [1, 2]);
console.error("Payment failed");   // stderr in Node
console.log("Total: " + 3 + 4);    // string concatenation
console.log("Total: " + (3 + 4));  // arithmetic first`,
            output: `Standard output shows: "Cart: Mia 3 true null", "Cart: Mia has 3 items, total 19.5", "{ item: 'pen', qty: 2 } [ 1, 2 ]", "Total: 34" and "Total: 7". The "Payment failed" line goes to the error stream, so a terminal shows it too but redirecting output to a file would leave it out.`,
            note: `The "Total: 34" line is a classic. Once a string is on the left, the plus sign joins text, so 3 and 4 are glued together instead of added.`
          },
          {
            heading: `2.2 String literals`,
            paragraphs: [
              `A string literal is text written directly in your code, wrapped in quotation marks. JavaScript accepts three kinds: single quotes, double quotes and backticks. Single and double quotes behave identically, so pick one style and keep it. Backticks create template literals, which allow variables inside the text through a dollar sign and braces, and let a string span several lines.`,
              `A string can hold letters, digits, symbols, spaces and emoji. To place the quote character that you used to wrap it inside the text, either use a different kind of quote on the outside or put a backslash in front. A backslash also starts special sequences: \\n is a new line, \\t is a tab and \\\\ is one real backslash.`
            ],
            analogy: `Quotation marks work like the cover of a parcel. They mark where the contents start and stop, but the cover itself is not part of what is inside.`,
            code: `const shopName = "Corner Books";
console.log('Welcome to ' + shopName);
console.log("She said, \\"two coffees\\"");
console.log('It\\'s open');
console.log(\`He said "hi" and it's fine\`);
console.log("line one\\nline two");
console.log(\`\${shopName} has \${2 + 3} new titles\`);
console.log("C:\\\\notes\\\\todo.txt");`,
            output: `Eight lines: "Welcome to Corner Books", She said, "two coffees", "It's open", He said "hi" and it's fine, then "line one" and "line two" on separate lines, "Corner Books has 5 new titles" and finally C:\\notes\\todo.txt with single backslashes.`,
            note: `The quotes around a string are not part of the printed output. If you see them in output, you are looking at an inspected value such as an array element, not plain text.`
          },
          {
            heading: `2.3 Reading your first error messages`,
            paragraphs: [
              `Errors come in two flavours that you can tell apart by when they appear. A syntax error means the engine could not even parse the file, so nothing runs at all. A runtime error such as ReferenceError or TypeError happens while the code is executing, after earlier lines have already done their work.`,
              `Both include the name of the problem, a short message, and the file with a line number. Read the first line of the message and the line number before anything else; most beginner problems are a missing quote, a missing bracket or a wrongly cased name.`
            ],
            analogy: `A spelling mistake in a recipe title is caught when someone first reads the page, before any cooking starts. A missing ingredient is only discovered halfway through the cooking. The first is a syntax error, the second a runtime error.`,
            code: `function tryIt(source) {
  try {
    eval(source);
  } catch (error) {
    console.log(error.name + ": " + error.message);
  }
}

tryIt('Console.log("x")');
tryIt('console.Log("x")');
tryIt('console.log("x)');
tryIt('console.log(Hello)');
tryIt('console.log "x"');`,
            output: `The five lines are: "ReferenceError: Console is not defined", "TypeError: console.Log is not a function", "SyntaxError: Invalid or unexpected token", "ReferenceError: Hello is not defined" and "SyntaxError: Unexpected string". Wording can vary a little between engines and Node versions.`,
            note: `eval is used here only to run broken snippets safely inside a try block. Do not use it in real programs.`
          }
        ]
      },
      {
        heading: `3. Running the program with Node.js`,
        paragraphs: [
          `Running a file in Node takes three ingredients: Node installed, a file with the .js extension, and a terminal. The sequence is always the same. Create the file in an editor such as Visual Studio Code, save it, open a terminal in the folder that contains it, then type node followed by the file name.`,
          `Behind the scenes Node reads the file, hands the text to the V8 engine, which parses and runs it, then Node exits on its own once there is nothing left to do. A short script like ours runs and ends in a few milliseconds. A server keeps running because it still has an open connection waiting.`,
          `Check the installation first by running node --version. It prints a version number such as v20.11.0. If the terminal says the command is not found, Node is not installed or is not on your PATH.`
        ],
        analogy: `Node works like a cashier who takes a printed order slip, processes it and goes back to waiting. You give it the file name, and it reads whatever is written there.`,
        code: `// File: hello.js, saved in a folder called first-steps
// Terminal:
//   cd first-steps
//   node hello.js
console.log("Hello, World!");`,
        output: `The terminal prints Hello, World! and returns to the prompt. No browser or HTML is involved at any point.`,
        note: `On Windows, a folder path with spaces needs quotes when you cd into it. The error "Cannot find module" usually means the terminal is in a different folder than the file.`,
        mistakes: [
          `Saving the file as hello.js.txt because the editor hides extensions. Node then reports it cannot find hello.js.`,
          `Running node hello.js while the terminal is in the wrong folder.`,
          `Typing a command like node and then pasting a whole program that has a syntax error and not noticing the REPL is waiting for more lines.`
        ],
        subsections: [
          {
            heading: `3.1 The step-by-step recipe`,
            paragraphs: [
              `Write the steps once and you will repeat them hundreds of times. Open a text editor, create a new file, save it with a .js extension (hello.js is a common choice), type the program, save again, open a terminal, change into the folder with cd, and run node hello.js.`,
              `You can shorten it in two ways. In many editors you can open the folder and use a built-in terminal that starts in the right place. And for a CommonJS file you can leave out the extension, so node hello also works, though writing the extension is clearer.`
            ],
            analogy: `Like posting a letter: write it, put it in an envelope, address it, and drop it in the box. Skip the address and nothing arrives.`,
            code: `// 1. mkdir first-steps && cd first-steps
// 2. create hello.js with the next two lines
const learner = "Asha";
console.log("Hello, " + learner + "!");
// 3. node hello.js`,
            output: `The terminal prints Hello, Asha! once. Change the name in the file, save, and run again to see the new text.`,
            note: `Forgetting to save is the most common reason a change appears to do nothing. Most editors show a dot or an asterisk on unsaved tabs.`
          },
          {
            heading: `3.2 The interactive REPL`,
            paragraphs: [
              `If you type node on its own, with no file name, you enter the REPL (read, evaluate, print, loop). It shows a prompt, runs each line as you type it, and prints the result of the expression. It is handy for trying out a single idea without creating a file.`,
              `Leave it with .exit or by pressing Ctrl+C twice. The REPL prints the value of each expression automatically, which is why you will see undefined after a console.log call: the text goes first, then the return value of the call.`
            ],
            analogy: `A file is a letter you write and post. The REPL is a conversation across a table: you say something, and you get an answer straight away.`,
            code: `// Terminal session (type node, then each line):
// > 2 + 3
// 5
// > console.log("Hello, World!")
// Hello, World!
// undefined
// > .exit
console.log(2 + 3);`,
            output: `Inside the REPL the first answer is 5. The console.log call prints Hello, World! and then the REPL echoes undefined, which is the return value. The final line of the code block, run as a file, prints 5.`,
            note: `The REPL is great for experiments and poor for anything longer than a few lines. Put real code in files.`
          },
          {
            heading: `3.3 When the run fails`,
            paragraphs: [
              `Two failures account for most first-day problems. The first is "node: command not found" (or "'node' is not recognized" on Windows), which means Node is missing or the terminal needs a restart after installation. The second is an error starting with Cannot find module followed by a path. Node resolved the name you typed to a full path and found nothing there.`,
              `Read the path in that message. It shows the folder Node looked in, which immediately tells you whether the terminal is in the wrong directory or the file name has a typo.`
            ],
            analogy: `A courier who says "no one at this address" is telling you the address is wrong. The message printed the address, so you can compare it with the one you meant.`,
            code: `// Terminal: node hello_missing.js
// Error: Cannot find module 'C:\\projects\\first-steps\\hello_missing.js'
//   code: 'MODULE_NOT_FOUND'

try {
  require("./hello_missing.js");
} catch (error) {
  console.log(error.code);
}`,
            output: `The caught error has the code MODULE_NOT_FOUND, so the program prints MODULE_NOT_FOUND. The exact path in the message depends on your machine.`,
            note: `Use the Tab key in the terminal to autocomplete file names. It prevents typos and shows whether the file really exists in this folder.`
          }
        ]
      },
      {
        heading: `4. Running JavaScript in a web page: the script tag`,
        paragraphs: [
          `In a browser, JavaScript is attached to a page with the script element. When the HTML parser reaches the tag, it runs the code inside, or fetches the file named in the src attribute and runs that. A script can sit in the head or in the body, and the position matters because the page below the tag has not been parsed yet when a classic script runs.`,
          `The simplest page is an HTML skeleton with one script tag that logs a message. Save it as index.html, open it in a browser (double-click is enough), open the developer tools, and look at the Console tab.`,
          `Everything in this section uses the classic loading behaviour. The next section shows the modern attributes that change when scripts run.`
        ],
        analogy: `A script tag is like a stage direction written in a play's script. When the reader (the HTML parser) reaches it, the reading stops, the action is performed, and then the reading continues.`,
        code: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>My first page</title>
</head>
<body>
  <h1>Hello, World!</h1>
  <script>
    console.log("Hello from the script tag");
  </script>
</body>
</html>`,
        output: `The browser shows the heading "Hello, World!" on the page. The console message "Hello from the script tag" appears only in the DevTools Console tab, not on the page itself.`,
        note: `A script in the body, placed after the elements it touches, can find those elements. The same script in the head would run before they exist.`,
        mistakes: [
          `Opening the page but never opening DevTools, then concluding that the script did nothing.`,
          `Placing a script that looks up an element in the head, so it runs before the element exists and finds null.`,
          `Writing the script tag as self-closing, <script src="app.js" />. Browsers ignore the slash, treat the tag as unclosed and swallow the rest of the page. Always write the closing tag.`
        ],
        subsections: [
          {
            heading: `4.1 Inline scripts and where to place them`,
            paragraphs: [
              `An inline script puts the code between the opening and closing tags. You can write the tag in the head or in the body, and you can have as many as you like; they run in the order they appear in the document.`,
              `Because a classic script blocks the parser, a big script in the head delays the first paint of the page. The traditional fix is to move scripts to the end of the body. The modern fix is the defer attribute, covered in section 5, which lets you keep the tag in the head without blocking.`
            ],
            analogy: `A restaurant kitchen that stops cooking every time a new order slip arrives, until that slip is fully handled, is slow. A better kitchen takes slips in the background and keeps the main line moving.`,
            code: `<script>
// JavaScript code goes here
</script>

<body>
  <p id="status">Loading...</p>
  <script>
    document.getElementById("status").textContent = "Ready";
  </script>
</body>`,
            output: `The page first has a paragraph reading "Loading...". Because the script comes after the paragraph in the document, it finds it and replaces the text, so the visitor sees "Ready". Moved above the paragraph, the same script would throw a TypeError because getElementById returned null.`,
            note: `Inline scripts are fine for tiny demos. For anything real, use an external file.`
          },
          {
            heading: `4.2 The type attribute`,
            paragraphs: [
              `The type attribute tells the browser what kind of content the tag holds. If you leave it out, or write type="text/javascript", the browser treats the content as a classic script. The text/javascript value is the default and writing it explicitly is no longer needed.`,
              `Two other values matter. type="module" turns the file into an ES module, which supports import and export and is deferred automatically. Any unknown value, such as application/json or a made-up template type, makes the browser skip execution entirely and leave the content as inert data that your own code can read.`
            ],
            analogy: `A label on a parcel says whether it is fragile, perishable or ordinary. The courier handles it accordingly; an unrecognised label means it goes to the side shelf instead of being delivered.`,
            code: `<script>console.log("classic script, default type")</script>
<script type="text/javascript">console.log("same thing, redundant type")</script>
<script type="module">console.log("module script, strict and deferred")</script>
<script type="application/json" id="settings">{ "theme": "dark" }</script>`,
            output: `The console shows three lines: the classic message, the redundant-type message, and the module message (the module line comes last because modules are deferred until the document has been parsed). The JSON tag prints nothing; it is just data that code could read with document.getElementById("settings").textContent.`,
            note: `Older tutorials write type="text/javascript" and even language="javascript". Neither is needed now.`
          },
          {
            heading: `4.3 External scripts with the src attribute`,
            paragraphs: [
              `Real projects keep JavaScript in separate .js files and reference them with src. The file can sit next to the HTML page (src="script.js"), in a subfolder (src="js/app.js"), or on another server by full URL (src="https://example.com/lib.js"). The tag has no content between the opening and closing tags.`,
              `External files have real advantages. The browser can cache them, so the second page of a site does not re-download the code. Several pages can share the same file. Editors can lint and format them properly. And the HTML stays short enough to read.`,
              `One warning about third-party URLs: a script from another site runs with the full power of your page. Load only what you trust, and prefer a copy you host yourself for anything important.`
            ],
            analogy: `Instead of copying a recipe into every cookbook, you write on each page "see recipe card 14 in the box". One card, many readers, and a fix to the card updates every page.`,
            code: `<!-- page: index.html -->
<script src="script.js"></script>
<script src="js/cart.js"></script>
<script src="https://example.com/shared/analytics.js"></script>

// file: script.js
console.log("Hello from an external file");`,
            output: `The browser downloads script.js, runs it, and the Console tab shows "Hello from an external file". If the path is wrong, the Network tab shows a 404 for the file and the console reports a failed load.`,
            note: `Paths are relative to the HTML page. A file that works in the folder you test in can fail after you move the page.`
          },
          {
            heading: `4.4 When src is set, the inline content is ignored`,
            paragraphs: [
              `A single script element can have either a src attribute or inline code, but not both doing anything. If src is present, the browser fetches that file and ignores whatever you wrote between the tags. The inline text is not an error, it is simply dead text, and it can mislead whoever reads the page later.`,
              `If you really want both an external library and some code of your own, use two separate script tags. The first loads the file, the second runs your code afterwards.`
            ],
            analogy: `If a letter says "see the attached document" and you also write a note in the margin, the reader follows the attachment. The margin note is ignored by the system that processes it.`,
            code: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>External Script Example</title>
  <!-- The text inside is ignored because src is set -->
  <script src="script.js">
    console.log("This line never runs");
  </script>
</head>
<body>
  <h1>Hello, World!</h1>
  <!-- A separate tag, no src, so this one runs -->
  <script>
    console.log("This is inline JavaScript code.");
  </script>
</body>
</html>`,
            output: `The console shows the output of script.js first (for example "Hello from an external file"), then "This is inline JavaScript code." The message "This line never runs" is never printed.`,
            note: `Treat a tag with both src and content as a bug. Remove the content so the next reader is not confused.`
          },
          {
            heading: `4.5 The noscript fallback`,
            paragraphs: [
              `Some visitors have scripting turned off, or a script fails to load. The noscript element lets you show a message or fallback markup that appears only when JavaScript is not running. When scripting is on, the browser ignores its content.`,
              `It is a small courtesy for pages that depend heavily on JavaScript, and it is also what some crawlers and tools read. Keep the message short and useful.`
            ],
            analogy: `A shop with an electronic door has a paper sign saying "ring the bell if the door does not open". Most people never see the sign, but when it matters, it matters a lot.`,
            code: `<body>
  <div id="app">Loading the booking calendar...</div>
  <noscript>
    Please turn on JavaScript to use the booking calendar.
  </noscript>
  <script src="calendar.js"></script>
</body>`,
            output: `With JavaScript enabled, only the calendar area is shown and the noscript text stays hidden. With scripting disabled in the browser settings, the visitor sees the "Please turn on JavaScript" line.`,
            note: `Content that is essential for reading the page should be in the HTML itself, not only produced by a script.`
          }
        ]
      },
      {
        heading: `5. Modern markup: separation, defer, async and modules`,
        paragraphs: [
          `Today's practice is to keep HTML for structure, CSS for appearance and JavaScript for behaviour, each in its own file. This is the "separation of concerns" idea, and its benefits are practical: smaller files to read, cache-friendly downloads, and the ability to change one layer without touching the others.`,
          `The classic script tag has one big cost. It blocks the HTML parser while it downloads and runs. Three features fix that in different ways: the defer attribute, the async attribute and type="module". The first two only make sense on tags with a src, and understanding all three is among the most useful things you can learn about script tags.`,
          `In the simplest summary, defer keeps the order and waits for the whole document, async runs as soon as it is ready in any order, and module is deferred by default and brings imports with it.`
        ],
        analogy: `Think of a conference organiser setting up a room. Classic scripts are staff who stop all work until their delivery has been unpacked. Deferred scripts wait outside and enter in a queue once the room is ready. Async scripts walk in the moment they arrive.`,
        code: `<head>
  <meta charset="UTF-8">
  <title>Loading strategies</title>
  <link rel="stylesheet" href="styles.css">
  <script src="app.js" defer></script>
</head>
<body>
  <h1>Library</h1>
  <ul id="books"></ul>
</body>`,
        output: `The browser downloads app.js while it keeps parsing the page. When the whole document has been parsed, app.js runs, so it can safely find the ul element even though the tag sits in the head.`,
        note: `The defer attribute has no effect on inline scripts without a src. It only applies to external scripts.`,
        mistakes: [
          `Adding defer to an inline script and expecting it to wait. It is ignored.`,
          `Using async for two scripts where the second needs the first. Async scripts run in whatever order they finish downloading.`,
          `Loading an ES module from a file:// page and seeing a CORS error in the console. Modules need to be served over http, so use a local dev server.`
        ],
        subsections: [
          {
            heading: `5.1 Separating HTML and JavaScript`,
            paragraphs: [
              `Moving code into files is the first step. A page that mixes markup with onclick attributes and long inline scripts is hard to test and hard to change. Instead, give elements an id or class in the HTML and attach behaviour from the script file using addEventListener.`,
              `The result is boring in a good way. Designers edit the HTML, developers edit the JavaScript, and neither breaks the other by accident.`
            ],
            analogy: `A well-run office has a floor plan, a staff roster and a procedures manual as three separate documents. Moving a desk does not require rewriting the manual.`,
            code: `// index.html contains: <button id="greet">Greet</button>
//                      <script src="app.js" defer></script>

// app.js
const greetButton = document.getElementById("greet");
greetButton.addEventListener("click", () => {
  console.log("Hello, World!");
});`,
            output: `Nothing prints on page load. Each time the visitor clicks the button, the console receives one "Hello, World!" line.`,
            note: `Inline handlers such as onclick work but mix behaviour into markup. Prefer addEventListener in a script file.`
          },
          {
            heading: `5.2 defer: run after the document is parsed`,
            paragraphs: [
              `A script with defer is downloaded in parallel with parsing and executed once the document is fully parsed, just before the DOMContentLoaded event. Deferred scripts run in the order they appear, so you can depend on a library loaded first.`,
              `This makes defer the best default for scripts that touch the page. It gives the speed of an early download with the safety of a late run.`
            ],
            analogy: `Take a group of workers who all arrive early and wait in the lobby. When the building is open, they go in one by one, in the order on the list.`,
            code: `<script src="vendor.js" defer></script>
<script src="main.js" defer></script>

// vendor.js
window.shopConfig = { currency: "INR" };

// main.js
console.log("Currency:", window.shopConfig.currency);`,
            output: `The console prints "Currency: INR". Because both files are deferred, vendor.js is guaranteed to run first, even if main.js downloads faster.`,
            note: `If you need to be sure the whole page has loaded, a deferred script is the right tool. You rarely need a DOMContentLoaded listener inside one.`
          },
          {
            heading: `5.3 async: run as soon as it is ready`,
            paragraphs: [
              `A script with async downloads in parallel and runs the moment it finishes, pausing the parser only for the time it executes. It does not wait for the document and does not preserve order. Two async scripts may run in either order depending on network luck.`,
              `That suits independent scripts that do not touch the rest of your code: analytics, ads or a widget that sets itself up. It does not suit anything that depends on another script or on the DOM being complete.`
            ],
            analogy: `Couriers dropping off parcels at a front desk. Whoever gets there first hands over their parcel, no matter what the order list says.`,
            code: `<script src="analytics.js" async></script>

// analytics.js
console.log("analytics started");`,
            output: `The line "analytics started" appears at some point during page load, possibly before or after the page content has finished appearing. Running the page twice can give different relative timing against other scripts.`,
            note: `Do not combine async and defer on the same tag expecting both. In modern browsers async wins when both are present.`
          },
          {
            heading: `5.4 type="module"`,
            paragraphs: [
              `A module script is treated as an ES module. It can use import and export, has its own scope so top-level variables do not become globals, runs in strict mode automatically, and is deferred by default without any extra attribute. Each module file is fetched once, even if several files import it.`,
              `Module scripts are loaded with CORS rules, so they need to be served over http or https. Opening the page straight from the disk usually produces a CORS error.`
            ],
            analogy: `Each module is like a workshop with its own door. Tools stay inside unless the workshop deliberately puts them on the shared bench with export.`,
            code: `<script type="module" src="main.js"></script>

// price.js
export const taxRate = 0.18;

// main.js
import { taxRate } from "./price.js";
console.log("GST rate:", taxRate * 100 + "%");`,
            output: `The console prints "GST rate: 18%". The variable taxRate is not available on window, because modules do not create globals.`,
            note: `If you need to support very old browsers, module scripts can be paired with a nomodule fallback. For most sites today this is not necessary.`
          }
        ]
      },
      {
        heading: `6. Where the output appears: DevTools, the page and the terminal`,
        paragraphs: [
          `The word "output" has several meanings in JavaScript. console.log writes to a developer-facing channel. Text meant for the visitor has to be put into the page, for example by setting the textContent of an element. Which one you use depends on who should read it.`,
          `In a browser, open DevTools with F12, or Ctrl+Shift+J (Cmd+Option+J on a Mac) for Chrome's console directly. The Console tab lists messages from console.log with the originating file and line number on the right, and it also shows uncaught errors in red.`,
          `In Node there is no page. Everything printed lands in the terminal, and there is no separate developer tool to open.`
        ],
        analogy: `A restaurant has a kitchen log for staff and a menu board for customers. Writing a note in the kitchen log does not change what appears on the board.`,
        code: `// Browser only: visitor-facing output
document.body.textContent = "Hello, World!";

// Developer-facing output works in both places
console.log("Hello, World!");`,
        output: `In a browser the page body is replaced by the text "Hello, World!" and the console also receives the same line. In Node, the first statement would throw "ReferenceError: document is not defined", so run only the console.log line there.`,
        note: `Leave DevTools open while you build a page. An error that is not visible is the hardest kind to fix.`,
        mistakes: [
          `Using alert() for debugging. It stops the page, cannot show objects well and annoys everyone, including you.`,
          `Using document.write after the page has loaded. It replaces the entire document and is discouraged in modern code.`,
          `Leaving console.log calls with private data in production code. Anyone can open the console.`
        ],
        subsections: [
          {
            heading: `6.1 The browser developer console`,
            paragraphs: [
              `The Console tab is both a log viewer and a small REPL. You can type an expression at the prompt at the bottom and see its result, the same way you would in Node. Errors from your page show up here with a clickable link to the source line.`,
              `Objects are shown collapsed. Click the arrow to expand them. Many consoles also let you filter by level so you can show only errors or only warnings.`
            ],
            analogy: `A car's dashboard shows the speed, fuel and warning lights while you drive. You do not have to stop the car to look at it.`,
            code: `// Try this in the console prompt (Chrome, Firefox, Edge):
console.log("Hello, World!");
console.warn("This is a warning");
console.error("This is an error");
console.log({ student: "Ravi", marks: [78, 91] });`,
            output: `Four entries appear: a plain message, a yellow warning, a red error, and an expandable object. The same four calls in Node print text lines to the terminal, with the warning and error going to the error stream.`,
            note: `A red error with a file and line link on the right is your starting point for most debugging. Click it to jump to the code.`
          },
          {
            heading: `6.2 Putting text on the page itself`,
            paragraphs: [
              `When the visitor should see a message, change the page content. Find an element with document.getElementById or document.querySelector and set its textContent. textContent treats the value as plain text, which is the safe choice when any part of it comes from user input.`,
              `The alert function shows a modal dialog and the prompt function asks a question. Both block the page until dismissed. They are fine for a first experiment, but not for real interfaces.`
            ],
            analogy: `Writing on the whiteboard in the shop window is what a customer sees. Leaving a note in the back office is for staff.`,
            code: `// index.html contains: <p id="greeting"></p>
const greeting = document.querySelector("#greeting");
greeting.textContent = "Hello, World!";

// alert("Hello, World!");  // a popup; blocks the page until closed`,
            output: `The empty paragraph now contains the visible text "Hello, World!". The commented alert line, if you removed the slashes, would show a popup with the same words.`,
            note: `Use textContent for text and reserve innerHTML for trusted markup only, to avoid injecting scripts by accident.`
          }
        ]
      }
    ],
    challenge: `Build a tiny greeting program in two forms. First, write greet.js that logs "Hello, <your name>!" and a second line showing today's year using new Date().getFullYear(), and run it with Node. Second, create index.html that loads the same file with a deferred external script, and also prints the greeting into a paragraph on the page. Open DevTools and confirm both the console line and the visible text appear.`,
    solution: `// greet.js
const learnerName = "Meera";
const year = new Date().getFullYear();

console.log("Hello, " + learnerName + "!");
console.log("It is " + year + ".");

// Browser-only part: skipped automatically when Node runs the file
if (typeof document !== "undefined") {
  document.querySelector("#greeting").textContent = "Hello, " + learnerName + "!";
}

// index.html
// <p id="greeting"></p>
// <script src="greet.js" defer></script>`,
    summary: [
      `Hello, World is the smallest program that proves your editor, file, runtime and output all work together.`,
      `console.log is a method of the console object, called with a string literal; it prints to a developer-facing channel and returns undefined.`,
      `Node runs a file with node file.js. The browser runs code from a script tag, either inline or with a src attribute, and if src is set the inline content is ignored.`,
      `The type attribute defaults to classic JavaScript; type="module" gives you imports and deferred loading, and unknown types are treated as data.`,
      `Use defer for scripts that need the page, async for independent scripts, and always write the closing script tag.`,
      `Console output shows in DevTools in a browser and in the terminal in Node; visible text must be written into the page.`
    ],
    reviewQuestions: [
      {
        question: `What does console.log("Hello, World!") return, and where does its output go?`,
        answer: `It returns undefined. The text goes to the console: the terminal when running in Node, the DevTools Console tab in a browser.`
      },
      {
        question: `What happens to code written between <script src="a.js"> and </script>?`,
        answer: `The browser ignores it because src is set. Use a second script tag if you need inline code too.`
      },
      {
        question: `What is the difference between defer and async?`,
        answer: `Deferred scripts download in parallel and run in document order after parsing finishes. Async scripts run as soon as they have downloaded, in any order, and may run before parsing ends.`
      },
      {
        question: `Why does opening a page that loads a module script from a file:// address often fail?`,
        answer: `Module scripts are fetched with CORS rules, and the browser treats a local file as an origin that cannot be fetched this way. Serve the folder through a small local web server instead.`
      }
    ],
    metaTitle: `JavaScript Hello World: Script Tag and Node | Learnbyte`,
    metaDescription: `Write your first JavaScript program, run it in Node.js and in a web page with script tags, src, defer, async and modules, and see where console output goes.`,
    keywords: [
      `javascript hello world`,
      `first javascript program`,
      `console.log`,
      `script tag`,
      `defer async script`,
      `run javascript in node`
    ],
    level: `beginner`,
    readTime: 18,
    prerequisites: [
      `A text editor such as Visual Studio Code`,
      `Node.js installed (check with node --version)`,
      `A modern browser with developer tools`
    ],
    commonMistakes: [
      `Saving the file with a hidden .txt extension or in a different folder from the terminal.`,
      `Using the wrong case: Console.log or console.Log.`,
      `Expecting console.log to show text on the page.`,
      `Putting inline code inside a script tag that also has a src attribute.`,
      `Writing a self-closing script tag and losing the rest of the page.`,
      `Running browser code (document, window) in Node, or Node code (require, process) in a browser.`
    ],
    bestPractices: [
      `Keep JavaScript in external files and reference them with src.`,
      `Use defer for page scripts, so tags can live in the head without blocking rendering.`,
      `Omit the redundant type="text/javascript" attribute.`,
      `Keep DevTools open while you build, and read the first line of any error before the rest.`,
      `Do not leave debugging output in production code.`
    ],
    miniProject: {
      title: `A greeting card that works in Node and in the browser`,
      description: [
        `Write one file, card.js, that builds a greeting for several people. The same file must run in Node (printing to the terminal) and in a browser (printing to the console and writing into the page if an element with the id "cards" exists).`,
        `The code checks which environment it is in with typeof, so it never touches document when run by Node. Then load it from an HTML page with a deferred script tag and compare the two outputs.`
      ],
      code: `// card.js
const guests = ["Asha", "Dev", "Meera"];

function buildGreeting(name, index) {
  return (index + 1) + ". Hello, " + name + "! Welcome to the workshop.";
}

const lines = guests.map(buildGreeting);

for (const line of lines) {
  console.log(line);
}

if (typeof document !== "undefined") {
  const target = document.getElementById("cards");
  if (target) {
    target.textContent = lines.join(" | ");
  }
}

// index.html:
// <p id="cards"></p>
// <script src="card.js" defer></script>`,
      output: `Node prints three lines: "1. Hello, Asha! Welcome to the workshop.", then the same for Dev (2) and Meera (3). In the browser the console shows the same three lines, and the paragraph with the id "cards" displays all three greetings separated by vertical bars.`
    },
    faq: [
      {
        question: `Do I need to install anything to run JavaScript?`,
        answer: `Not for the browser. Any modern browser already runs it, and you can type code straight into the DevTools console. For running files from a terminal, install Node.js.`
      },
      {
        question: `Why does my console.log show nothing on the web page?`,
        answer: `console.log writes to the developer console, not to the page. Open DevTools and select the Console tab, or set the textContent of an element if the visitor should read the text.`
      },
      {
        question: `Should the script tag go in the head or at the end of the body?`,
        answer: `Either works if you use defer in the head, which is the modern recommendation. Without defer, put it at the end of the body so the page content exists when the script runs.`
      },
      {
        question: `Is JavaScript the same as Java?`,
        answer: `No. They are different languages with different designs. The similar name was a marketing decision made in 1995.`
      }
    ],
    furtherReading: [
      { label: `MDN: What is JavaScript?`, url: `https://developer.mozilla.org/en-US/docs/Learn/JavaScript/First_steps/What_is_JavaScript` },
      { label: `MDN: console.log`, url: `https://developer.mozilla.org/en-US/docs/Web/API/console/log_static` },
      { label: `MDN: the script element`, url: `https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script` },
      { label: `MDN: the noscript element`, url: `https://developer.mozilla.org/en-US/docs/Web/HTML/Element/noscript` },
      { label: `Node.js: getting started`, url: `https://nodejs.org/en/learn/getting-started/introduction-to-nodejs` },
      { label: `ECMAScript specification`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Code structure: statements, semicolons and comments`, path: `/javascript/v1/fundamentals/code-structure` },
      { label: `Modern mode: use strict`, path: `/javascript/v1/fundamentals/modern-mode` },
      { label: `Variables`, path: `/javascript/v1/fundamentals/variables` },
      { label: `Data types`, path: `/javascript/v1/fundamentals/data-types` }
    ]
  },
  'code-structure': {
    title: `JavaScript Code Structure: Statements, Semicolons, Whitespace and Comments`,
    subtitle: `The building blocks every JavaScript file is made of, and the small formatting habits that keep a file readable six months later.`,
    introduction: [
      `Before you learn loops, functions or objects, you need to know how a JavaScript file is put together: what counts as one instruction, where an instruction ends, what the engine ignores, and how you leave notes for the next reader. These rules look dull, but they explain a whole family of confusing bugs, such as a function that returns undefined for no visible reason, or a line that crashes because of the line above it.`,
      `This lesson covers the structure of JavaScript code: statements and expressions, semicolons and automatic semicolon insertion, whitespace and indentation, comments, names, and a sensible way to lay out a file. Along the way you will see the real error messages that bad structure produces, so you can recognise them when they show up in your own work.`,
      `Every example here runs in Node.js as written. Where the browser would behave differently, we say so.`
    ],
    sections: [
      {
        heading: `1. Statements: the instructions JavaScript runs`,
        paragraphs: [
          `A JavaScript program is a list of statements, and the engine runs them one after another from top to bottom. A statement is a complete instruction: declare a variable, call a function, make a decision, repeat something. Each statement does one job, and the sequence of those jobs is your program.`,
          `Statements come in a handful of families. Declarations create names (let, const, var, function, class). Expression statements run an expression for its effect, such as a function call or an assignment. Control flow statements choose or repeat work (if, switch, for, while, try). And a block, written with curly braces, groups several statements so they can be treated as one.`,
          `Statements are built from expressions. An expression is a piece of code that produces a value, like 2 + 3 or greet("Asha"). That difference is useful to keep in mind: wherever the language wants a value, you must write an expression, and an if statement is not one.`
        ],
        analogy: `A recipe is a list of steps: chop the onions, heat the oil, add the spice. Each step is a statement. The thing you chop, "two onions", is like an expression: it stands for something you use inside a step.`,
        code: `const condition = true;
let message = "Hello, World!";

if (condition) {
  console.log("block for true runs");
} else {
  console.log("block for false runs");
}

function greet(name) {
  return "Hello, " + name + "!";
}

console.log(message);
console.log(greet("Asha"));`,
        output: `Three lines print: "block for true runs", "Hello, World!" and "Hello, Asha!". Change condition to false and the first line becomes "block for false runs".`,
        note: `An if statement does not produce a value, a function call does. This is why you cannot write if inside an argument list.`,
        mistakes: [
          `Assuming each line is automatically a separate statement. A statement can span several lines, and a line can hold several statements.`,
          `Expecting code after a thrown error to keep running. The first uncaught error stops the program at that statement.`
        ],
        subsections: [
          {
            heading: `1.1 Expressions inside statements`,
            paragraphs: [
              `Anything that yields a value is an expression: literals, variables, arithmetic, function calls, comparisons. You can put one wherever a value is expected, including inside another expression. Parentheses help you group them.`,
              `The conditional operator (condition ? a : b) is the expression form of an if/else. When you need a decision to produce a value, such as picking a label to print, use it. When you need to run different statements, use if.`
            ],
            analogy: `A sentence is built from words. The statement is the whole sentence, and each expression is a phrase that has meaning on its own, like "the red notebook".`,
            code: `const score = 72;
const label = score >= 50 ? "pass" : "fail";
console.log(label);

try {
  eval("console.log(if (true) { 1 })");
} catch (error) {
  console.log(error.name + ": " + error.message);
}`,
            output: `The first line prints "pass". The second line prints "SyntaxError: Unexpected token 'if'" because a statement cannot sit where a value is expected.`,
            note: `The eval call is only here to show the error without stopping the file. A real SyntaxError in a file stops the whole file before it runs.`
          },
          {
            heading: `1.2 Blocks and the empty statement`,
            paragraphs: [
              `Curly braces group statements into a block. Blocks follow if, else, for, while and function, and you can write a bare block on its own. Variables declared with let and const inside a block are visible only in that block.`,
              `A lone semicolon is a valid statement too: the empty statement. It does nothing, and that is exactly why a stray semicolon after an if condition is dangerous. The if controls the empty statement, and the braces that follow become an ordinary block that always runs.`
            ],
            analogy: `A folder on your desk holds related papers together. Papers in a folder are handled as one item, and what you put inside a folder is not visible from the folders next to it.`,
            code: `const stock = 0;

if (stock > 0); {
  console.log("Dispatching order");
}

{
  let note = "block scoped";
  console.log(note);
}
console.log(typeof note);`,
            output: `"Dispatching order" prints even though stock is 0, because the semicolon ended the if. Then "block scoped" prints, and "undefined" follows because note does not exist outside its block.`,
            note: `ESLint's curly rule, which demands braces after every if, exposes this mistake straight away. That is one good reason to run a linter.`
          },
          {
            heading: `1.3 Execution order and hoisted declarations`,
            paragraphs: [
              `Statements run in the order they appear, with one exception worth knowing now. Function declarations are processed before the rest of their scope runs, so you can call a function on a line above its definition. This is called hoisting.`,
              `Do not lean on this too much. Reading top to bottom is easier when helpers are defined before they are used, or at least grouped together in one predictable place.`
            ],
            analogy: `Think of a theatre programme. The performance runs in the order listed, but the cast list is printed at the front, so you can look up any actor before they appear.`,
            code: `console.log("1: start");
console.log("2: total is", totalWithTip(100));

function totalWithTip(amount) {
  return amount + amount / 10;
}

console.log("3: end");`,
            output: `Three lines: "1: start", "2: total is 110" and "3: end". The call works above the declaration because declarations are hoisted.`,
            note: `Only function declarations behave this way. A function stored in a const is not usable before that line runs.`
          }
        ]
      },
      {
        heading: `2. Semicolons and automatic semicolon insertion`,
        paragraphs: [
          `A semicolon marks the end of a statement. Two statements on one line need a semicolon between them. At the end of a line, though, JavaScript will usually add the semicolon for you. The mechanism is called automatic semicolon insertion, or ASI, and it is defined precisely in the language specification.`,
          `ASI works on the token stream. When the parser meets a token that is not allowed by the grammar, and a line break sits between it and the previous token, it inserts a semicolon there and carries on. It also inserts one before a closing brace and at the end of the file. It does not insert one if the next line can legally continue the current statement, which is the root of most surprises.`,
          `There is a second kind of rule: a few statements are restricted, meaning a line break right after the keyword always ends the statement. These are return, break, continue, throw, and the postfix ++ and -- operators.`
        ],
        analogy: `Imagine reading a long text with no full stops where a helpful proofreader adds a full stop at the end of a line only if the next line could not possibly continue the sentence. Most of the time the proofreader is right. Now and then the next line happens to look like a continuation, and the proofreader leaves it alone.`,
        code: `const first = 1
const second = 2
console.log(first + second)

function bad() {
  return
    42;
}
function good() {
  return (
    42
  );
}
console.log(bad(), good());`,
        output: `The first call prints 3, even though the first three lines have no semicolons. The last line prints "undefined 42": bad returns undefined because a semicolon is inserted right after return, while good returns 42 because the opening parenthesis keeps the expression on the same statement.`,
        note: `The line break after return is the single most famous ASI trap. Always begin the returned value on the same line as the return keyword.`,
        mistakes: [
          `Starting the returned object or expression on the line after return.`,
          `Relying on ASI in a file where a line begins with an opening parenthesis, bracket, template literal, plus, minus or slash.`,
          `Assuming throw followed by a line break is fine. It is a SyntaxError: "Illegal newline after throw".`
        ],
        subsections: [
          {
            heading: `2.1 What a semicolon actually ends`,
            paragraphs: [
              `A semicolon ends one statement, not one line. You can put several statements on a single line if you separate them, and you can split a single statement across many lines for readability, as long as the break falls where a semicolon cannot have been inserted.`,
              `Long expressions are usually broken after an operator or inside brackets, so that the line obviously continues. A line that ends with +, a comma or an open parenthesis clearly is not finished yet.`
            ],
            analogy: `Cashiers at a till call "next!" at the end of each customer, not at the end of each item. The semicolon is the "next!", and one customer's items can cover many scanned lines.`,
            code: `let a = 1; let b = 2; console.log(a + b);

const total =
  10 +
  20 +
  30;
console.log(total);`,
            output: `The first line prints 3, from three statements sharing one line. The second prints 60 from one statement that spans four lines.`,
            note: `Break lines after an operator, not before it, if you rely on ASI. A line that starts with + or - can join the previous statement.`
          },
          {
            heading: `2.2 The rules ASI follows`,
            paragraphs: [
              `In plain terms there are three situations. First, when the parser hits a token it cannot accept and there is a line break before it, a semicolon is inserted before that token. Second, a semicolon is inserted when the parser reaches the closing brace of a block or the end of the input. Third, the restricted statements mentioned earlier: a line break after return, break, continue or throw (and before a postfix ++ or --) always ends the statement.`,
              `Notice what is missing. There is no rule "insert a semicolon at every line break". A line break is only a hint that is used when the grammar would otherwise fail.`
            ],
            analogy: `A road sign saying "give way" is only used when the junction would be dangerous. The proofreader adds a full stop only at the places where the sentence would otherwise be impossible to read.`,
            code: `function describe(item) {
  if (item.stock > 0) { return "in stock" }
  return "sold out"
}

const mug = { stock: 0 }
console.log(describe(mug))

try {
  eval("throw\\nnew Error('x')");
} catch (error) {
  console.log(error.name + ": " + error.message);
}`,
            output: `Two lines: "sold out" (the missing semicolons before the closing brace and at the end of the line are inserted), and "SyntaxError: Illegal newline after throw".`,
            note: `You can write a whole program without semicolons and never be bitten, if you know the few lines that need a defensive semicolon. That is the next subsection.`
          },
          {
            heading: `2.3 Lines that start with ( [ or a backtick`,
            paragraphs: [
              `The dangerous cases are lines that begin with a token which could legally continue the previous line. An opening parenthesis looks like a function call on the previous expression. An opening bracket looks like a property lookup. A template literal looks like a tagged template. A leading plus, minus or slash looks like a binary operator.`,
              `In all of those cases the parser does not insert a semicolon, because joining the lines is valid grammar. The result is a runtime error, or worse, silently different behaviour. A defensive leading semicolon, or simply ending every statement with one, removes the problem.`
            ],
            analogy: `If you write "Call Dad" on one line and "(and tell him the news)" on the next, a reader will happily join them into one sentence. Writing the full stop yourself leaves no doubt.`,
            code: `const wrong = "const price = 5\\nconst tax = price\\n(function () { return 1 })()";
const right = "const price = 5\\nconst tax = price\\n;(function () { return 1 })()\\ntax";

try {
  eval(wrong);
} catch (error) {
  console.log(error.name + ": " + error.message);
}
console.log(eval(right));

try {
  eval("const text = 'x'\\n\`y\`");
} catch (error) {
  console.log(error.name + ": " + error.message);
}`,
            output: `Three lines: "TypeError: price is not a function" (the code was read as price(function ...)()), then 5 for the version with the leading semicolon, and finally 'TypeError: "x" is not a function' because the template literal was treated as a tagged template on the string.`,
            note: `Strings on their own lines, joined by newlines and evaluated with eval, show what the file would look like. The same thing happens when two files with no semicolons are concatenated into one bundle.`
          },
          {
            heading: `2.4 Semicolons or not: choosing a style`,
            paragraphs: [
              `Both styles are valid and both produce identical programs. The semicolon style is the common default and the safer one for beginners, because you do not have to remember a list of exceptions. The no-semicolon style is used by some teams and relies on a formatter and a lint rule to insert the defensive semicolons.`,
              `One sometimes-repeated claim needs a correction. Minifiers are not confused by ASI; they parse the code the same way the browser does. The real risk is human: joining files, copy-pasting snippets or reordering lines can change which line comes after which.`
            ],
            analogy: `Some offices sign every page of a contract, some sign only the last page. Both work, but the one that signs every page cannot be invalidated by a lost sheet.`,
            code: `// Style A: explicit semicolons
const units = 3;
const unitPrice = 40;
console.log(units * unitPrice);

// Style B: no semicolons (same program, same result)
const quantity = 3
const rate = 40
console.log(quantity * rate)`,
            output: `Both styles print 120. The program does not change; only the typing does.`,
            note: `Pick one style, write it into your formatter config, and let the tool apply it. Mixing styles in one file is the worst option.`
          }
        ]
      },
      {
        heading: `3. Whitespace and indentation`,
        paragraphs: [
          `Whitespace means spaces, tabs and line breaks. For the engine, most of it is invisible: it only matters where two tokens would otherwise run together into one, or inside a string, where every character counts. For people, whitespace is the main thing that makes a file easy or hard to read.`,
          `Consistent indentation shows where blocks start and end. When a reader can see the structure from the shape of the code, they can understand a function without parsing every bracket.`,
          `Because the engine does not care, the choices are about convention: how many spaces per level, where braces go, how long a line can be. The right answer is whatever your team's formatter produces.`
        ],
        analogy: `The spaces between words in a sentence make it readable, and the paragraph breaks make a page scannable. Without them, the text is still the same letters, but nobody wants to read it.`,
        code: `function calculateSumCramped(a,b){
return a+b;
}

function calculateSum(a, b) {
  return a + b;
}

console.log(calculateSumCramped(3,4), calculateSum(3, 4));`,
        output: `Both calls return 7, so the output is "7 7". The two functions are identical to the engine; only the second is pleasant to read.`,
        note: `A function that is "just a few lines" gets long quickly. Formatting habits are easiest when they are automatic from day one.`,
        mistakes: [
          `Mixing tabs and spaces in the same file so that indentation looks right in one editor and wrong in another.`,
          `Hand-formatting code instead of letting a formatter do it, then arguing about it in code reviews.`,
          `Cramming several statements onto one line to look clever.`
        ],
        subsections: [
          {
            heading: `3.1 Where whitespace is ignored and where it is required`,
            paragraphs: [
              `The engine splits your source into tokens: names, keywords, numbers, strings and punctuation. Whitespace between tokens is skipped. But if removing the space would merge two tokens into one, the space is required: let x is not letx, and typeof value is not typeofvalue.`,
              `Inside a string, whitespace is data and is kept exactly. Spaces matter for a few operator combinations as well: a + +b and a++ + b mean different things from what the characters look like when squashed together.`
            ],
            analogy: `In a postcode, the space is optional on a machine reader but a missing digit changes the place completely. The reader cares about the tokens, not the gaps, until two tokens would merge.`,
            code: `function add(a,b){return a+b}console.log(add(2,3))

let x = 5, y = 3;
console.log(x+ +y);
console.log(x - -y);
console.log("  keep   inner   spaces  ".length);

try {
  eval("typeofx");
} catch (error) {
  console.log(error.name + ": " + error.message);
}`,
            output: `Output lines: 5 (the compact function call works because the closing brace of a declaration ends it), 8, 8, 25 (the string keeps all its spaces), and "ReferenceError: typeofx is not defined" because typeofx is read as one unknown name.`,
            note: `Minifiers remove all optional whitespace. That is fine for shipping, and it is why you never edit minified code by hand.`
          },
          {
            heading: `3.2 Indentation, braces and line length`,
            paragraphs: [
              `Most JavaScript projects indent with two or four spaces per level. What matters is that every level uses the same amount and that a closing brace lines up with the start of the statement it closes. Code that is nested more than three or four levels deep is usually a hint to extract a function.`,
              `Keep lines short enough to read without sideways scrolling; 80 to 100 characters is a common limit. Put blank lines between logical groups, in the same way you break up paragraphs.`
            ],
            analogy: `A table of contents uses indentation to show that a section belongs to a chapter. Remove the indentation and you have a flat list with no hierarchy.`,
            code: `const order = { id: 7, items: [{ name: "pen", qty: 2, price: 15 }, { name: "ink", qty: 1, price: 90 }] };

// Hard to scan: nesting and logic jammed together
function totalCramped(o){let t=0;for(const i of o.items){if(i.qty>0){t+=i.qty*i.price}}return t}

// Same logic, readable
function orderTotal(order) {
  let total = 0;

  for (const item of order.items) {
    if (item.qty > 0) {
      total += item.qty * item.price;
    }
  }

  return total;
}

console.log(totalCramped(order), orderTotal(order));`,
            output: `Both functions return 120, so the output is "120 120". The first one is correct and unreadable; the second says the same thing in a way you can check at a glance.`,
            note: `When a reviewer asks "what does this do?", the formatting is usually the problem rather than the logic.`
          },
          {
            heading: `3.3 Let a formatter do the work`,
            paragraphs: [
              `A formatter such as Prettier rewrites your file into a single consistent style when you save it. That ends discussions about quotes, indentation and line breaks, because there is no choice left to argue about. The editor setting "format on save" takes a minute to switch on.`,
              `An .editorconfig file covers the basics (indentation, line endings, final newline) across different editors. Line endings are worth a mention: Windows uses CRLF and Linux and macOS use LF. The JavaScript engine treats both as line terminators, but mixed endings make version control diffs noisy.`
            ],
            analogy: `A shared style sheet for a magazine means every writer's article looks like it belongs in the same issue, whatever the writer's own habits.`,
            code: `// prettier.config.js
const config = {
  semi: true,
  singleQuote: false,
  tabWidth: 2,
  printWidth: 80
};

console.log(config.tabWidth, config.printWidth);
module.exports = config;`,
            output: `The file prints "2 80" when run, and exports the options so the formatter can read them.`,
            note: `Commit the formatter config to the repository, so every contributor formats the same way.`
          }
        ]
      },
      {
        heading: `4. Comments`,
        paragraphs: [
          `A comment is text that the engine skips completely. It exists for the next person who reads the code, who is quite often you in six months. JavaScript has two forms: a single-line comment that starts with two slashes and runs to the end of the line, and a multi-line comment that starts with slash-star and ends with star-slash.`,
          `Good comments explain things the code cannot say on its own: why a decision was made, what a strange constant stands for, what the caller must not do. Bad comments repeat the code in English, and they go out of date because nobody updates them when the code changes.`,
          `A comment can appear anywhere whitespace can, including at the end of a code line.`
        ],
        analogy: `A comment is a sticky note on a recipe: "use half the sugar, the oven runs hot". It tells you things the ingredient list cannot.`,
        code: `// Single-line comment
let result = calculateSum(3, 5); // Calculate sum of 3 and 5

/*
 Multi-line comment
 This function returns the sum of two numbers
*/
function calculateSum(a, b) {
  return a + b;
}

console.log(result);`,
        output: `The program prints 8. The three comments are ignored, and result is computed because function declarations are hoisted.`,
        note: `Everything inside a comment is ignored, including code. This is a handy way to switch a line off temporarily.`,
        mistakes: [
          `Writing comments that restate the code, such as "increment i" above i++.`,
          `Leaving big blocks of commented-out code in the file. Version control already remembers old code.`,
          `Updating the code but not the comment next to it, so the comment now lies.`
        ],
        subsections: [
          {
            heading: `4.1 Single-line and multi-line comments`,
            paragraphs: [
              `Use the single-line form for short remarks and the block form for longer explanations or to disable a section. The block form can sit in the middle of a line, which is occasionally used for argument labels.`,
              `A single-line comment ends at the line break, so it can contain anything, including slash-star sequences. A block comment ends at the first star-slash it meets, which matters in the next subsection.`
            ],
            analogy: `A margin note covers a line or two. A text box on the page holds a longer explanation. Both are ignored by the person who only reads the main text.`,
            code: `const price = 250; // price in rupees
const discount = /* percent */ 20;

// Temporarily switch a line off:
// console.log("debug: price is", price);

console.log(price - (price * discount) / 100);`,
            output: `The program prints 200. The commented-out debug line does not run.`,
            note: `A few editors and Prettier keep line comments at the end of lines aligned. You do not need to do it by hand.`
          },
          {
            heading: `4.2 Nested comments are not supported`,
            paragraphs: [
              `Some languages let block comments nest. JavaScript does not. The first star-slash always closes the comment, whatever else came inside. Anything left after it is read as code, and it usually is not valid code.`,
              `The practical rule: do not put block comments inside block comments. To comment out a region that already has a block comment, put a double slash at the start of every line instead, which any editor can do with one shortcut.`
            ],
            analogy: `Imagine a quotation inside a quotation using the same type of quote marks. The reader stops at the first closing mark and gets confused by whatever follows.`,
            code: `const broken = "/* outer\\n/* inner */\\n*/";

try {
  eval(broken);
} catch (error) {
  console.log(error.name + ": " + error.message);
}

/* A block comment can hold // line-comment text safely
   and several lines, all in one go. */
const kept = "after the comment";
console.log(kept);`,
            output: `First "SyntaxError: Unexpected token '*'" (the first star-slash ended the comment, so the last star-slash is stray code), then "after the comment".`,
            note: `The stray star-slash is the error. The inner slash-star was only part of the comment text and was never seen as a comment start.`
          },
          {
            heading: `4.3 Comments that earn their place`,
            paragraphs: [
              `A good comment answers "why", not "what". If you feel the need to explain what a line does, first try renaming a variable or extracting a function with a name that says it. Reserve comments for reasons, warnings, links to a bug or specification, and TODO or FIXME markers.`,
              `Documentation comments, written in JSDoc style with the block form and a double star, describe a function's parameters and return value. Editors read them to show hints, and TypeScript can use them to check plain JavaScript.`
            ],
            analogy: `A road sign saying "Speed limit 30" is obvious. A sign saying "Sharp bend, school ahead" tells you why and what to watch for. Write the second kind.`,
            code: `let count = 0; // set count to zero   <- noise, adds nothing
count = count + 1; // add one to count   <- noise

// The supplier rounds every price up to the next multiple of 5,
// so we copy that rule here, or invoices will never match.
function roundSupplierPrice(price) {
  return Math.ceil(price / 5) * 5;
}

/**
 * @param {number} price Original price
 * @param {number} percent Discount from 0 to 100
 * @returns {number} Price after discount
 */
function applyDiscount(price, percent) {
  return price - (price * percent) / 100;
}

console.log(roundSupplierPrice(212), applyDiscount(250, 20));`,
            output: `It prints "215 200". The first number is 212 rounded up to the next multiple of five, the second is 250 after a 20 percent discount.`,
            note: `A comment that says "TODO" should carry a name or a ticket number, or nobody will ever act on it.`
          },
          {
            heading: `4.4 Special comments that tools understand`,
            paragraphs: [
              `Some comments have a meaning outside the language. A first line that begins with #! (a hashbang) lets Unix-like systems run the file directly with the interpreter named after it, and Node accepts such a line. A comment such as // @ts-check asks the TypeScript checker to inspect a plain JavaScript file. Linters read directives like eslint-disable-next-line, and a trailing //# sourceMappingURL comment links a built file back to its source.`,
              `They are still comments to the engine, so you cannot break the program with them, but deleting one can change what your tools do.`
            ],
            analogy: `A "fragile" sticker on a parcel does not change the contents. It changes how the courier handles it.`,
            code: `#!/usr/bin/env node
// @ts-check

console.log("this file has a hashbang and a tool comment");`,
            output: `Node runs the file normally and prints "this file has a hashbang and a tool comment". The hashbang line must be the very first line of the file.`,
            note: `A hashbang anywhere other than the first line is a SyntaxError.`
          }
        ]
      },
      {
        heading: `5. Names, keywords and case sensitivity`,
        paragraphs: [
          `Every variable, function and property you create has a name, formally an identifier. JavaScript identifiers can contain letters (including non-English letters), digits, the underscore and the dollar sign, but they cannot start with a digit. They are case-sensitive, so total, Total and TOTAL are three different names.`,
          `Keywords such as if, class, const and return are reserved. You cannot use them as variable names, and the engine reports a syntax error if you try. Some other words (let, static, yield and a few more) are reserved only in strict mode, which the modern-mode lesson covers.`,
          `Good names carry most of the documentation. A reader should be able to guess what a variable holds without looking up its definition.`
        ],
        analogy: `Labels on jars in a pantry. "Flour" and "flour" would be different labels in a strict system, and a jar labelled "stuff" helps nobody.`,
        code: `const itemCount = 3;
const item_count = 4;
const ItemCount = 5;
const $price = 6;
const _hidden = 7;
const café = 8;

console.log(itemCount, item_count, ItemCount, $price, _hidden, café);`,
        output: `The program prints "3 4 5 6 7 8". The first three differ only in case and style, and JavaScript treats them as three separate variables.`,
        note: `Non-English letters are legal in names, but a team that shares code usually agrees on ASCII only.`,
        mistakes: [
          `Using a name that differs only in case from another one, then reading the wrong variable.`,
          `Naming a variable after a reserved word, such as class or default.`,
          `Single-letter or vague names (d, data, temp) outside of tiny loops.`
        ],
        subsections: [
          {
            heading: `5.1 The rules for valid identifiers`,
            paragraphs: [
              `A valid name starts with a letter, underscore or dollar sign and continues with letters, digits, underscores or dollar signs. A hyphen is not allowed, because it is the minus operator, and spaces split a name in two.`,
              `The messages for invalid names are not always friendly. A leading digit gives a generic "Invalid or unexpected token", while a reserved word is reported as an unexpected token with the word itself quoted.`
            ],
            analogy: `A form field that accepts only certain characters. If the field says "no spaces, cannot start with a number", entering "2nd place" is rejected before anyone reads what it means.`,
            code: `function tryIt(source) {
  try {
    eval(source);
    console.log("ok:", source);
  } catch (error) {
    console.log(error.name + ": " + error.message);
  }
}

tryIt("let secondPlace = 1");
tryIt("let 2ndPlace = 1");
tryIt("let my-var = 1");
tryIt("let class = 1");`,
            output: `Four lines: "ok: let secondPlace = 1", "SyntaxError: Invalid or unexpected token" (the leading digit), "SyntaxError: Unexpected token '-'" (the hyphen is read as minus) and "SyntaxError: Unexpected token 'class'". Wording differs a little between engines, but all three failures are SyntaxErrors.`,
            note: `Run this once in your own terminal and compare the messages. Seeing them for real is worth more than reading about them.`
          },
          {
            heading: `5.2 Naming conventions`,
            paragraphs: [
              `Conventions are not enforced by the language, but almost every JavaScript codebase follows the same ones. Variables and functions use camelCase. Classes and constructor functions use PascalCase. True constants known at write time use UPPER_SNAKE_CASE. Booleans read well with prefixes such as is, has and can.`,
              `Pick descriptive names, even if they are a bit long. calculateShipping(weightKg) tells the whole story at the call site, while calc(w) makes the reader go and check.`
            ],
            analogy: `Clear signs in a building: "Fire exit" is understood by everyone, while an unmarked door is a guess.`,
            code: `const MAX_CART_ITEMS = 20;
const isLoggedIn = true;
const hasDiscount = false;

class ShoppingCart {}

// Wrong way: cryptic
function f(a, b) { return a * b * 0.18; }

// Right way: says what it does
function calculateTax(price, quantity) {
  const TAX_RATE = 0.18;
  return price * quantity * TAX_RATE;
}

console.log(MAX_CART_ITEMS, isLoggedIn, hasDiscount, typeof ShoppingCart);
console.log(f(100, 2) === calculateTax(100, 2));`,
            output: `First line: "20 true false function" (a class is a function underneath). Second line: "true", the two tax calculations agree, and only one of them can be understood without reading its body.`,
            note: `Rename with your editor's rename feature, not with find-and-replace. It follows scope rules and does not touch unrelated words.`
          }
        ]
      },
      {
        heading: `6. Laying out a file and keeping a consistent style`,
        paragraphs: [
          `Statements, semicolons, whitespace, comments and names all come together in how a whole file reads. A good file has a predictable order: imports or requires at the top, then constants, then small helper functions, then the code that runs everything. Each function does one thing and has a name that says it.`,
          `Consistency matters more than any particular rule. A codebase where every file looks the same is faster to read, easier to review and more pleasant to change. Tools enforce that consistency so people do not have to.`,
          `Two tool families do the work. A formatter handles layout (spaces, quotes, line breaks). A linter handles likely mistakes (unused variables, a stray semicolon after an if, missing returns). Use both, and run them automatically.`
        ],
        analogy: `A tidy kitchen, where every utensil lives in its drawer, lets anyone cook in it without asking where things are.`,
        code: `// 1. constants
const TAX_RATE = 0.2;

// 2. helpers
function withTax(amount) {
  return amount * (1 + TAX_RATE);
}

function formatMoney(amount) {
  return "Rs. " + amount.toFixed(2);
}

// 3. main flow
const prices = [100, 250, 40];
const totals = prices.map(withTax);
console.log(totals.map(formatMoney).join(", "));`,
        output: `The program prints "Rs. 120.00, Rs. 300.00, Rs. 48.00". Constants, helpers and the flow of the program each have their own labelled part of the file.`,
        note: `If you cannot find where a file does its real work within a few seconds, its structure is hiding it.`,
        mistakes: [
          `Mixing top-level constants, functions and running code in random order.`,
          `Skipping the linter because the code "works", then shipping a bug it would have caught.`,
          `Debating style in code reviews instead of automating it.`
        ],
        subsections: [
          {
            heading: `6.1 A readable order inside a file`,
            paragraphs: [
              `Start with what the file depends on, then what it defines, then what it does. Keep the top level of the file short: mostly declarations, then one or two calls that start the work. A reader who only reads the bottom of the file should learn what the program does.`,
              `Small functions are easier to name, test and reuse. If a function needs a comment to explain its sections, each section probably deserves its own function.`
            ],
            analogy: `A cookbook has ingredients first, then steps, then serving suggestions. You can find any part without reading the whole page.`,
            code: `function readCart() {
  return [{ name: "notebook", price: 60, qty: 2 }, { name: "pencil", price: 5, qty: 10 }];
}

function cartTotal(cart) {
  return cart.reduce((sum, line) => sum + line.price * line.qty, 0);
}

function printReceipt(cart) {
  for (const line of cart) {
    console.log(line.name + " x" + line.qty);
  }
  console.log("Total: " + cartTotal(cart));
}

printReceipt(readCart());`,
            output: `Three lines: "notebook x2", "pencil x10" and "Total: 170". The last line of the file shows the whole story in one call.`,
            note: `Put the "main" call last, so a reader scrolling to the end finds the entry point.`
          },
          {
            heading: `6.2 Linters, style guides and team rules`,
            paragraphs: [
              `ESLint reads your code and reports problems based on rules you enable. Many teams start from a published style guide and adjust it. The aim is to catch typos, unreachable code and risky patterns while you are typing, not after a user reports a bug.`,
              `Rules to start with: no-unused-vars, no-undef, no-unreachable (which flags the value left after a bare return), and curly (which exposes the stray semicolon from section 1). If you are using an editor extension, the squiggly underlines appear as you write.`
            ],
            analogy: `A spell checker underlines misspelled words as you type. You still decide what to write; it only points at the mistakes.`,
            code: `// A tiny taste of what a linter finds: unused code and a stray semicolon
function applyCoupon(total, coupon) {
  const unusedLimit = 500;
  if (coupon === "SAVE10");
  {
    return total * 0.9;
  }
}

console.log(applyCoupon(200, "NOPE"));`,
            output: `The program prints 180. The call with the wrong coupon still gets the discount, because the stray semicolon after the if turned the condition into an empty statement. A linter reports the unused variable, and the curly rule flags the braceless if, before you run anything.`,
            note: `A clean linter output does not prove the code is right, but a dirty one almost always points at a real problem.`
          }
        ]
      }
    ],
    challenge: `Take the messy snippet below and tidy it: fix the indentation, add semicolons, give the names meaning, remove the noise comments and replace one of them with a comment that explains why. The messy version is: "function f(a,b){ let r=a*b // multiply\\nreturn\\n r }". Then add a bug-proof detail: make sure the function does not suffer from the return-on-its-own-line problem. Print the result for 4 items at 25.`,
    solution: `// Cost of a line in the cart: quantity times unit price.
// Prices are whole rupees, so no rounding is needed here.
function lineTotal(quantity, unitPrice) {
  const total = quantity * unitPrice;
  return total;
}

console.log(lineTotal(4, 25));`,
    summary: [
      `A program is a list of statements run top to bottom; statements are made of expressions that produce values.`,
      `Semicolons end statements. ASI inserts them at line breaks only when the grammar needs it, and fails to when the next line can continue the previous one.`,
      `A line break after return, throw, break or continue ends the statement right away.`,
      `Whitespace is ignored between tokens unless it keeps two tokens apart, and it is preserved inside strings.`,
      `Comments are ignored by the engine. They should explain why, not what, and block comments cannot be nested.`,
      `Consistent names, order and formatting are enforced by tools like Prettier and ESLint, not by willpower.`
    ],
    reviewQuestions: [
      {
        question: `What is the difference between a statement and an expression?`,
        answer: `An expression produces a value (2 + 3, greet("Asha")). A statement performs an action (declaring a variable, an if, a loop). Expressions can be used as statements, but statements like if cannot be used where a value is needed.`
      },
      {
        question: `Why does a function that has the value on the line after return give undefined?`,
        answer: `A line break after return is a restricted production, so a semicolon is inserted right after the keyword. The value on the next line becomes unreachable code.`,
        code: `function total() {
  return
    10 + 20;
}
console.log(total());   // undefined`
      },
      {
        question: `Why can a line that starts with a parenthesis break code that has no semicolons?`,
        answer: `The parser sees that the line can legally continue the previous expression as a function call, so it does not insert a semicolon. The previous value is then called as a function, usually giving a TypeError.`
      },
      {
        question: `Can block comments be nested in JavaScript?`,
        answer: `No. The first closing star-slash ends the comment. Anything after it is read as code and normally produces a SyntaxError.`
      }
    ],
    metaTitle: `JavaScript Code Structure: Statements, Comments | Learnbyte`,
    metaDescription: `Learn how JavaScript code is structured: statements, semicolons and ASI, whitespace, indentation, comments and naming, with runnable examples and real errors.`,
    keywords: [
      `javascript code structure`,
      `javascript statements`,
      `automatic semicolon insertion`,
      `javascript comments`,
      `javascript whitespace`,
      `javascript naming conventions`
    ],
    level: `beginner`,
    readTime: 20,
    prerequisites: [
      `Hello, World in JavaScript, and running a file with Node.js or in the browser`,
      `Comfort with a text editor and a terminal`
    ],
    commonMistakes: [
      `Putting the returned value on a new line after return.`,
      `Starting a line with ( or [ or a backtick in code without semicolons.`,
      `A stray semicolon after an if or for condition.`,
      `Trying to nest block comments.`,
      `Mixing tabs and spaces, or mixing semicolon and no-semicolon styles in the same file.`,
      `Comments that repeat the code, or that are never updated.`
    ],
    bestPractices: [
      `End statements with semicolons, or use a formatter and linter that guard the no-semicolon style.`,
      `Let Prettier format on save, and commit its config.`,
      `Use descriptive camelCase names; PascalCase for classes; UPPER_SNAKE_CASE for fixed constants.`,
      `Write comments that explain why, and delete commented-out code.`,
      `Order a file as dependencies, constants, helpers, then the code that runs.`,
      `Run ESLint in your editor and in your build.`
    ],
    miniProject: {
      title: `A tidy wallet statement script`,
      description: [
        `Write a script that prints a bank-wallet statement: an opening balance, a list of transactions, and the closing balance. Apply everything from this lesson: constants first, a small helper function with a JSDoc comment, consistent indentation, descriptive names, semicolons, and a comment that explains a decision rather than the code.`,
        `Then break it on purpose. Remove the semicolon after the transactions array and start the next line with a bracket, and see what happens.`
      ],
      code: `// wallet-statement.js
const OPENING_BALANCE = 1200;

const transactions = [
  { note: "Salary top-up", amount: 5000 },
  { note: "Groceries", amount: -850 },
  { note: "Cab", amount: -240 },
  { note: "Refund", amount: 120 }
];

/**
 * Builds one printable line for a transaction.
 * @param {{ note: string, amount: number }} transaction
 * @param {number} balanceAfter Balance once this transaction is applied
 * @returns {string}
 */
function formatLine(transaction, balanceAfter) {
  const sign = transaction.amount >= 0 ? "+" : "-";
  const amount = Math.abs(transaction.amount);
  return transaction.note.padEnd(14) + sign + amount + "  balance " + balanceAfter;
}

// Amounts are whole rupees, so plain addition is safe here.
let balance = OPENING_BALANCE;
console.log("Opening balance " + balance);

for (const transaction of transactions) {
  balance += transaction.amount;
  console.log(formatLine(transaction, balance));
}

console.log("Closing balance " + balance);`,
      output: `The script prints the opening balance of 1200, then four aligned lines ending in balances of 6200, 5350, 5110 and 5230, and finally "Closing balance 5230".`
    },
    faq: [
      {
        question: `Do I have to use semicolons in JavaScript?`,
        answer: `No, ASI inserts most of them for you. But a few line starts (parenthesis, bracket, template literal, plus, minus, slash) can silently join with the previous line, so beginners are safer using semicolons everywhere.`
      },
      {
        question: `Why does my function return undefined when the value is right there?`,
        answer: `Probably because the value starts on the line after return. A semicolon is inserted after the keyword. Start the value on the same line, or open a parenthesis there.`
      },
      {
        question: `Does whitespace affect performance?`,
        answer: `Not at run time. The engine discards it while parsing. Minifying only helps download size.`
      },
      {
        question: `Are comments slow?`,
        answer: `No. They are removed while the file is parsed and have no effect on execution. Only their size adds to the download size, which minifiers remove.`
      }
    ],
    furtherReading: [
      { label: `MDN: Grammar and types`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types` },
      { label: `MDN: Lexical grammar (semicolons and comments)`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar` },
      { label: `MDN: Statements and declarations`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements` },
      { label: `ECMAScript: automatic semicolon insertion`, url: `https://tc39.es/ecma262/#sec-automatic-semicolon-insertion` },
      { label: `Prettier documentation`, url: `https://prettier.io/docs/en/index.html` },
      { label: `ESLint documentation`, url: `https://eslint.org/docs/latest/` }
    ],
    related: [
      { label: `Hello, World: your first script`, path: `/javascript/v1/fundamentals/hello-world` },
      { label: `Modern mode: use strict`, path: `/javascript/v1/fundamentals/modern-mode` },
      { label: `Variables`, path: `/javascript/v1/fundamentals/variables` },
      { label: `Functions`, path: `/javascript/v1/fundamentals/functions` }
    ]
  },
  'modern-mode': {
    title: `JavaScript Strict Mode: What "use strict" Does and Where It Applies`,
    subtitle: `Turn silent mistakes into loud errors with one line, and learn exactly where that line works, where it does nothing, and where you get strict mode without asking.`,
    introduction: [
      `Early JavaScript was forgiving to a fault. Misspell a variable name and the engine quietly creates a new global. Write to something that is read-only and nothing happens, no error, no warning. That kindness was meant to make life easy for beginners writing scripts in the 1990s, but it also hides real bugs until they surface as wrong totals in a customer's cart.`,
      `Strict mode is the opt-in fix. ECMAScript 5 introduced it in 2009 as a variant of the language where many of those silent failures throw errors, a few confusing features are removed, and some behaviour is cleaned up. You switch it on with a string, "use strict", placed in the right spot. The catch is the right spot: put it in the wrong place and nothing happens at all, with no warning.`,
      `This lesson covers how to enable strict mode, where it is already on for you (modules and classes), what it changes in practice with real error messages from Node, and whether it is worth using. The old page on this topic made some claims that do not hold up, such as strict mode being slower, so we correct those along the way.`
    ],
    sections: [
      {
        heading: `1. What strict mode is and why it exists`,
        paragraphs: [
          `JavaScript has two dialects, in a sense. The original behaviour is often called sloppy mode, because it tolerates things a stricter language would reject. Strict mode is the cleaned-up variant. The two share the same syntax for nearly everything, and most programs behave identically in both. The differences appear at the edges: mistakes that sloppy mode hides and strict mode reports.`,
          `Strict mode has three kinds of effect. It turns certain silent failures into thrown errors. It forbids a few syntax forms and features that were error-prone or hard for engines to optimise, such as the with statement. And it changes a few semantics, most visibly the value of this in a plain function call.`,
          `It is opt-in because the web must not break. Millions of old pages rely on sloppy behaviour, so a new default would have broken them. Instead, strict mode is chosen per script, per function, and automatically for new kinds of code such as modules and classes.`
        ],
        analogy: `Think of two driving instructors. One lets you roll through a stop sign without comment, and you find out about the problem when a car hits you. The other stops the lesson the moment you roll through. The second is more annoying for ten minutes and much safer for ten years.`,
        code: `function addToCart(price) {
  let cartTotal = 0;
  cartTotl = cartTotal + price;   // typo: creates a global in sloppy mode
  return cartTotal;
}

console.log(addToCart(50));
console.log(typeof cartTotl, cartTotl);`,
        output: `Two lines: "0" (the function quietly returns the wrong total) and "number 50" (the typo became a global variable). No error was reported anywhere. In strict mode, the assignment to cartTotl would throw immediately.`,
        note: `The point of strict mode is that bugs like this one announce themselves on the first run instead of hiding in production.`,
        mistakes: [
          `Believing strict mode is a different language that needs a build step. It is plain JavaScript with a switch.`,
          `Assuming every JavaScript file is strict today. Classic scripts and CommonJS files in Node are not, unless they say so.`
        ],
        subsections: [
          {
            heading: `1.1 The directive is just a string`,
            paragraphs: [
              `"use strict" is called a directive, but syntactically it is an ordinary expression statement: a string literal followed by a semicolon. Browsers from before 2009 evaluate it, find that it does nothing, and move on. That design is what makes it backward compatible, since old engines never fail on it.`,
              `Engines that know about strict mode look at the very start of a script or function body for a run of string statements (the directive prologue). If "use strict" is one of them, that code is strict. Strictness is a property of the source text, decided when the code is parsed, not something you switch on and off while the program runs.`
            ],
            analogy: `A note stuck on the front of a binder saying "handle with care" is just a sticky note to someone who ignores it. A careful archivist reads it before opening the binder and behaves differently.`,
            code: `function sloppyCheck() {
  return (function () { return this === undefined; })();
}

function strictCheck() {
  "use strict";
  return (function () { return this === undefined; })();
}

console.log(sloppyCheck(), strictCheck());
console.log(eval('"use strict"'));`,
            output: `First line: "false true". In sloppy mode a plain function call gets the global object as this, in strict mode it gets undefined, which makes this a handy test for the mode you are in. Second line: "use strict", because the directive is only a string expression that evaluates to itself.`,
            note: `The inner function in strictCheck is strict too, even though it has no directive of its own. Strictness flows inward to nested functions.`
          },
          {
            heading: `1.2 What sloppy mode tolerates`,
            paragraphs: [
              `To see the contrast, look at three failures that sloppy mode accepts without a word: writing to a frozen object, assigning to the global undefined, and deleting something that cannot be deleted. In each case the statement runs, nothing changes, and the program carries on as if the code had worked.`,
              `That "carry on regardless" habit is exactly what strict mode removes. When a line of code cannot do what it says, you hear about it at that line.`
            ],
            analogy: `A vending machine that takes your coin and gives nothing back, with no error light, is sloppy mode. One that shows "out of stock" is strict mode.`,
            code: `const settings = Object.freeze({ theme: "dark" });
settings.theme = "light";
console.log(settings.theme);

undefined = 5;
console.log(undefined);

console.log(delete Object.prototype);`,
            output: `Three lines: "dark" (the write to the frozen object was ignored), "undefined" (the assignment did nothing) and "false" (delete reports failure but does not throw). The same three statements in strict mode throw TypeErrors on the first two and on the delete.`,
            note: `A return value of false from delete or silent ignoring of writes are both easy to miss. Nobody checks them in everyday code.`
          }
        ]
      },
      {
        heading: `2. Turning strict mode on, and where the directive works`,
        paragraphs: [
          `You can enable strict mode for a whole script by putting "use strict" first in the file, or for a single function by putting it first in the function body. Both use the same string; only the position differs.`,
          `Position matters in a way that surprises people. The directive only counts when it is in the directive prologue, which means it must come before any other statement. After the first real statement, it becomes a harmless string expression with no effect, and nothing warns you. The old version of this lesson showed the directive halfway down a file, after code had already run, and that never turned strict mode on.`,
          `Other details to remember: the text must be exactly the string use strict in single or double quotes with no escape sequences, it cannot be turned off again within the same scope, and it applies to nested functions.`
        ],
        analogy: `A "no phones" sign works at the entrance of a cinema. The same sign taped to a seat halfway through the film is just paper.`,
        code: `"use strict";

const prices = [10, 20];

try {
  total = prices[0] + prices[1];
} catch (error) {
  console.log(error.name + ": " + error.message);
}`,
        output: `The program prints "ReferenceError: total is not defined". The directive is the first statement in the file, so the assignment to the undeclared name total is an error instead of a new global.`,
        note: `A comment or blank lines before the directive are fine. Only code statements disqualify it.`,
        mistakes: [
          `Putting "use strict" after the first statement, an import or a variable declaration.`,
          `Using a template literal or an escaped string and expecting the same effect.`,
          `Expecting a directive inside a function with default or rest parameters to work (it is a SyntaxError there).`
        ],
        subsections: [
          {
            heading: `2.1 Script-level and function-level strict mode`,
            paragraphs: [
              `A script-level directive makes the entire file strict. A function-level directive makes just that function, and anything nested inside it, strict. The second form is useful when you must add strictness gradually to a legacy file, or when you want to protect only the new code you are writing.`,
              `Function-level strictness also avoids a trap of script-level files: if your file is concatenated with others by a build tool, a top-level directive can end up applying to code it was never meant for. The next subsections cover that.`
            ],
            analogy: `A rule that applies to the whole building versus a rule that applies only inside one office. You choose how wide to draw the line.`,
            code: `function legacyReport() {
  legacyLeak = "visible everywhere";
  return typeof legacyLeak;
}

function strictReport() {
  "use strict";
  try {
    newLeak = "never created";
  } catch (error) {
    return error.name + ": " + error.message;
  }
}

console.log(legacyReport());
console.log(strictReport());
console.log(typeof newLeak);`,
            output: `Three lines: "string" (the sloppy function leaked a global), "ReferenceError: newLeak is not defined" (the strict function caught the same mistake) and "undefined" (nothing leaked from the strict function).`,
            note: `Mixing modes in one file is legal and sometimes helpful during a migration. Aim to end up with everything strict.`
          },
          {
            heading: `2.2 It has to be the first statement`,
            paragraphs: [
              `The rule comes from the directive prologue: the string statements at the top of a script or function body. Comments and whitespace do not count as statements, so they are allowed before it. Another directive may sit before it too. Any real statement, such as a declaration or a function call, ends the prologue.`,
              `The consequence is the opposite of what many tutorials imply. The sentence "typing 'use strict' later in the file switches it on from there" is wrong. Strict mode never starts midway through a scope.`
            ],
            analogy: `The terms and conditions at the start of a contract apply to the whole contract. A clause pasted onto the last page, after everything has been signed, changes nothing.`,
            code: `function run(label, source) {
  try {
    new Function(source)();
    console.log(label + ": no error");
  } catch (error) {
    console.log(label + ": " + error.name + ": " + error.message);
  }
}

run("first statement", '"use strict"; early1 = 1;');
run("after a comment", '// note\\n"use strict"; early2 = 1;');
run("after another directive", '"other"; "use strict"; early3 = 1;');
run("after real code", 'const ready = true; "use strict"; late = 1;');`,
            output: `Four lines: the first three report "ReferenceError: early1 is not defined" (and the same for early2 and early3), because the directive is recognised. The last prints "after real code: no error". The directive came after const ready = true, so it was ignored and late became a global.`,
            note: `new Function compiles the string as a function body, so the directive prologue rules apply to the text of the string. It is only used here to run several experiments in one file.`
          },
          {
            heading: `2.3 Spelling the directive exactly`,
            paragraphs: [
              `The directive has to be the literal text use strict inside single or double quotes, as a statement of its own. A template literal does not count, a string containing an escape sequence such as \\x20 in place of the space does not count, and wrapping it in parentheses turns it into an ordinary expression statement.`,
              `None of these mistakes raise an error. They just leave you in sloppy mode while you believe you are in strict mode.`
            ],
            analogy: `A password with one wrong character does not give you partial access. It gives you none, and the door does not say why.`,
            code: `function run(label, source) {
  try {
    new Function(source)();
    console.log(label + ": no error");
  } catch (error) {
    console.log(label + ": " + error.name);
  }
}

run("single quotes", "'use strict'; q1 = 1;");
run("template literal", "\`use strict\`; q2 = 1;");
run("parenthesised", '("use strict"); q3 = 1;');
run("with an escape", String.raw\`"use\\x20strict"; q4 = 1;\`);`,
            output: `Four lines: "single quotes: ReferenceError" (valid directive), then "template literal: no error", "parenthesised: no error" and "with an escape: no error". Only the first spelling enabled strict mode.`,
            note: `Linters know about this. ESLint's strict rule reports a directive in the wrong place or with the wrong form.`
          },
          {
            heading: `2.4 It cannot be undone, and it spreads to nested functions`,
            paragraphs: [
              `There is no "use sloppy" directive. Once a scope is strict, everything inside it is strict, including functions defined within it. You cannot opt a nested function out.`,
              `This matters for build tools. If a bundler joins a strict file and a sloppy file together by plain concatenation, the first file's directive sits at the top of the combined script, and the second file now runs in strict mode too. Code that depended on sloppy behaviour breaks, far from where you made the change. Modern bundlers wrap files in functions or use modules to avoid this, but legacy scripts joined by hand can still hit it.`,
              `One more restriction: a function with a non-simple parameter list (default values, rest or destructured parameters) cannot contain a "use strict" directive. The engine rejects it as a SyntaxError.`
            ],
            analogy: `Ink on a document cannot be taken back, and a stamp at the top of a stack of pages stamps the page underneath if you staple them together.`,
            code: `function run(label, source) {
  try {
    new Function(source)();
    console.log(label + ": no error");
  } catch (error) {
    console.log(label + ": " + error.name + ": " + error.message);
  }
}

const fileA = '"use strict";\\nfunction helper() {}\\n';
const fileB = "sloppyGlobal = 1;\\n";

run("A and B joined", fileA + fileB);
run("file B alone", fileB);
run("non-simple parameters", "function f(a = 1) { 'use strict'; }");`,
            output: `Three lines: "A and B joined: ReferenceError: sloppyGlobal is not defined" (the directive from file A now covers file B), "file B alone: no error" (the same text, run by itself, is sloppy and simply creates a global) and "non-simple parameters: SyntaxError: Illegal 'use strict' directive in function with non-simple parameter list".`,
            note: `If you must support hand-concatenated scripts, use the function-level form inside a wrapper function so strictness stays local.`
          }
        ]
      },
      {
        heading: `3. Strict mode you get automatically`,
        paragraphs: [
          `You do not always have to write the directive. Newer kinds of code are strict from the start, because they were designed after the lessons of sloppy mode were learned. Two matter most day to day: ES modules and class bodies.`,
          `Everything in an ES module is strict, with no directive needed and no way to opt out. That includes files loaded with a script tag of type module in the browser, and files that Node treats as modules (the .mjs extension, or a package with "type": "module"). Code inside a class, including its methods and static blocks, is strict as well, even in a file that is otherwise sloppy.`,
          `In contrast, a classic browser script and a CommonJS file in Node are sloppy unless they carry the directive. TypeScript can add the directive for you: the alwaysStrict compiler option emits "use strict" at the top of every output file.`
        ],
        analogy: `A new building built under today's safety code has sprinklers and fire doors by default. An old building only gets them if the owner chooses to retrofit.`,
        code: `// strict-demo.mjs   (run with: node strict-demo.mjs)
try {
  undeclared = 1;
} catch (error) {
  console.log(error.name + ": " + error.message);
}

console.log(this);
console.log(typeof require);`,
        output: `Three lines: "ReferenceError: undeclared is not defined" (modules are strict), "undefined" (this at the top of a module is undefined) and "undefined" (require does not exist in ES modules).`,
        note: `Save the same code as strict-demo.js, with no package.json "type" setting, and the first line will not throw: that CommonJS file is sloppy.`,
        mistakes: [
          `Adding "use strict" to a module and thinking it did something. It is harmless, but it is redundant noise.`,
          `Assuming code you paste into a class is sloppy because the rest of the file is.`
        ],
        subsections: [
          {
            heading: `3.1 Modules and Node's file types`,
            paragraphs: [
              `In Node, whether a file is a module depends on its extension and the nearest package.json. A .mjs file is always a module, a .cjs file is always CommonJS, and a .js file follows the "type" field of the package (CommonJS if absent). Module files are strict automatically.`,
              `This is why code that works in a script file may fail when you rename it to .mjs: it may have relied on an implicit global or on this being the global object.`
            ],
            analogy: `The same words spoken in a courtroom and in a coffee shop are judged by different rules. The place, not the words, decides what is allowed.`,
            code: `// package.json (excerpt)
// { "type": "module" }

// price.js, now treated as a module and therefore strict
const taxRate = 0.18;
console.log(isNaN(taxRate), typeof module);`,
            output: `With "type": "module" in the package, the program prints "false undefined". There is no module variable in ES modules (that is a CommonJS feature), and the file as a whole runs strict.`,
            note: `Switching a project to ES modules can reveal old sloppy-mode bugs in files that were never strict. Treat that as a free code review.`
          },
          {
            heading: `3.2 Class bodies`,
            paragraphs: [
              `Class code is strict whatever surrounds it. A typo inside a method throws instead of creating a global, and extracting a method from its object loses this instead of falling back to the global object.`,
              `The second point is a common way to hit a surprise: you pass obj.method as a callback and it throws "Cannot read properties of undefined", because the method was called without its object.`
            ],
            analogy: `A new staff member at a bank is trained to follow every procedure from day one, whatever habits are common at the rest of the branch.`,
            code: `class Counter {
  constructor() {
    this.count = 0;
  }

  increment() {
    this.count++;
    leaked = true;
  }
}

const counter = new Counter();

try {
  counter.increment();
} catch (error) {
  console.log(error.name + ": " + error.message);
}

const detached = counter.increment;
try {
  detached();
} catch (error) {
  console.log(error.name + ": " + error.message);
}`,
            output: `Two lines: "ReferenceError: leaked is not defined" (the typo inside the class method throws, even though this file is sloppy) and "TypeError: Cannot read properties of undefined (reading 'count')" (the detached method has no this).`,
            note: `Fix the detached case with bind, an arrow function wrapper or an arrow class field. Strict mode is only the messenger.`
          },
          {
            heading: `3.3 eval and the Function constructor`,
            paragraphs: [
              `Two dynamic-code tools differ in how they inherit strictness. Direct eval inherits it: strict code that calls eval runs the evaluated text as strict. The Function constructor does not. Its body is parsed as a fresh function in the global scope, so it is sloppy unless the string itself starts with the directive.`,
              `Neither is common in application code today, but you will meet them in older libraries, and this explains why a sloppy snippet can appear inside a strict file.`
            ],
            analogy: `A letter you write at work follows the company's tone of voice. A letter someone else dictates to you and you merely type up follows their style, not yours.`,
            code: `"use strict";

console.log(eval("(function () { return this === undefined; })()"));
console.log(new Function("return this === undefined")());`,
            output: `Two lines: "true" for the direct eval (it inherited strict mode) and "false" for the Function constructor (its code is sloppy, so this is the global object).`,
            note: `A file that begins with the directive must have nothing before it. Node reads this file as CommonJS, and the directive is its first statement.`
          }
        ]
      },
      {
        heading: `4. Errors instead of silence`,
        paragraphs: [
          `The most valuable change is the first one: operations that sloppy mode silently skips become thrown exceptions. That includes creating accidental globals, writing to read-only properties, deleting what cannot be deleted, and adding properties to objects that are not extensible.`,
          `A word about the error types, because the old lesson got them wrong. An assignment to an undeclared name in strict mode is a ReferenceError that happens at run time, not a syntax error. The code parses fine; the failure occurs when that line executes. Writes to read-only things are TypeErrors, also at run time. Real SyntaxErrors only occur for forbidden syntax, and they are reported before any code in that script runs.`,
          `All the messages quoted below were produced by Node's V8 engine. Other engines word them a little differently, but the error types are the same.`
        ],
        analogy: `A smoke alarm that goes off when a pan starts to burn is annoying until the day it saves the kitchen. These errors are the alarm, and the pan is your typo.`,
        code: `function printMessageSloppy() {
  message = "Hello, World!";
  console.log(message);
}

function printMessageStrict() {
  "use strict";
  greeting = "Hello, World!";
  console.log(greeting);
}

printMessageSloppy();
console.log(globalThis.message);

try {
  printMessageStrict();
} catch (error) {
  console.log(error.name + ": " + error.message);
}
console.log(typeof greeting);`,
        output: `Four lines: "Hello, World!" and "Hello, World!" (the sloppy function created the global message, visible on globalThis), then "ReferenceError: greeting is not defined" and "undefined" (the strict function threw, and no global was created).`,
        note: `A ReferenceError fires when the line runs. If the typo is in a rarely used branch, you will not see it until that branch executes, which is why tests and linters still matter.`,
        mistakes: [
          `Calling these errors "syntax errors". They are ReferenceError and TypeError, thrown at run time.`,
          `Catching the error and ignoring it, which restores the old silent behaviour with extra steps.`
        ],
        subsections: [
          {
            heading: `4.1 Implicit globals`,
            paragraphs: [
              `In sloppy mode, assigning to a name that was never declared quietly creates a property on the global object. It looks like a variable, but it is visible to every script and survives after the function finishes.`,
              `This is the source of the classic "works on my machine" bugs where two unrelated pieces of code share a variable by accident. Strict mode ends it: every variable must be declared with let, const or var before it is assigned.`
            ],
            analogy: `A hotel that lets any guest write on the lobby whiteboard will soon have messages overwritten by strangers. Requiring a booked room for each guest keeps notes private.`,
            code: `"use strict";

function sumPrices(prices) {
  let sum = 0;
  for (const price of prices) {
    sum += price;
  }
  return sum;
}

function brokenSum(prices) {
  for (index = 0; index < prices.length; index++) {
    // 'index' was never declared
  }
}

console.log(sumPrices([20, 30]));

try {
  brokenSum([1, 2]);
} catch (error) {
  console.log(error.name + ": " + error.message);
}`,
            output: `Two lines: "50" and "ReferenceError: index is not defined". The correct function works, and the version that forgot to declare its loop counter is caught on the first run.`,
            note: `A loop that forgets let is the most common way to create an accidental global.`
          },
          {
            heading: `4.2 Writes to read-only values`,
            paragraphs: [
              `Some values cannot be changed: the global names undefined, NaN and Infinity, properties of frozen objects, and properties that only have a getter. In sloppy mode, an attempt to write to them is silently ignored. In strict mode it throws a TypeError whose message names the property.`,
              `The old lesson's example used undefined for this and quoted the message. It is accurate, but the example was shown after other code in the same file, which meant it never ran in strict mode. Here it is in a proper function-level strict function.`
            ],
            analogy: `A locked display case in a museum. In sloppy mode, you press the glass and nothing happens. In strict mode, an alarm sounds telling you which exhibit you touched.`,
            code: `function assignSloppy() {
  undefined = 42;
  return undefined;
}

function assignStrict() {
  "use strict";
  undefined = 42;
}

function writeAll() {
  "use strict";
  const frozen = Object.freeze({ price: 10 });
  const readOnly = { get tax() { return 5; } };
  const attempts = [
    () => { frozen.price = 20; },
    () => { readOnly.tax = 9; },
    () => { NaN = 1; }
  ];
  for (const attempt of attempts) {
    try {
      attempt();
    } catch (error) {
      console.log(error.name + ": " + error.message);
    }
  }
}

console.log(assignSloppy());

try {
  assignStrict();
} catch (error) {
  console.log(error.name + ": " + error.message);
}

writeAll();`,
            output: `First "undefined" (sloppy mode ignores the write). Then four TypeErrors: "Cannot assign to read only property 'undefined' of object '#<Object>'", "Cannot assign to read only property 'price' of object '#<Object>'", "Cannot set property tax of #<Object> which has only a getter" and "Cannot assign to read only property 'NaN' of object '#<Object>'".`,
            note: `The '#<Object>' text is V8's description of the global object in this case. In a browser, the same code may say '#<Window>'.`
          },
          {
            heading: `4.3 Deleting, extending and decorating primitives`,
            paragraphs: [
              `Three more silent failures become errors. Deleting a property that is not configurable throws. Adding a property to an object that was sealed against extension, with Object.preventExtensions, throws. And setting a property on a primitive value, like a string, throws instead of vanishing.`,
              `All three are cases where a program believes it changed something and did not.`
            ],
            analogy: `Trying to rent out a flat that you do not own, add a room to a building that has a permit freeze, or write a note on a banknote: in each case a strict official tells you no, rather than smiling and doing nothing.`,
            code: `"use strict";

const locked = {};
Object.defineProperty(locked, "id", { value: 1 });

const sealed = Object.preventExtensions({ name: "tray" });

const attempts = [
  () => { delete locked.id; },
  () => { sealed.colour = "red"; },
  () => { "abc".extra = 1; }
];

for (const attempt of attempts) {
  try {
    attempt();
  } catch (error) {
    console.log(error.name + ": " + error.message);
  }
}`,
            output: `Three lines: "TypeError: Cannot delete property 'id' of #<Object>", "TypeError: Cannot add property colour, object is not extensible" and "TypeError: Cannot create property 'extra' on string 'abc'".`,
            note: `These errors are most useful with libraries that freeze their data. They tell you immediately that you are mutating something you do not own.`
          }
        ]
      },
      {
        heading: `5. Behaviour that changes meaning`,
        paragraphs: [
          `Not everything strict mode does is about errors. A few behaviours are redefined so they make more sense and are safer. These are semantic changes: the same code produces a different value, not necessarily an error.`,
          `The three that matter most are the value of this in plain function calls, the link between the arguments object and named parameters, and how eval treats variables it declares. Each one removed a surprise that confused people and also made engines' work harder.`,
          `Know these, because a codebase moving from sloppy to strict can change behaviour here without any exception being thrown.`
        ],
        analogy: `When a country changes from driving on one side of the road to the other, nothing about the cars changes, yet the same actions mean different things. Strict mode shifts a few road rules like that.`,
        code: `function showThisSloppy() {
  return this === globalThis;
}

function showThisStrict() {
  "use strict";
  return this;
}

console.log(showThisSloppy());
console.log(showThisStrict());`,
        output: `Two lines: "true" and "undefined". In sloppy mode a plain call hands the global object to this, in strict mode this is simply undefined.`,
        note: `Strict mode did not change what this is in method calls (obj.method()). It only removed the fallback to the global object when there is no obvious owner.`,
        mistakes: [
          `Writing code that reads this.something in a plain function and expecting globals to show up. It worked by accident in sloppy mode.`,
          `Relying on arguments to track parameters after reassigning one of them.`
        ],
        subsections: [
          {
            heading: `5.1 this in a plain function call`,
            paragraphs: [
              `If you call a function without an object in front of it, sloppy mode gives it the global object as this. That is rarely what you want, and it lets code read or write globals by accident, such as this.balance = 5 setting window.balance.`,
              `In strict mode, this is undefined in that situation. Reading a property from it throws a TypeError immediately, which makes lost-this bugs, such as passing a method as a callback, much easier to find.`
            ],
            analogy: `A staff member told to "do the paperwork for the person in front of you" when nobody is there. Sloppy mode hands them a random stranger from the street, strict mode says nobody is here.`,
            code: `const wallet = {
  balance: 100,
  readSloppy() { return this.balance; },
  readStrict() { "use strict"; return this.balance; }
};

console.log(wallet.readSloppy(), wallet.readStrict());

const detachedSloppy = wallet.readSloppy;
const detachedStrict = wallet.readStrict;

console.log(detachedSloppy());

try {
  detachedStrict();
} catch (error) {
  console.log(error.name + ": " + error.message);
}`,
            output: `Three lines: "100 100" (called on the object, both work), "undefined" (the sloppy copy read balance from the global object and found nothing, no error) and "TypeError: Cannot read properties of undefined (reading 'balance')" for the strict copy.`,
            note: `In the sloppy case you get a wrong answer with no clue why. In the strict case the stack trace points at the exact line.`
          },
          {
            heading: `5.2 this and primitive values`,
            paragraphs: [
              `When you call a function with call or apply and pass a primitive such as a number, sloppy mode wraps it in an object (a Number object) before giving it to the function as this. Strict mode passes the primitive through untouched.`,
              `The difference rarely changes visible results, but it affects typeof checks and equality comparisons, and removes an unnecessary wrapper allocation.`
            ],
            analogy: `Handing someone a coin versus handing them the coin inside a gift box. In strict mode they get the coin itself.`,
            code: `function typeOfThis() {
  return typeof this;
}

function typeOfThisStrict() {
  "use strict";
  return typeof this;
}

console.log(typeOfThis.call(5), typeOfThisStrict.call(5));`,
            output: `The program prints "object number". The sloppy function sees a boxed Number object, while the strict function sees the plain number.`,
            note: `A sloppy comparison like this === 5 inside a method called on a number is always false, because this is an object. This is a classic puzzle that strict mode removes.`
          },
          {
            heading: `5.3 The arguments object`,
            paragraphs: [
              `In sloppy mode, the arguments object is linked to the named parameters: changing arguments[0] changes the first parameter, and the other way around. In strict mode the link is gone, and arguments is a plain snapshot of the values passed in.`,
              `Removing the link means engines no longer have to keep two places in sync, and readers no longer have to wonder which one wins.`
            ],
            analogy: `Two clerks writing in a shared ledger that are secretly linked, so one's notes alter the other's, versus two clerks with their own copies.`,
            code: `function sloppyAlias(quantity) {
  arguments[0] = 99;
  return quantity;
}

function strictAlias(quantity) {
  "use strict";
  arguments[0] = 99;
  return quantity;
}

console.log(sloppyAlias(1), strictAlias(1));`,
            output: `The program prints "99 1". Sloppy mode kept the parameter and arguments linked; strict mode did not.`,
            note: `Modern code uses rest parameters (...args) instead of arguments, which sidesteps the whole topic.`
          },
          {
            heading: `5.4 eval and function declarations in blocks`,
            paragraphs: [
              `Variables declared by code inside eval used to leak into the surrounding function in sloppy mode. In strict mode, eval gets its own scope, so its var declarations stay inside it.`,
              `Function declarations inside blocks (inside an if, for example) are also treated more predictably: in strict mode they are scoped to the block, as let would be, rather than behaving differently from browser to browser.`
            ],
            analogy: `A guest who brings their own furniture into a rented room. In sloppy mode it ends up scattered through the whole house; in strict mode it stays in their room.`,
            code: `function sloppyEval() {
  eval("var found = 1");
  return typeof found;
}

function strictEval() {
  "use strict";
  eval("var found = 1");
  return typeof found;
}

console.log(sloppyEval(), strictEval());

function blockScoped() {
  "use strict";
  if (true) {
    function insideBlock() {}
  }
  return typeof insideBlock;
}

console.log(blockScoped());`,
            output: `Two lines: "number undefined" (eval leaked found in sloppy mode only) and "undefined" (the block-level function is not visible outside its block in strict mode).`,
            note: `You will probably never write eval in new code. Understanding why it is awkward helps when you read old libraries.`
          }
        ]
      },
      {
        heading: `6. Syntax that strict mode forbids`,
        paragraphs: [
          `A last group of changes is purely syntactic. Some constructs are rejected outright in strict code. Because the error is a SyntaxError, the whole script fails to compile and no statement in it runs, so these are caught immediately and do not depend on which branch executes.`,
          `The list: duplicate parameter names, legacy octal numbers (a leading zero) and octal escapes in strings, a handful of extra reserved words, the with statement, the use of arguments.callee and arguments.caller, deleting a plain variable, and using eval or arguments as a variable or parameter name.`,
          `Most of these were already considered bad practice years before strict mode. Strict mode simply makes the engine agree.`
        ],
        analogy: `A building inspector who refuses to sign off on wiring that is known to be unsafe, instead of letting you move in and find out.`,
        code: `function compile(label, source) {
  try {
    const result = new Function(source)();
    console.log(label + ": " + result);
  } catch (error) {
    console.log(label + ": " + error.name + ": " + error.message);
  }
}

compile("sloppy duplicate params", "function f(a, a) { return a; } return f(1, 2);");
compile("strict duplicate params", '"use strict"; function f(a, a) {}');
compile("sloppy octal", "return 010;");
compile("strict octal", '"use strict"; return 010;');
compile("strict 0o10", '"use strict"; return 0o10;');`,
        output: `Five lines: "sloppy duplicate params: 2" (the second a silently wins), "SyntaxError: Duplicate parameter name not allowed in this context", "sloppy octal: 8" (010 is octal, which surprises many people), "SyntaxError: Octal literals are not allowed in strict mode." and "strict 0o10: 8" (the modern 0o prefix is allowed).`,
        note: `A number with a leading zero, such as 010, is octal in sloppy mode. If you meant ten, you silently get eight. That is why the old form is banned.`,
        mistakes: [
          `Writing zero-padded numbers such as 017 or 08. The first is octal (15) in sloppy mode, and the second is decimal 8 there; in strict mode both are rejected with a SyntaxError.`,
          `Using a with statement for convenience in old code and then enabling strict mode on the file.`
        ],
        subsections: [
          {
            heading: `6.1 Duplicate parameters and octal literals`,
            paragraphs: [
              `A function with two parameters of the same name can only ever read the last one. That is almost always a typo, so strict mode rejects it with "Duplicate parameter name not allowed in this context".`,
              `Legacy octal numbers (010) and octal escapes in strings ("\\010") are rejected too. Use 0o10 if you want an octal number, or write the decimal digits, which is nearly always what you meant. Mode bits such as 0o755 are the only place you are likely to want octal today.`
            ],
            analogy: `A form with two boxes labelled "Name". Whatever you enter in the first one is overwritten by the second, so the form should simply not exist.`,
            code: `function compile(label, source) {
  try {
    console.log(label + ": " + new Function(source)());
  } catch (error) {
    console.log(label + ": " + error.name + ": " + error.message);
  }
}

compile("permissions", "return 0o755;");
compile("plain ten", "return 10;");
compile("legacy zero-padded", "return 017;");
compile("strict zero-padded", '"use strict"; return 017;');`,
            output: `Four lines: "permissions: 493" (0o755 is 493 in decimal), "plain ten: 10", "legacy zero-padded: 15" (017 read as octal) and "SyntaxError: Octal literals are not allowed in strict mode." for the strict version.`,
            note: `Zero-padded numbers in data, like 007 for an ID, are strings and not numbers. Keep them in quotes.`
          },
          {
            heading: `6.2 Reserved words`,
            paragraphs: [
              `Strict mode reserves several more words so that future language features can use them without breaking code: implements, interface, let, package, private, protected, public, static and yield. In sloppy mode you could name a variable public or interface. In strict mode that is a SyntaxError.`,
              `Some of these are already in use. let and static became real keywords in ES2015 classes and declarations, and yield is used by generators.`
            ],
            analogy: `A city reserves some street names for future roads, so new streets are not given the same name as something that is about to be built.`,
            code: `const words = ["interface", "let", "package", "static", "public"];

for (const word of words) {
  let sloppy, strict;
  try {
    sloppy = new Function("var " + word + " = 1; return " + word + ";")();
  } catch (error) {
    sloppy = error.name;
  }
  try {
    strict = new Function('"use strict"; var ' + word + " = 1; return " + word + ";")();
  } catch (error) {
    strict = error.name + ": " + error.message;
  }
  console.log(word + " | sloppy: " + sloppy + " | strict: " + strict);
}`,
            output: `Five lines, one per word. Each shows "sloppy: 1" and "strict: SyntaxError: Unexpected strict mode reserved word".`,
            note: `You will meet these mostly in old code that used interface or package as a variable name.`
          },
          {
            heading: `6.3 with, arguments.callee and deleting variables`,
            paragraphs: [
              `The with statement adds an object's properties to the scope chain, so a bare name like price could mean a local variable or a property of the object. Engines cannot tell which at compile time, so it blocks optimisation, and readers cannot tell either. Strict mode forbids it with "Strict mode code may not include a with statement".`,
              `arguments.callee referred to the running function itself, a trick from the days of anonymous recursion. It is now an error in strict mode: use a named function expression instead. Similarly, delete on a plain variable name is a SyntaxError, and eval and arguments cannot be used as identifiers.`
            ],
            analogy: `Throwing every document from a drawer onto your desk and then searching by label alone. The label "invoice" might now mean three different papers.`,
            code: `function compile(label, source) {
  try {
    console.log(label + ": " + new Function(source)());
  } catch (error) {
    console.log(label + ": " + error.name + ": " + error.message);
  }
}

compile("sloppy with", "with ({ price: 10 }) { return price; }");
compile("strict with", '"use strict"; with ({ price: 10 }) { return price; }');
compile("sloppy callee", "return typeof (function () { return arguments.callee; })();");
compile("strict callee", '"use strict"; return (function () { return arguments.callee; })();');
compile("strict delete", '"use strict"; var x = 1; delete x;');
compile("strict eval as a name", '"use strict"; var eval = 1;');

const factorial = function fact(n) {
  return n <= 1 ? 1 : n * fact(n - 1);
};
console.log(factorial(5));`,
            output: `Seven lines: "sloppy with: 10", "SyntaxError: Strict mode code may not include a with statement", "sloppy callee: function", a TypeError starting "'caller', 'callee', and 'arguments' properties may not be accessed on strict mode functions", "SyntaxError: Delete of an unqualified identifier in strict mode.", "SyntaxError: Unexpected eval or arguments in strict mode" and finally 120 from the named function expression, which is the modern replacement for callee.`,
            note: `If you find a with statement in legacy code, the usual fix is a short local variable: const p = order.price.`
          }
        ]
      },
      {
        heading: `7. Using strict mode in real projects`,
        paragraphs: [
          `Most new code is strict already because it lives in modules or classes. For classic scripts and older Node files, add the directive. If a whole file is not ready, use function-level directives in the new code first, then move up.`,
          `Before you decide, correct a few claims. Strict mode does not add runtime cost. If anything it helps engines, because it removes features such as with and the linked arguments object that make code harder to optimise. It does not make your program secure: it does not sandbox anything and does not stop injection or unsafe input. It does not make variables immutable either: const does that for bindings, and Object.freeze does it for objects.`,
          `What it does give you is earlier, more honest errors and a smaller set of surprising behaviours. For a codebase of any size, that is worth taking.`
        ],
        analogy: `Wearing a seatbelt does not make a car faster or stop other drivers from making mistakes. It makes the consequences of a mistake smaller and easier to understand.`,
        code: `function sloppyConst() {
  const limit = 1;
  try {
    limit = 2;
  } catch (error) {
    return error.message;
  }
}

function strictConst() {
  "use strict";
  const limit = 1;
  try {
    limit = 2;
  } catch (error) {
    return error.message;
  }
}

console.log(sloppyConst());
console.log(strictConst());

function strictObject() {
  "use strict";
  const cart = { items: 1 };
  cart.items = 2;
  return cart.items;
}
console.log(strictObject());`,
        output: `Three lines: "Assignment to constant variable." twice (const behaves the same in both modes, so strict mode is not what makes bindings immutable) and "2" (strict mode does not freeze objects: the property was changed freely).`,
        note: `Do not confuse strict mode with immutability or security hardening. It is a set of guard rails for your own mistakes.`,
        mistakes: [
          `Skipping tests after enabling strict mode on legacy code. Some old code relied on sloppy behaviour, and it will throw.`,
          `Blaming strict mode for performance and leaving it off. Engines such as V8 run strict and sloppy code at comparable speed.`,
          `Adding the directive to files that are already modules.`
        ],
        subsections: [
          {
            heading: `7.1 Trying it in the console and the REPL`,
            paragraphs: [
              `The directive only affects the script it is part of, and each entry in a console is its own little script. In most browser consoles, typing "use strict" on its own line and pressing Enter does not carry over to later entries. To test strict behaviour, enter a multi-line snippet (Shift+Enter in most browsers) that starts with the directive, or wrap the test in a function that begins with it.`,
              `Node's REPL behaves the same: a lone "use strict" line has no lasting effect. To get a strict REPL, start Node with the --use_strict flag. The same flag also makes a script run in strict mode without editing its source, which is a quick way to test an old file.`
            ],
            analogy: `A rule written on one sticky note applies only to that task. To apply it to a whole day, you need to put it on the schedule for the day.`,
            code: `// Node REPL, default (sloppy). A lone directive does not stick:
// > "use strict"
// > score = 5
// 5

// Node REPL started with: node --use_strict
// > score = 5
// Uncaught ReferenceError: score is not defined

// Browser console: one multi-line entry (Shift+Enter between lines)
// "use strict"; function demo() { oops = 1; } demo();
// => Uncaught ReferenceError: oops is not defined`,
            output: `Plain Node REPL: the assignment succeeds and echoes 5. With --use_strict: "Uncaught ReferenceError: score is not defined". In the browser, the directive at the start of a single entry applies to that entry only.`,
            note: `For anything more than a quick experiment, put your test in a file with the directive at the top and run it.`
          },
          {
            heading: `7.2 Migrating a legacy file safely`,
            paragraphs: [
              `Add the directive to one file at a time, or wrap new code in a function with the directive. Run the page or tests and watch the console for ReferenceError, TypeError and SyntaxError. Typical fixes: declare the missing variable, bind or arrow-wrap callbacks that lost this, replace with and arguments.callee, and remove zero-padded numbers.`,
              `Tools help here. ESLint can flag undeclared variables with no-undef and enforce the directive with the strict rule, and TypeScript's alwaysStrict option adds it to every output file. If your project can move to ES modules, you get strict mode for free.`
            ],
            analogy: `Renovating a house room by room, rather than moving everyone out at once. You find the problems one door at a time, and the rest of the house stays usable.`,
            code: `(function () {
  "use strict";

  const taxRate = 0.18;

  function totalWithTax(subtotal) {
    return subtotal + subtotal * taxRate;
  }

  console.log(totalWithTax(100));
})();`,
            output: `The program prints 118. The wrapper function limits the strict directive and the variables to the block, so adding it to an old script file cannot affect anything outside.`,
            note: `A wrapper of this shape is the classic pattern for legacy scripts. Modules replaced it, but you will still see it in older code.`
          }
        ]
      }
    ],
    challenge: `Write a function checkInventory(items) that uses a for loop and accumulates the total quantity, and mark it strict at function level. Deliberately forget to declare the loop counter and see the error message. Then fix it. Finally, write a second function that tries to push to a frozen array, and catch and print the error.`,
    solution: `function checkInventory(items) {
  "use strict";
  let totalQuantity = 0;
  for (let i = 0; i < items.length; i++) {
    totalQuantity += items[i].quantity;
  }
  return totalQuantity;
}

function brokenInventory(items) {
  "use strict";
  let totalQuantity = 0;
  for (i = 0; i < items.length; i++) {
    totalQuantity += items[i].quantity;
  }
  return totalQuantity;
}

function addToFrozenList() {
  "use strict";
  const stock = Object.freeze(["pen"]);
  stock.push("ink");
}

const items = [{ quantity: 3 }, { quantity: 4 }];
console.log(checkInventory(items));

try {
  brokenInventory(items);
} catch (error) {
  console.log(error.name + ": " + error.message);
}

try {
  addToFrozenList();
} catch (error) {
  console.log(error.name + ": " + error.message);
}`,
    summary: [
      `Strict mode is an opt-in variant of JavaScript that turns silent mistakes into errors, forbids a few risky features and tightens some semantics.`,
      `Enable it with "use strict" as the first statement of a script or function body. In any other position it does nothing and does not warn you.`,
      `ES modules and class bodies are strict automatically. Classic scripts and CommonJS files are not.`,
      `The errors thrown are ReferenceError and TypeError at run time, plus SyntaxError for forbidden syntax such as with, duplicate parameters and legacy octal numbers.`,
      `Strict mode changes this in plain function calls to undefined, unlinks arguments from parameters and gives eval its own scope.`,
      `It does not slow code down, does not make bindings immutable and is not a security feature.`
    ],
    reviewQuestions: [
      {
        question: `Where must the "use strict" directive be placed to work?`,
        answer: `As the first statement of a script or function body, apart from comments and other directives. After any real statement it is just an unused string.`
      },
      {
        question: `What error does assigning to an undeclared variable throw in strict mode?`,
        answer: `A ReferenceError at run time, for example "ReferenceError: total is not defined". It is not a syntax error.`
      },
      {
        question: `Which kinds of code are strict without a directive?`,
        answer: `ES modules and class bodies. Code evaluated by a direct eval inside strict code inherits strictness as well.`
      },
      {
        question: `What is the value of this in a plain function call in strict mode?`,
        answer: `undefined. In sloppy mode it is the global object.`,
        code: `function plain() {
  "use strict";
  return this;
}
console.log(plain());   // undefined`
      }
    ],
    metaTitle: `JavaScript Strict Mode: use strict Explained | Learnbyte`,
    metaDescription: `Understand JavaScript strict mode: where the use strict directive works, what it changes, which code is strict by default, and real error messages from Node.`,
    keywords: [
      `javascript strict mode`,
      `use strict`,
      `javascript sloppy mode`,
      `strict mode errors`,
      `es modules strict`,
      `javascript directive prologue`
    ],
    level: `beginner`,
    readTime: 22,
    prerequisites: [
      `Hello, World in JavaScript, including how to run a file with Node.js`,
      `Statements, semicolons and comments from the code structure lesson`,
      `Basic familiarity with variables and functions`
    ],
    commonMistakes: [
      `Putting "use strict" after code and assuming it works.`,
      `Using a template literal or an escape sequence instead of the exact string.`,
      `Calling the errors syntax errors. They are ReferenceError and TypeError at run time.`,
      `Expecting strict mode to make performance worse or to make objects immutable.`,
      `Forgetting that concatenating files can extend one file's directive onto another.`,
      `Adding a directive to a function that has default or rest parameters.`
    ],
    bestPractices: [
      `Use ES modules for new code, which are strict automatically.`,
      `Otherwise put "use strict" at the very top of every script, or at the top of a wrapper function in legacy files.`,
      `Declare every variable with const or let.`,
      `Pair strict mode with ESLint (no-undef, strict) and, in TypeScript, enable strict and alwaysStrict.`,
      `Test legacy code after enabling the directive.`,
      `Use named function expressions instead of arguments.callee and local variables instead of with.`
    ],
    miniProject: {
      title: `A strict versus sloppy probe`,
      description: [
        `Build a small script that runs several snippets once in sloppy mode and once in strict mode, and prints both results side by side. It uses the Function constructor so each snippet is compiled on its own and a failure in one does not stop the others.`,
        `Add your own probes at the end of the list. Good candidates are writing to a frozen object, a duplicate parameter, or a with statement.`
      ],
      code: `const probes = [
  { name: "undeclared assignment", code: "probeLeak = 10; return typeof probeLeak;" },
  { name: "write to NaN", code: "NaN = 1; return 'ok';" },
  { name: "this in a plain call", code: "return typeof (function () { return this; })();" },
  { name: "delete a variable", code: "var x = 1; delete x; return 'ok';" },
  { name: "write to frozen object", code: "const o = Object.freeze({ a: 1 }); o.a = 2; return o.a;" }
];

function run(source, strict) {
  const body = (strict ? '"use strict"; ' : "") + source;
  try {
    return String(new Function(body)());
  } catch (error) {
    return error.name + ": " + error.message;
  }
}

for (const probe of probes) {
  // Strict first: a sloppy run can create a global that would hide the strict error.
  const strictResult = run(probe.code, true);
  const sloppyResult = run(probe.code, false);
  console.log(probe.name);
  console.log("  sloppy:", sloppyResult);
  console.log("  strict:", strictResult);
}`,
      output: `Five blocks of three lines. Undeclared assignment gives "number" in sloppy mode and a ReferenceError in strict mode. Writing to NaN gives "ok" versus a TypeError. The this probe gives "object" versus "undefined". Deleting a variable gives "ok" versus a SyntaxError. The frozen object returns 1 in sloppy mode and throws a TypeError in strict mode.`
    },
    faq: [
      {
        question: `Is "use strict" still needed in 2024 and later?`,
        answer: `Not in ES modules or classes, which are strict already. For classic scripts and CommonJS files it is still the way to get strict mode, and many codebases keep it for that reason.`
      },
      {
        question: `Does strict mode make JavaScript slower?`,
        answer: `No. It does not add runtime checks that cost noticeable time, and removing features like with can help optimisation. Choose it for correctness, not for speed.`
      },
      {
        question: `Can I turn strict mode off for one function?`,
        answer: `No. Strictness inherits inwards and there is no directive to reverse it. Put the sloppy code in a separate script instead.`
      },
      {
        question: `Does strict mode make my code secure?`,
        answer: `No. It prevents a few kinds of accident. It does not protect against malicious input, injection or untrusted code. Treat it as a way to catch mistakes, not as a security control.`
      }
    ],
    furtherReading: [
      { label: `MDN: Strict mode`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode` },
      { label: `MDN: Transitioning to strict mode`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode/Transitioning_to_strict_mode` },
      { label: `MDN: JavaScript modules`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules` },
      { label: `ECMAScript specification: strict mode code`, url: `https://tc39.es/ecma262/#sec-strict-mode-code` },
      { label: `Node.js: ECMAScript modules`, url: `https://nodejs.org/api/esm.html` },
      { label: `ESLint: strict rule`, url: `https://eslint.org/docs/latest/rules/strict` }
    ],
    related: [
      { label: `Hello, World: your first script`, path: `/javascript/v1/fundamentals/hello-world` },
      { label: `Code structure: statements, semicolons and comments`, path: `/javascript/v1/fundamentals/code-structure` },
      { label: `Variables`, path: `/javascript/v1/fundamentals/variables` },
      { label: `Functions`, path: `/javascript/v1/fundamentals/functions` }
    ]
  }
};
