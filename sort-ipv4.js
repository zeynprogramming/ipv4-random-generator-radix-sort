
const fs = require("fs");
const path = require("path");

const INPUT = "all-ipv4-random.bin";
const OUTPUT = "all-ipv4-sorted.bin";
const TEMP = "sort-temp";

const TOTAL_BYTES = 2 ** 32 * 4;
const READ_SIZE = 16 * 1024 * 1024;
const BUCKET_SIZE = 1024 * 1024;
const BUCKETS = 256;

function writeAll(fd, buffer, position) {
  let written = 0;

  while (written < buffer.length) {
    written += fs.writeSync(
      fd,
      buffer,
      written,
      buffer.length - written,
      position + written
    );
  }
}

function sortPass(source, destination, pass) {
  console.log(`\nPass ${pass + 1}/4: counting...`);

  const counts = new Float64Array(BUCKETS);
  const readBuffer = Buffer.alloc(READ_SIZE);
  const inputFd = fs.openSync(source, "r");

  for (let pos = 0; pos < TOTAL_BYTES; pos += READ_SIZE) {
    const size = Math.min(READ_SIZE, TOTAL_BYTES - pos);
    fs.readSync(inputFd, readBuffer, 0, size, pos);

    for (let i = 0; i < size; i += 4) {
      counts[readBuffer[i + 3 - pass]]++;
    }
  }

  const offsets = new Float64Array(BUCKETS);
  let total = 0;

  for (let b = 0; b < BUCKETS; b++) {
    offsets[b] = total;
    total += counts[b] * 4;
  }

  console.log(`Pass ${pass + 1}/4: distributing...`);

  const outputFd = fs.openSync(destination, "w");
  fs.ftruncateSync(outputFd, TOTAL_BYTES);

  const buffers = Array.from(
    { length: BUCKETS },
    () => Buffer.allocUnsafe(BUCKET_SIZE)
  );

  const used = new Uint32Array(BUCKETS);
  const positions = offsets.slice();

  function flush(bucket) {
    const length = used[bucket];

    if (length === 0) return;

    writeAll(
      outputFd,
      buffers[bucket].subarray(0, length),
      positions[bucket]
    );

    positions[bucket] += length;
    used[bucket] = 0;
  }

  try {
    for (let pos = 0; pos < TOTAL_BYTES; pos += READ_SIZE) {
      const size = Math.min(READ_SIZE, TOTAL_BYTES - pos);
      fs.readSync(inputFd, readBuffer, 0, size, pos);

      for (let i = 0; i < size; i += 4) {
        const bucket = readBuffer[i + 3 - pass];
        const target = buffers[bucket];
        let p = used[bucket];

        target[p++] = readBuffer[i];
        target[p++] = readBuffer[i + 1];
        target[p++] = readBuffer[i + 2];
        target[p++] = readBuffer[i + 3];

        used[bucket] = p;

        if (p === BUCKET_SIZE) {
          flush(bucket);
        }
      }

      if (pos % (1024 * 1024 * 1024) === 0) {
        console.log(
          `Processed: ${Math.round(pos / 1024 / 1024 / 1024)} GB`
        );
      }
    }

    for (let b = 0; b < BUCKETS; b++) {
      flush(b);
    }
  } finally {
    fs.closeSync(inputFd);
    fs.closeSync(outputFd);
  }

  console.log(`Pass ${pass + 1}/4 completed.`);
}

function main() {
  if (!fs.existsSync(INPUT)) {
    throw new Error("Input file not found.");
  }

  if (fs.statSync(INPUT).size !== TOTAL_BYTES) {
    throw new Error("Incorrect input file size.");
  }

  fs.mkdirSync(TEMP, { recursive: true });

  let source = INPUT;

  for (let pass = 0; pass < 4; pass++) {
    const destination = pass === 3
      ? OUTPUT
      : path.join(TEMP, `pass-${pass}.bin`);

    sortPass(source, destination, pass);

    if (source !== INPUT && fs.existsSync(source)) {
      fs.unlinkSync(source);
    }

    source = destination;
  }

  fs.rmSync(TEMP, { recursive: true, force: true });

  console.log("\nSORTING COMPLETED!");
  console.log(`Result: ${OUTPUT}`);
  console.log(`Size: ${fs.statSync(OUTPUT).size} bytes`);
}

main();
