import assert from "node:assert/strict";
import test from "node:test";
import { decodeRow } from "./barcode.js";

// Construct reference symbols from digit bit patterns, independently of the run-width decoder.
const left = ["0001101", "0011001", "0010011", "0111101", "0100011",
  "0110001", "0101111", "0111011", "0110111", "0001011"];
const invert = bits => bits.replace(/[01]/g, bit => bit === "0" ? "1" : "0");

function symbol(digits, parity) {
  const encoded = [...digits].map((digit, index) => {
    const bits = left[digit];
    if (index >= 6) return invert(bits);
    return parity[index] === "G" ? [...invert(bits)].reverse().join("") : bits;
  });
  const row = "000000000101" + encoded.slice(0,6).join("") + "01010" +
    encoded.slice(6).join("") + "101000000000";
  return [...row].flatMap(bit => Array(4).fill(bit === "1"));
}

test("UPC-A preserves leading zeros in EAN-13 form", () => {
  assert.equal(decodeRow(symbol("302990110227", "LLLLLL")), "0302990110227");
});

test("EAN-13 decodes mixed parity", () => {
  assert.equal(decodeRow(symbol("006381333931", "LGLLGG")), "4006381333931");
});

test("rejects a bad check digit and blank camera frames", () => {
  assert.equal(decodeRow(symbol("302990110228", "LLLLLL")), "");
  assert.equal(decodeRow(Array(400).fill(false)), "");
});
