// Regular expressions
// Scenario: cleaning up lines from a shop's SMS receipts.

const sms = 'Order #4821 shipped on 2025-03-14 to ravi.k@example.com, total Rs 1,499.50. Order #4822 pending.';

// 1. test, match, and the g flag
console.log(/shipped/.test(sms), /SHIPPED/i.test(sms));
console.log(sms.match(/#\d+/));                 // first match with details
console.log(sms.match(/#\d+/g));                // all matches, as strings

// 2. Character classes and quantifiers
console.log(sms.match(/\d{4}-\d{2}-\d{2}/)[0]);
console.log(sms.match(/Rs\s?[\d,]+(\.\d{2})?/)[0]);
console.log('colour color colr'.match(/colou?r/g));

// 3. Capture groups, named groups
const dateRe = /(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})/;
const { year, month, day } = sms.match(dateRe).groups;
console.log(`${day}/${month}/${year}`);

// 4. matchAll gives every match with its groups
for (const m of sms.matchAll(/Order #(?<id>\d+) (?<state>\w+)/g)) {
  console.log(m.groups.id, '->', m.groups.state, 'at index', m.index);
}

// 5. replace with a string, with groups, and with a function
console.log(sms.replace(/\d{4}-\d{2}-\d{2}/, '<date>').slice(0, 40));
console.log('2025-03-14'.replace(dateRe, '$<day>.$<month>.$<year>'));
console.log('rs 1,499.50 and rs 20'.replace(/rs\s?([\d,.]+)/gi, (_, amount) => `INR ${parseFloat(amount.replace(/,/g, '')).toFixed(2)}`));
console.log('a  lot   of   space'.replace(/\s+/g, ' '));

// 6. Anchors and validation: without ^ and $ you match a piece of the input
const pinOk = (s) => /^[1-9]\d{5}$/.test(s);
console.log(pinOk('560001'), pinOk('0560001'), pinOk('56000'), /\d{6}/.test('x5600011y'));

const emailLike = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
console.log(['a@b.io', 'no-at.com', 'two@@x.com'].map((e) => emailLike.test(e)));

// 7. Lookahead / lookbehind: match by context without consuming it
console.log('price: $40, cost: $15'.match(/(?<=\$)\d+/g));       // numbers preceded by $
console.log('MegaPhone9'.match(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/) !== null);  // password rule

// 8. Greedy vs lazy
const html = '<b>bold</b> and <i>italic</i>';
console.log(html.match(/<.+>/)[0]);
console.log(html.match(/<.+?>/g));

// 9. Pitfall: the g flag keeps state in lastIndex
const sticky = /cat/g;
console.log(sticky.test('cat'), sticky.lastIndex, sticky.test('cat'), sticky.lastIndex);   // true 3 false 0

// 10. split with a regex, and escaping user input
console.log('a1b22c333d'.split(/\d+/));
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
console.log(new RegExp(escapeRe('1+1=2?')).test('is 1+1=2?'), escapeRe('a.b'));
