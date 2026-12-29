"use strict";
const QuizNumbers = typeof module !== "undefined" && module.exports ? require("./engine.js") : NumberEngine;
const QuizEngine = (() => {
  function integer(min, max, random) { return Math.floor(random() * (max - min + 1)) + min; }
  function generate(level, random = Math.random) {
    if (!["easy", "medium", "hard"].includes(level)) throw new Error("Choose a difficulty.");
    const easy = level === "easy";
    const max = easy ? 15 : level === "medium" ? 255 : 65535;
    if (!easy && random() < (level === "hard" ? .45 : .3)) {
      const n = integer(-128, 127, random);
      const encode = random() < .5;
      const bits = ((n + 256) % 256).toString(2).padStart(8, "0");
      return encode
        ? { prompt: "Encode " + n + " as 8-bit two's complement.", expected: bits, type: "bits", explanation: QuizNumbers.signed(String(n), "encode").steps.join(" ") }
        : { prompt: "Decode " + bits + " as signed 8-bit decimal.", expected: String(n), type: "signed", explanation: QuizNumbers.signed(bits, "decode").steps.join(" ") };
    }
    const bases = easy ? [2, 10] : [2, 10, 16];
    const from = bases[integer(0, bases.length - 1, random)];
    const choices = bases.filter(b => b !== from);
    const to = choices[integer(0, choices.length - 1, random)];
    const value = integer(0, max, random).toString(from).toUpperCase();
    const result = QuizNumbers.convert(value, from, to);
    return { prompt: "Convert " + value + " from " + QuizNumbers.names[from] + " to " + QuizNumbers.names[to] + ".", expected: result.result, type: "base", base: to, explanation: result.steps.join(" ") };
  }
  function check(question, raw) {
    const answer = String(raw).trim().toUpperCase();
    if (!answer) throw new Error("Enter an answer first.");
    if (question.type === "bits") {
      if (!/^[01]{8}$/.test(answer)) throw new Error("Enter exactly 8 binary digits.");
      return answer === question.expected;
    }
    if (question.type === "signed") {
      if (!/^-?[0-9]{1,3}$/.test(answer) || Number(answer) < -128 || Number(answer) > 127) throw new Error("Enter a decimal integer from -128 to 127.");
      return Number(answer) === Number(question.expected);
    }
    return QuizNumbers.parse(answer, question.base) === QuizNumbers.parse(question.expected, question.base);
  }
  return { generate, check, roundLength: 10 };
})();
if (typeof module !== "undefined" && module.exports) module.exports = QuizEngine;

