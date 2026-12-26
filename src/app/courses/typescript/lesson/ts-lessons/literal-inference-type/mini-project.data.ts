import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Typed navigation from one table`,
  description: [
    `A small site for a craft museum has a table of its pages. Paths may contain placeholders such as :id. From this one table the program derives the names of the pages, the parameters each page needs, and a function that builds links. A wrong page name or a missing parameter must not compile.`,
    `Each tool of the lesson has a task. The helper definePages has a const type parameter, so the table is written without as const. The type ParamNames takes the placeholders out of the exact path. The breadcrumbs keep their literals thanks to a constraint. Add a page with two placeholders and call linkTo without one of them to see the message.`
  ],
  code: `interface Page {
  path: string;
  title: string;
  menu?: boolean;
}

function definePages<const T extends Record<string, Page>>(pages: T): T {
  return pages;
}

const pages = definePages({
  home: { path: "/", title: "Welcome", menu: true },
  looms: { path: "/looms", title: "Our looms", menu: true },
  loom: { path: "/looms/:id", title: "Loom" },
  booking: { path: "/tours/:tour/book/:day", title: "Book a tour" },
});

type PageName = keyof typeof pages;

type ParamNames<Path extends string> =
  Path extends \`\${string}:\${infer Name}/\${infer Rest}\` ? Name | ParamNames<Rest>
  : Path extends \`\${string}:\${infer Name}\` ? Name
  : never;

type Params<N extends PageName> = Record<ParamNames<(typeof pages)[N]["path"]>, string>;

function linkTo<N extends PageName>(name: N, params: Params<N>): string {
  const values = new Map<string, string>(Object.entries(params));
  return pages[name].path.replace(/:(\\w+)/g, (_match, key: string) => {
    return encodeURIComponent(values.get(key) ?? "");
  });
}

function trail<T extends PageName>(...names: T[]): { names: T[]; text: string } {
  return { names, text: names.map((name) => pages[name].title).join(" > ") };
}

const menu = Object.values<Page>(pages).filter((page) => page.menu === true);
console.log("menu:", menu.map((page) => page.title).join(" | "));

console.log(linkTo("home", {}));
console.log(linkTo("loom", { id: "jacquard 3" }));
console.log(linkTo("booking", { tour: "evening", day: "friday" }));

const crumbs = trail("home", "looms", "loom");
const last: "home" | "looms" | "loom" = crumbs.names[crumbs.names.length - 1];
console.log(crumbs.text, \`(\${last})\`);`,
  compilerResult: `No errors.`,
  output: `menu: Welcome | Our looms
/
/looms/jacquard%203
/tours/evening/book/friday
Welcome > Our looms > Loom (loom)`
};
