// Buffers: raw bytes. Network packets, files and hashes all arrive as Buffers.
// Scenario: a bus ticket counter that stores one ticket as a compact binary record.

// ---- 1. Strings are not bytes -------------------------------------------------------
const word = 'Pune';
const greeting = 'नमस्ते';
console.log(word.length, Buffer.byteLength(word)); // ASCII: one byte per character
console.log(greeting.length, Buffer.byteLength(greeting)); // Devanagari: 3 bytes per code point
console.log(Buffer.from('hi!')); // <Buffer 68 69 21>

// ---- 2. Encodings: the same bytes, different text -----------------------------------
const token = Buffer.from('Seat 14A, Window', 'utf8');
console.log('hex:       ', token.toString('hex'));
console.log('base64:    ', token.toString('base64'));
const odd = Buffer.from([0xfb, 0xff, 0xfe]); // bytes that need the two awkward base64 characters
console.log('standard base64:', odd.toString('base64'), '| base64url:', odd.toString('base64url')); // - and _ replace + and /, safe inside URLs
console.log('round trip:', Buffer.from(token.toString('base64'), 'base64').toString('utf8'));
console.log('latin1 view of "é":', Buffer.from('é').toString('latin1')); // reading UTF-8 bytes with the wrong codec

// ---- 3. Create, fill, slice ---------------------------------------------------------
const blank = Buffer.alloc(6); // zero-filled, always safe
console.log(blank, Buffer.alloc(4, 0xff), Buffer.alloc(5, 'ab'));

const original = Buffer.from('PUNE-MUMBAI');
const view = original.subarray(0, 4); // NOT a copy: same memory
view[0] = 0x4d; // 'M'
console.log(original.toString(), '<- changed through the view');
const copy = Buffer.from(original); // a real copy
copy[0] = 0x50;
console.log(original.toString(), copy.toString());

// ---- 4. Join and compare ------------------------------------------------------------
const joined = Buffer.concat([Buffer.from('TICKET:'), Buffer.from([0x00, 0x2a])]);
console.log(joined, joined.length);
console.log(Buffer.from('abc').equals(Buffer.from('abc')), Buffer.compare(Buffer.from('a'), Buffer.from('b')));

// ---- 5. A binary protocol: pack and unpack a ticket ---------------------------------
// layout: magic(2) | version(1) | seat(2, big-endian) | fare in paise(4, little-endian) | name length(1) | name
function packTicket(ticket) {
  const name = Buffer.from(ticket.passenger, 'utf8');
  const buf = Buffer.alloc(10 + name.length);
  buf.writeUInt16BE(0x4c42, 0); // 'LB'
  buf.writeUInt8(1, 2);
  buf.writeUInt16BE(ticket.seat, 3);
  buf.writeUInt32LE(Math.round(ticket.fare * 100), 5);
  buf.writeUInt8(name.length, 9);
  name.copy(buf, 10);
  return buf;
}

function unpackTicket(buf) {
  if (buf.readUInt16BE(0) !== 0x4c42) throw new Error('Not a ticket packet');
  const nameLength = buf.readUInt8(9);
  return {
    version: buf.readUInt8(2),
    seat: buf.readUInt16BE(3),
    fare: buf.readUInt32LE(5) / 100,
    passenger: buf.toString('utf8', 10, 10 + nameLength),
  };
}

const packet = packTicket({ passenger: 'Meera Nair', seat: 14, fare: 349.5 });
console.log(packet);
console.log(unpackTicket(packet));
try {
  unpackTicket(Buffer.from('garbage-bytes'));
} catch (err) {
  console.log('Rejected:', err.message);
}

// ---- 6. Gotchas ---------------------------------------------------------------------
// Cutting a multi-byte character in half gives the replacement character (U+FFFD)
const cut = Buffer.from('नमस्ते').subarray(0, 4);
console.log(JSON.stringify(cut.toString()));
console.log(JSON.stringify(Buffer.from('ok'))); // Buffers serialise to { type, data }

// Output:
// 4 4
// 6 18
// <Buffer 68 69 21>
// hex:        53656174203134412c2057696e646f77
// base64:     U2VhdCAxNEEsIFdpbmRvdw==
// standard base64: +//+ | base64url: -__-
// round trip: Seat 14A, Window
// latin1 view of "é": Ã©
// <Buffer 00 00 00 00 00 00> <Buffer ff ff ff ff> <Buffer 61 62 61 62 61>
// MUNE-MUMBAI <- changed through the view
// MUNE-MUMBAI PUNE-MUMBAI
// <Buffer 54 49 43 4b 45 54 3a 00 2a> 9
// true -1
// <Buffer 4c 42 01 00 0e 86 88 00 00 0a 4d 65 65 72 61 20 4e 61 69 72>
// { version: 1, seat: 14, fare: 349.5, passenger: 'Meera Nair' }
// Rejected: Not a ticket packet
// "न�"
// {"type":"Buffer","data":[111,107]}
