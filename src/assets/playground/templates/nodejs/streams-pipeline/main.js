// Streams: process data piece by piece instead of loading everything into memory.
// Scenario: a parcel scanner emits CSV lines; we parse them, keep the late ones and write a report.

const { Readable, Transform, Writable } = require('stream');
const { pipeline } = require('stream/promises');
const { once } = require('events');
const fs = require('fs');

// ---- 1. Readable -> Transform -> Transform -> Writable --------------------------------
const scanLines = [
  'PK1001,Jaipur,2024-03-01T09:00,2024-03-01T08:30',
  'PK1002,Udaipur,2024-03-01T11:45,2024-03-01T10:00',
  'PK1003,Kota,2024-03-01T12:00,2024-03-01T12:00',
  'PK1004,Ajmer,2024-03-02T09:10,2024-03-01T18:00',
];

// objectMode lets chunks be real JavaScript values instead of Buffers/strings
const parseCsv = new Transform({
  objectMode: true,
  transform(line, _encoding, callback) {
    const [id, city, arrived, promised] = line.split(',');
    callback(null, { id, city, delayMin: (new Date(arrived) - new Date(promised)) / 60000 });
  },
});

const onlyLate = new Transform({
  objectMode: true,
  transform(parcel, _encoding, callback) {
    if (parcel.delayMin > 0) callback(null, parcel); // push it on
    else callback(); // swallow it: nothing is pushed
  },
});

const report = [];
const collect = new Writable({
  objectMode: true,
  write(parcel, _encoding, callback) {
    report.push(`${parcel.id} (${parcel.city}) is ${parcel.delayMin} min late`);
    callback();
  },
});

async function lateParcels() {
  // pipeline connects the streams, forwards errors and destroys everything if one part fails.
  // Plain .pipe() does NOT forward errors, which is why you should prefer pipeline().
  await pipeline(Readable.from(scanLines), parseCsv, onlyLate, collect);
  console.log(report);
}

// ---- 2. Backpressure: a slow consumer must be able to slow the producer down ----------
async function backpressure() {
  const slow = new Writable({
    objectMode: true,
    highWaterMark: 2, // buffer at most 2 objects
    write(item, _encoding, callback) {
      setTimeout(callback, 5); // pretend each write takes 5ms
    },
  });

  for (let i = 1; i <= 6; i++) {
    const roomLeft = slow.write({ box: i });
    console.log(`write box ${i}: buffer has room? ${roomLeft}`);
    if (!roomLeft) {
      await once(slow, 'drain'); // stop producing until the buffer empties
      console.log('  drained, continuing');
    }
  }
  slow.end();
  await once(slow, 'finish');
  console.log('slow writer finished');
}

// ---- 3. An async generator as a source ---------------------------------------------------
// Readable.from() accepts any (async) iterable. A generator is the easiest way to write a
// producer: it yields values when asked, so nothing is read ahead of time.
async function* sensorReadings() {
  for (const celsius of [21.5, 22.0, 35.5, 23.1]) {
    await new Promise((resolve) => setTimeout(resolve, 2)); // pretend the sensor takes a moment
    yield { celsius };
  }
}

async function withGenerator() {
  const alerts = [];
  const hotOnly = new Transform({
    objectMode: true,
    transform(reading, _encoding, callback) {
      callback(null, reading.celsius > 30 ? `ALERT ${reading.celsius}C` : undefined); // undefined pushes nothing
    },
  });
  const collectAlerts = new Writable({
    objectMode: true,
    write(alert, _encoding, callback) {
      alerts.push(alert);
      callback();
    },
  });
  await pipeline(Readable.from(sensorReadings()), hotOnly, collectAlerts);
  console.log('generator source:', alerts);
}

// ---- 4. Streams and files ----------------------------------------------------------------
async function fileCopy() {
  fs.writeFileSync('scans.txt', scanLines.join('\n'));
  await pipeline(fs.createReadStream('scans.txt'), fs.createWriteStream('scans-copy.txt'));
  console.log('copied bytes:', fs.statSync('scans-copy.txt').size, 'of', fs.statSync('scans.txt').size);
}

async function main() {
  await lateParcels();
  await backpressure();
  await withGenerator();
  await fileCopy();
}
main();

// Output:
// [
//   'PK1001 (Jaipur) is 30 min late',
//   'PK1002 (Udaipur) is 105 min late',
//   'PK1004 (Ajmer) is 910 min late'
// ]
// write box 1: buffer has room? true
// write box 2: buffer has room? false
//   drained, continuing
// write box 3: buffer has room? true
// write box 4: buffer has room? false
//   drained, continuing
// write box 5: buffer has room? true
// write box 6: buffer has room? false
//   drained, continuing
// slow writer finished
// generator source: [ 'ALERT 35.5C' ]
// copied bytes: 189 of 189
