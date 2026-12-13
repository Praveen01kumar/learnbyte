// A classic mistake: this replaces the local variable `exports`, but Node still returns
// module.exports, which is untouched. Whoever requires this file receives an empty object.
exports = {
  hello() {
    return 'You will never see this function';
  },
};

// The fix is one line:  module.exports = { hello() { ... } };
