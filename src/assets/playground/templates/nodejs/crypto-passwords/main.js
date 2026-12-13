// The crypto module: hashes, signatures, random ids and safe password storage.
// Scenario: a small hostel portal that stores logins and verifies webhook messages from a payment desk.

const crypto = require('crypto');

// ---- 1. Hashing: a one-way fingerprint ----------------------------------------------
// Same input, same output. Change one letter and the whole digest changes.
console.log(crypto.createHash('sha256').update('abc').digest('hex'));
console.log(crypto.createHash('sha256').update('abd').digest('hex'));
console.log(crypto.createHash('md5').update('abc').digest('hex'), '<- md5/sha1 are fine for checksums, never for passwords');
console.log('digest as base64:', crypto.createHash('sha256').update('abc').digest('base64'));

// ---- 2. HMAC: proves a message came from someone who knows the secret ---------------
const WEBHOOK_SECRET = 'demo-secret-do-not-reuse'; // in real code this comes from an env variable
const payload = JSON.stringify({ student: 'S-204', paid: 3500 });

function sign(body) {
  return crypto.createHmac('sha256', WEBHOOK_SECRET).update(body).digest('hex');
}

const signature = sign(payload);
console.log('signature length:', signature.length);

function isValid(body, receivedHex) {
  const expected = Buffer.from(sign(body), 'hex');
  const received = Buffer.from(receivedHex, 'hex');
  // timingSafeEqual needs equal lengths and takes the same time however many bytes match,
  // which stops attackers from guessing a signature byte by byte.
  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}
console.log('genuine message accepted?', isValid(payload, signature));
console.log('tampered message accepted?', isValid(payload.replace('3500', '9500'), signature));

// ---- 3. Random values -----------------------------------------------------------------
const id = crypto.randomUUID();
console.log('looks like a v4 UUID?', /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id));
console.log('random token length:', crypto.randomBytes(16).toString('hex').length, '(32 hex chars = 16 bytes)');
const dice = crypto.randomInt(1, 7); // 1..6, the upper bound is exclusive
console.log('dice between 1 and 6?', dice >= 1 && dice <= 6);
// Math.random() is NOT suitable for tokens or passwords: it is predictable.

// ---- 4. Password storage: salt + slow hash --------------------------------------------
// A fast hash lets an attacker try billions of guesses per second. PBKDF2 repeats the work on
// purpose. 10_000 rounds keeps this demo quick in the browser; real systems use far more
// (OWASP currently suggests 600_000 rounds for PBKDF2-HMAC-SHA256) or scrypt/argon2.
const ITERATIONS = 10_000;

function hashPassword(password) {
  const salt = crypto.randomBytes(16); // unique per user, so equal passwords look different
  const hash = crypto.pbkdf2Sync(password, salt, ITERATIONS, 32, 'sha256');
  return `${ITERATIONS}:${salt.toString('hex')}:${hash.toString('hex')}`;
}

function verifyPassword(password, stored) {
  const [rounds, saltHex, hashHex] = stored.split(':');
  const candidate = crypto.pbkdf2Sync(password, Buffer.from(saltHex, 'hex'), Number(rounds), 32, 'sha256');
  return crypto.timingSafeEqual(candidate, Buffer.from(hashHex, 'hex'));
}

const stored = hashPassword('correct horse battery');
const storedAgain = hashPassword('correct horse battery');
console.log('stored record has 3 parts:', stored.split(':').length === 3);
console.log('same password, different records:', stored !== storedAgain);
console.log('right password:', verifyPassword('correct horse battery', stored));
console.log('wrong password:', verifyPassword('correct horse batterz', stored));

// The async version keeps a real server responsive while the work is done
const { promisify } = require('util');
const pbkdf2 = promisify(crypto.pbkdf2);
pbkdf2('hunter2', 'fixed-salt', 1000, 16, 'sha256').then((key) => {
  console.log('async pbkdf2 key (fixed salt, deterministic):', key.toString('hex'));
});

// Output (random values differ per run, the checks below are always the same):
// ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad
// a52d159f262b2c6ddb724a61840befc36eb30c88877a4030b65cbe86298449c9
// 900150983cd24fb0d6963f7d28e17f72 <- md5/sha1 are fine for checksums, never for passwords
// digest as base64: ungWv48Bz+pBQUDeXa4iI7ADYaOWF3qctBD/YfIAFa0=
// signature length: 64
// genuine message accepted? true
// tampered message accepted? false
// looks like a v4 UUID? true
// random token length: 32 (32 hex chars = 16 bytes)
// dice between 1 and 6? true
// stored record has 3 parts: true
// same password, different records: true
// right password: true
// wrong password: false
// async pbkdf2 key (fixed salt, deterministic): d483ed88426ad44ab8c4a9d899842b03
