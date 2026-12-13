// Module-level state: this variable lives as long as the process does, because the
// module is only evaluated once and then cached.
let ticketsIssued = 0;

// Attaching properties to `exports` is fine. It is the same object as module.exports.
exports.issue = function issue() {
  ticketsIssued += 1;
  return ticketsIssued;
};

exports.issued = function issued() {
  return ticketsIssued;
};
