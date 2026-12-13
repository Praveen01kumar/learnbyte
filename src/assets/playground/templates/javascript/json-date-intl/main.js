// JSON, Date and Intl
// Scenario: a bus-pass renewal record that must be saved, loaded and shown to people in different regions.

// ---------- JSON ----------
const pass = {
  holder: 'Tanvi Kulkarni',
  zone: 4,
  validTill: new Date(Date.UTC(2025, 2, 14, 9, 30)),
  tags: ['student', 'night'],
  balance: undefined,          // dropped
  notify: () => 'sms',         // dropped
  note: null,                  // kept
};
const text = JSON.stringify(pass);
console.log(text);
console.log(JSON.stringify(pass, null, 2).split('\n').length, 'lines when pretty printed');
console.log(JSON.stringify(pass, ['holder', 'zone']));                     // allow-list of keys
console.log(JSON.stringify(pass, (key, v) => key === 'zone' ? v * 10 : v)); // replacer function

// The round trip: Dates come back as strings, so revive them yourself
const plain = JSON.parse(text);
console.log(typeof plain.validTill, plain.validTill);
const revived = JSON.parse(text, (key, v) => key === 'validTill' ? new Date(v) : v);
console.log(revived.validTill instanceof Date, revived.validTill.getTime());

// toJSON lets a class decide its own shape
class Money {
  constructor(paise) { this.paise = paise; }
  toJSON() { return `INR ${(this.paise / 100).toFixed(2)}`; }
}
console.log(JSON.stringify({ fee: new Money(45050) }));

// Things JSON cannot hold
console.log(JSON.stringify({ seen: new Map([['a', 1]]), ids: new Set([1]), n: NaN, inf: Infinity }));
try { JSON.stringify({ big: 10n }); } catch (e) { console.log(e.name + ': ' + e.message); }
const loop = { name: 'loop' }; loop.self = loop;
try { JSON.stringify(loop); } catch (e) { console.log(e.message.split('\n')[0]); }

// ---------- Date (always compare in UTC to stay predictable) ----------
const d = new Date(Date.UTC(2024, 0, 31, 22, 15));        // months are 0-based: 0 = January
console.log(d.toISOString(), d.getTime());
console.log(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCDay());   // 2024 0 31 3 (Wednesday)
console.log(String(new Date('2024-13-45')));   // a bad date does not throw, you get 'Invalid Date'...

console.log("...and its time is NaN:", new Date("2024-13-45").getTime());

// Adding a month to the 31st overflows into the next month
const renew = new Date(d);
renew.setUTCMonth(renew.getUTCMonth() + 1);
console.log(renew.toISOString().slice(0, 10));            // 2024-03-02 (Feb 2024 has 29 days)

// Difference in whole days
const dayMs = 24 * 60 * 60 * 1000;
const expiry = new Date('2025-03-14T09:30:00Z');
console.log(Math.round((expiry - d) / dayMs), 'days from', d.toISOString().slice(0, 10));

// Parsing pitfall: date-only strings are UTC, date-time strings without Z are LOCAL time
console.log(new Date('2025-03-14').toISOString());

// ---------- Intl ----------
const fee = 1234567.5;
console.log(new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(fee));
console.log(new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(fee));
console.log(new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(fee).replace(/ /g, ' '));
console.log(new Intl.NumberFormat('en', { notation: 'compact' }).format(12400), new Intl.NumberFormat('en', { style: 'percent' }).format(0.256));

const fmt = (locale, opts) => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...opts }).format(expiry);
console.log(fmt('en-US', { dateStyle: 'long' }));
console.log(fmt('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }));
console.log(fmt('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }));

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
console.log(rtf.format(-1, 'day'), '|', rtf.format(3, 'hour'), '|', rtf.format(-2, 'week'));
console.log(new Intl.ListFormat('en', { type: 'conjunction' }).format(['Mon', 'Wed', 'Fri']));
const plural = new Intl.PluralRules('en');
console.log([1, 2].map((n) => `${n} ride${plural.select(n) === 'one' ? '' : 's'}`));
console.log(['zebra', 'Äpfel', 'apple'].sort(new Intl.Collator('de').compare));
