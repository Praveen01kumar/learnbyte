import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Permissions and roles: exclude or list?`,
  level: `intermediate`,
  paragraphs: [
    `Access rules are where Exclude looks most tempting and needs the most thought. Suppose editors may do everything but manage billing. Exclude<Permission, "billing"> is short and correct today.`,
    `Next month somebody adds "deleteAccount" to the union. Every type built with Exclude includes it from that moment, without a line in the change that mentions editors. A type written as a list would have left it out. The technical words are denylist and allowlist, and for anything related to security the allowlist is the safer default.`,
    `That does not make Exclude wrong. For labels, columns and filters you want new members to flow in, and forgetting one is the more likely bug. Decide by asking what should happen to a member that does not exist yet.`
  ],
  analogy: `"Everyone may enter except Tom" lets in every stranger who arrives tomorrow. "Anna and Bo may enter" does not. For a garden party the first is fine. For the room with the safe it is not.`,
  wrongCode: `type Permission = "read" | "write" | "publish" | "billing" | "deleteAccount";
type EditorByDenylist = Exclude<Permission, "billing">;
type EditorByAllowlist = "read" | "write" | "publish";

const surprise: EditorByDenylist = "deleteAccount";
const blocked: EditorByAllowlist = "deleteAccount";`,
  compilerError: `index.ts(6,7): error TS2322: Type '"deleteAccount"' is not assignable to type 'EditorByAllowlist'.`,
  code: `type Permission = "read" | "write" | "publish" | "billing" | "deleteAccount";
const editorPermissions = ["read", "write", "publish"] as const satisfies readonly Permission[];

type EditorPermission = (typeof editorPermissions)[number];
type NotForEditors = Exclude<Permission, EditorPermission>;

const refusals: Record<NotForEditors, string> = {
  billing: "ask the account owner",
  deleteAccount: "ask the account owner twice",
};

function tryAs(permission: Permission): string {
  if (permission === "billing" || permission === "deleteAccount") return refusals[permission];
  return \`editor may \${permission}\`;
}

console.log(tryAs("publish"));
console.log(tryAs("billing"));`,
  compilerResult: `No errors.`,
  output: `editor may publish
ask the account owner`,
  note: `The pattern in the correct version gives you both. Access is an explicit list, and Exclude produces the rest, so a new permission breaks the refusals table and forces a decision.`,
  mistakes: [
    `Using Exclude for access rights because it is shorter to type.`,
    `Treating such a type as protection. It guides your own code, while the server still has to check the actual request.`
  ],
  edgeCases: [
    `satisfies needs TypeScript 4.9. In older versions, drop it and assign the array to a second constant typed as readonly Permission[] to get the same check.`
  ],
  subsections: [
    {
      heading: `5.1 Narrowing a list of values to match`,
      level: `intermediate`,
      paragraphs: [
        `You have the type without the unwanted members and an array that still contains them. A filter with a type predicate brings the value in line with the type. The predicate states the result, and the test in its body has to agree with it.`,
        `For fixed exclusions, a named function reads best and can be reused in an if statement.`
      ],
      analogy: `The programme says "tonight without the choir". Somebody also has to tell the choir to stay at home, otherwise the programme is wrong and the stage is full.`,
      wrongCode: `type Role = "reporter" | "photographer" | "intern" | "bot";
type HumanRole = Exclude<Role, "bot">;

const team: Role[] = ["reporter", "bot", "intern"];
const invited: HumanRole[] = team.filter((role) => role !== "bot");`,
      compilerError: `index.ts(5,7): error TS2322: Type 'Role[]' is not assignable to type 'HumanRole[]'.
  Type 'Role' is not assignable to type 'HumanRole'.
    Type '"bot"' is not assignable to type 'HumanRole'.`,
      code: `type Role = "reporter" | "photographer" | "intern" | "bot";
type HumanRole = Exclude<Role, "bot">;

const isHuman = (role: Role): role is HumanRole => role !== "bot";

const lunch: Record<HumanRole, string> = {
  reporter: "soup",
  photographer: "sandwich",
  intern: "pasta",
};

const team: Role[] = ["reporter", "bot", "intern"];
console.log(team.filter(isHuman).map((role) => lunch[role]));`,
      compilerResult: `No errors.`,
      output: `[ 'soup', 'pasta' ]`,
      note: `Newer compilers, from 5.5 on, can infer the predicate in the wrong example and accept it (course only, not usable in this site's code). On 5.0 you need the explicit version.`
    },
    {
      heading: `5.2 A generic without() function`,
      level: `advanced`,
      paragraphs: [
        `The idea generalizes. A function takes a list and one member to leave out, and returns a list whose element type no longer includes that member. The second type parameter is constrained to the element type, so you can only remove what might be there.`,
        `Pass the list with as const or from a typed array of literals. If the elements are plain strings there is nothing to subtract from. The extends string on T matters too. Without it, X is not inferred as the literal "winter" but as the whole union, and the element type of the result collapses to never.`
      ],
      analogy: `You tell the florist "this bouquet, without the lilies". The florist points out that there are no lilies in it if you got the wrong bouquet, instead of nodding and charging you.`,
      wrongCode: `function without<T extends string, X extends T>(items: readonly T[], drop: X): Exclude<T, X>[] {
  return items.filter((item): item is Exclude<T, X> => item !== drop);
}

const seasons = ["spring", "summer", "autumn", "winter"] as const;
const open = without(seasons, "winter");
const closedSeason: (typeof open)[number] = "winter";
without(seasons, "monsoon");`,
      compilerError: `index.ts(7,7): error TS2322: Type '"winter"' is not assignable to type '"spring" | "summer" | "autumn"'.
index.ts(8,18): error TS2345: Argument of type '"monsoon"' is not assignable to parameter of type '"spring" | "summer" | "autumn" | "winter"'.`,
      code: `function without<T extends string, X extends T>(items: readonly T[], drop: X): Exclude<T, X>[] {
  return items.filter((item): item is Exclude<T, X> => item !== drop);
}

const seasons = ["spring", "summer", "autumn", "winter"] as const;
const open = without(seasons, "winter");

const prices: Record<(typeof open)[number], number> = { spring: 8, summer: 12, autumn: 8 };

console.log(open.map((season) => \`\${season} \${prices[season]}\`));`,
      compilerResult: `No errors.`,
      output: `[ 'spring 8', 'summer 12', 'autumn 8' ]`,
      note: `The return type is honest only because drop holds a single literal. If drop were typed as "winter" | "summer", the type would lose both while the filter removes one.`
    }
  ]
};
