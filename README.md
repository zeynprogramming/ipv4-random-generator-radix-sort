# IPv4 Random Generator & Radix Sort

## Project Description

This project generates all possible 32-bit IPv4 values
in pseudo-random order and sorts them in ascending order
using an external LSD Radix Sort algorithm.

The project processes exactly 4,294,967,296 IPv4 values.

Each IPv4 address is represented as a 4-byte unsigned
integer in Big-Endian format.

## Project Structure

- generate.js: Generates all IPv4 values in pseudo-random order.
- sort-ipv4.js: Sorts the binary input using four Radix Sort passes.
- verify-sorted.js: Verifies the complete sorted output.
- README.md: Project documentation.
- .gitignore: Excludes generated data files from Git.

## Requirements

- Node.js
- At least 55 GiB of free disk space recommended.
- At least 1 GiB of available RAM recommended.
- No external npm packages required.

## How to Run

### 1. Generate the random input

Run: node generate.js

Output: all-ipv4-random.bin

Expected size: 16 GiB.

The generator uses a reversible 32-bit Feistel-based
permutation to produce every IPv4 value exactly once
in pseudo-random order.

### 2. Sort the generated data

Run: node sort-ipv4.js

Input: all-ipv4-random.bin

Output: all-ipv4-sorted.bin

Expected size: 16 GiB.

The sorting algorithm uses four stable LSD Radix Sort
passes, processing one byte per pass.

Temporary files are stored in sort-temp and removed
after successful sorting.

### 3. Verify the sorted output

Run: node verify-sorted.js

The verification program checks all 4,294,967,296 values.

It verifies that:

- The first value is 0.0.0.0.
- Every next value is exactly one greater.
- No values are missing.
- No duplicate values exist.
- The last value is 255.255.255.255.

## Binary File Format

Each IPv4 address occupies exactly 4 bytes.

The bytes are stored in Big-Endian order.

For example:

192.168.1.5

is represented by four bytes:

192, 168, 1, 5

The final sorted output remains a binary file.
Text conversion is not required.

## Generated Files

The generated binary files are intentionally excluded
from Git because of their large size.

They can be recreated by running the generator
and sorting programs.

## Dependencies

Only Node.js built-in modules are used:

- fs
- path
