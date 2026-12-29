"use strict";
const assert = require("node:assert/strict");
const quiz = require("./quiz.js");
let seed = 42;
function random() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
let checks = 0;
function check(condition) { assert.ok(condition); checks++; }
for (const level of ["easy", "medium", "hard"]) {
  let signed = 0, hex = 0;
  for (let i = 0; i < 1000; i++) {
    const question = quiz.generate(level, random);
    check(quiz.check(question, question.expected));
    check(Boolean(question.explanation));
    if (question.type !== "base") signed++;
    if (question.prompt.includes("Hexadecimal") || question.base === 16) hex++;
  }
  if (level === "easy") { check(signed === 0); check(hex === 0); }
  else { check(signed > 0); check(hex > 0); }
}
const binary = { type: "base", base: 2, expected: "101" };
check(quiz.check(binary, " 00101 "));
check(!quiz.check(binary, "100"));
assert.throws(() => quiz.check(binary, "102"));
assert.throws(() => quiz.check(binary, ""));
const bits = { type: "bits", expected: "11111111" };
check(!quiz.check(bits, "00000000"));
assert.throws(() => quiz.check(bits, "1"));
const signed = { type: "signed", expected: "-128" };
check(quiz.check(signed, "-128"));
check(!quiz.check(signed, "127"));
assert.throws(() => quiz.check(signed, "128"));
assert.throws(() => quiz.generate("unknown"));
console.log("Quiz passed " + checks + " checks plus validation assertions.");
