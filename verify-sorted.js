const fs = require("fs");

const FILE = "all-ipv4-sorted.bin";
const TOTAL = 2 ** 32;

async function main() {
    const stats = fs.statSync(FILE);

    if (stats.size !== TOTAL * 4) {
        throw new Error("Incorrect file size!");
    }

    const stream = fs.createReadStream(FILE, {
        highWaterMark: 16 * 1024 * 1024
    });

    let expected = 0;
    let nextLog = 1_000_000_000;

    console.log("Starting full verification...");

    for await (const chunk of stream) {

        if (chunk.length % 4 !== 0) {
            throw new Error("Invalid binary record!");
        }

        for (let i = 0; i < chunk.length; i += 4) {

            const actual = chunk.readUInt32BE(i);

            if (actual !== expected) {
                throw new Error(
                    `Mismatch at position ${expected}: ` +
                    `expected ${expected}, got ${actual}`
                );
            }

            expected++;

            if (expected >= nextLog) {
                console.log(
                    "Verified:",
                    expected.toLocaleString()
                );

                nextLog += 1_000_000_000;
            }
        }
    }

    if (expected !== TOTAL) {
        throw new Error("Incorrect number of IP addresses!");
    }

    console.log("\nVERIFICATION SUCCESSFUL!");

    console.log({
        totalVerified: expected,
        firstIP: "0.0.0.0",
        lastIP: "255.255.255.255"
    });
}

main().catch(error => {
    console.error("Verification failed:", error.message);
    process.exitCode = 1;
});
