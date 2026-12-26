import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A repair shop halfway through the move`,
  description: [
    `This is what a project looks like in the middle of a migration. The setup block shows the original file with the business logic. In the program below, prices.js still is CommonJS with JSDoc types, notify.js is untouched and untyped, shop.ts has been converted from the old file, and index.ts is new.`,
    `Follow the traces. shop.ts uses export = because an old caller, legacy-report.js, still loads it with require. The untyped notify.js is wrapped at the place where it is imported. The growing object became an interface, and the constructor function became a class. One change in behaviour is included: the old code accepted unknown services and stored undefined as the price, the new code refuses them. In a real project that fix would get its own commit. As a next step, convert prices.js on your own and check that nothing else has to change.`
  ],
  setup: `// shop.js, before the migration
const prices = require("./prices");
const notify = require("./notify");

function Shop() {
  this.jobs = [];
}
Shop.prototype.accept = function (shoe, service, express) {
  const job = {};
  job.id = this.jobs.length + 1;
  job.shoe = shoe;
  job.euros = prices.priceOf(service, express);
  this.jobs.push(job);
  notify("accepted " + job.id);
  return job;
};
module.exports = Shop;`,
  code: `// file: prices.js
// @ts-check
/** @typedef {"sole" | "heel" | "stitching"} Service */

/** @satisfies {Record<Service, number>} */
const table = { sole: 32, heel: 14, stitching: 9 };

/**
 * @param {Service} service
 * @param {boolean} [express] costs half as much again
 * @returns {number}
 */
function priceOf(service, express) {
  return express ? table[service] * 1.5 : table[service];
}

/** @param {string} text @returns {text is Service} */
const isService = (text) => text in table;

module.exports = { priceOf, isService };
// file: notify.js
module.exports = function (message, channel) {
  console.log("[" + (channel || "desk") + "] " + message);
};
// file: shop.ts
import { priceOf, isService } from "./prices";
import untypedNotify from "./notify";

const notify: (message: string, channel?: string) => void = untypedNotify;

interface Job {
  readonly id: number;
  readonly shoe: string;
  readonly euros: number;
  done: boolean;
}

class Shop {
  private readonly jobs: Job[] = [];

  accept(shoe: string, service: string, express = false): Job | undefined {
    if (!isService(service)) {
      notify(\`we do not offer "\${service}"\`, "help");
      return undefined;
    }
    const job: Job = { id: this.jobs.length + 1, shoe, euros: priceOf(service, express), done: false };
    this.jobs.push(job);
    notify(\`accepted \${job.id}\`);
    return job;
  }

  finish(id: number): void {
    const job = this.jobs.find((candidate) => candidate.id === id);
    if (job === undefined) throw new Error(\`no job \${id}\`);
    job.done = true;
  }

  openTotal(): number {
    return this.jobs.filter((job) => !job.done).reduce((sum, job) => sum + job.euros, 0);
  }
}

export = Shop;
// file: legacy-report.js
const Shop = require("./shop");
exports.demo = function () {
  const shop = new Shop();
  shop.accept("clog", "heel");
  return "old report: " + shop.openTotal();
};
// file: index.ts
import Shop from "./shop";
import { demo } from "./legacy-report";

const shop = new Shop();
const boot = shop.accept("boot", "sole", true);
shop.accept("sandal", "stitching");
shop.accept("slipper", "embroidery");
if (boot) shop.finish(boot.id);
console.log("open:", shop.openTotal());
console.log(demo());`,
  compilerResult: `No errors.`,
  output: `[desk] accepted 1
[desk] accepted 2
[help] we do not offer "embroidery"
open: 9
[desk] accepted 1
old report: 14`
};
