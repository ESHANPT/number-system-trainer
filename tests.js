"use strict";
const assert = require("node:assert/strict");
const engine = require("./engine.js");
let checks = 0;
function equal(actual, expected) { assert.equal(actual, expected); checks++; }
function invalid(fn) { assert.throws(fn); checks++; }
const bases = [2, 10, 16];
for (let n = 0; n <= 255; n++) {
  for (const from of bases) {
    for (const to of bases) {
      const result = engine.convert(n.toString(from), from, to);
      equal(result.result, n.toString(to).toUpperCase());
      equal(result.steps.length > 0, true);
    }
  }
}
for (let n = -128; n <= 127; n++) {
  const bits = engine.signed(String(n), "encode").result;
  equal(bits.length, 8);
  equal(bits, ((n + 256) % 256).toString(2).padStart(8, "0"));
  equal(engine.signed(bits, "decode").result, String(n));
}
equal(engine.signed("-1", "encode").result, "11111111");
equal(engine.signed("-128", "encode").result, "10000000");
equal(engine.signed("127", "encode").result, "01111111");
equal(engine.convert("255", 10, 16).result, "FF");
equal(engine.convert(" 00af ", 16, 10).result, "175");
equal(engine.convert("FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF", 16, 10).result, "340282366920938463463374607431768211455");
for (const [value, base] of [["", 2], ["102", 2], ["-1", 10], ["1.5", 10], ["G", 16], ["0xFF", 16], ["1".repeat(33), 2]]) {
  invalid(() => engine.convert(value, base, 10));
}
for (const value of ["-129", "128", "255", "", "1.5", "abc"]) invalid(() => engine.signed(value, "encode"));
for (const value of ["", "111", "111111112", "0000000x", "111111111"]) invalid(() => engine.signed(value, "decode"));
invalid(() => engine.convert("1", 8, 10));
invalid(() => engine.convert("1", 10, 8));
invalid(() => engine.signed("1", "unknown"));
console.log("Passed " + checks + " checks.");
