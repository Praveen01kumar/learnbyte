var legacyCart = (function () {
  var items = [];
  var total = 0;
  function add(name, price) {
    items.push(name);
    total += price;
    return items.length;
  }
  return {
    add: add,
    summary: function () { return items.join('+') + '=' + total; }
  };
})();

legacyCart.add('pen', 3);
legacyCart.add('book', 12);
console.log(legacyCart.summary());

const handlersLegacy = [];
for (var n = 1; n <= 3; n++) {
  handlersLegacy.push(function () { return n; });
}
const handlersModern = [];
for (let m = 1; m <= 3; m++) {
  handlersModern.push(() => m);
}
console.log(handlersLegacy.map((h) => h()), handlersModern.map((h) => h()));
console.log(typeof total, typeof items);