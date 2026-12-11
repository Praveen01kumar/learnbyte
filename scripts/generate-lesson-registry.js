const ts = require('typescript'), fs = require('fs'), path = require('path');
process.chdir(path.resolve(__dirname, '..'));
const dir='src/app/courses/javascript/lesssion/js-lessons';
const files=fs.readdirSync(dir).filter(f=>f.endsWith('.data.ts')).sort();
const idToFile=Object.create(null);
for(const f of files){const out=ts.transpileModule(fs.readFileSync(path.join(dir,f),'utf8'),{compilerOptions:{module:'commonjs',target:'es2020'}});
 const m={exports:{}};new Function('module','exports','require',out.outputText)(m,m.exports,()=>({}));
 const [name,obj]=Object.entries(m.exports)[0];
 for(const id of Object.keys(obj)){ if(idToFile[id]!==undefined)throw new Error('dup '+id); idToFile[id]={file:f.replace('.data.ts',''),exp:name};}}
const files2=[...new Set(Object.values(idToFile).map(v=>v.file+'|'+v.exp))].map(s=>s.split('|'));
let o=`import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

type LessonRecord = Record<string, JavaScriptLesson>;

/**
 * Each lesson group is its own lazy chunk, so a reader only downloads the
 * lessons of the group they open. Regenerate with scripts/generate-lesson-registry.js
 * when a lesson id is added or moved.
 */
const lessonFileForId = new Map<string, string>([
`;
for(const [id,v] of Object.entries(idToFile).sort())o+=`  ['${id}', '${v.file}'],\n`;
o+=`]);

const loaders = new Map<string, () => Promise<LessonRecord>>([
`;
for(const [file,exp] of files2)o+=`  ['${file}', () => import('./${file}.data').then(m => m.${exp})],\n`;
o+=`]);

const cache = new Map<string, Promise<LessonRecord>>();

export function loadJavaScriptLesson(lessonId: string): Promise<JavaScriptLesson | undefined> {
  const file = lessonFileForId.get(lessonId);
  const loader = file ? loaders.get(file) : undefined;
  if (!file || !loader) {
    return Promise.resolve(undefined);
  }
  let pending = cache.get(file);
  if (!pending) {
    pending = loader();
    cache.set(file, pending);
  }
  return pending.then(record => (Object.prototype.hasOwnProperty.call(record, lessonId) ? record[lessonId] : undefined));
}
`;
fs.writeFileSync(dir+'/js-lessons.registry.ts',o);
console.log(Object.keys(idToFile).length,'ids');
