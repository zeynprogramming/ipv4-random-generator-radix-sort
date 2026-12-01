
const fs = require("fs");

const TOTAL = 2 ** 32;
const OUTPUT = "all-ipv4-random.bin";

const SEED = 123456789;

function permute(x) {
  let left = x >>> 16;
  let right = x & 0xffff;

  for (let round = 0; round < 6; round++) {
    const key = (SEED + round * 2654435761) >>> 0;
    let f = Math.imul(right ^ key, 0x45d9f3b) >>> 0;
    f ^= f >>> 16;
    f &= 0xffff;

    const nextLeft = right;
    const nextRight = (left ^ f) & 0xffff;

    left = nextLeft;
    right = nextRight;
  }

  return ((left << 16) | right) >>> 0;
}

const output = fs.createWriteStream(OUTPUT);

let current = 0;
const BATCH_SIZE = 1024 * 1024;

function generate() {
  while (current < TOTAL) {
    const count = Math.min(BATCH_SIZE, TOTAL - current);
    const buffer = Buffer.allocUnsafe(count * 4);

    for (let i = 0; i < count; i++) {
      buffer.writeUInt32BE(permute(current), i * 4);
      current++;
    }

    if (!output.write(buffer)) {
      output.once("drain", generate);
      return;
    }

    if (current % (100 * 1024 * 1024) === 0) {
      console.log(`Generated: ${current.toLocaleString()}`);
    }
  }

  output.end();
}

output.on("finish", () => {
  console.log("Generation completed!");
});

generate();
