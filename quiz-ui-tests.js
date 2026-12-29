"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
class Element {
  constructor() { this.value = ""; this.textContent = ""; this.hidden = false; this.children = []; this.handlers = {}; }
  addEventListener(type, fn) { this.handlers[type] = fn; }
  fire(type) { this.handlers[type]({ preventDefault() {} }); }
  replaceChildren(...children) { this.children = children; }
  append(...children) { this.children.push(...children); }
  focus() {}
  setAttribute() {}
}
const elements = new Map();
function element(id) {
  if (!elements.has(id)) elements.set(id, new Element());
  return elements.get(id);
}
element("difficulty").value = "easy";
const context = vm.createContext({ document: {
  getElementById: element, querySelectorAll: () => [], createElement: () => new Element()
}, Math });
for (const file of ["engine.js", "quiz.js", "app.js"]) {
  vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file });
}
const evaluate = source => vm.runInContext(source, context);
element("quiz-form").fire("submit");
assert.match(element("quiz-error").textContent, /Enter/);
assert.equal(element("score").textContent, "Score 0 / 0");
for (let i = 0; i < 10; i++) {
  const expected = evaluate("current.expected");
  const base = evaluate("current.base");
  element("answer").value = i % 2 === 0 ? expected : (expected === "0" ? "1" : "0");
  element("quiz-form").fire("submit");
  element("quiz-form").fire("submit");
  assert.equal(evaluate("total"), i + 1);
  assert.equal(element("next").hidden, false);
  element("next").fire("click");
}
assert.equal(element("score").textContent, "Score 5 / 10");
assert.equal(element("summary").hidden, false);
assert.equal(element("quiz-play").hidden, true);
assert.equal(element("mistakes").children.length, 5);
element("difficulty").value = "hard";
element("difficulty").fire("change");
assert.equal(element("score").textContent, "Score 0 / 0");
assert.equal(element("summary").hidden, true);
assert.equal(element("quiz-play").hidden, false);
assert.equal(element("progress").textContent, "Question 1 / 10");
element("reset").fire("click");
assert.equal(evaluate("mistakes.length"), 0);
console.log("Quiz interface flow passed.");
