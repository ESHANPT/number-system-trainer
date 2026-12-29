"use strict";
const NumberEngine = (() => {
  const bases = [2, 10, 16];
  const names = { 2: "Binary", 10: "Decimal", 16: "Hexadecimal" };
  function parse(value, base) {
    if (!bases.includes(base)) throw new Error("Choose a supported base.");
    const s = String(value).trim().toUpperCase();
    if (!s) throw new Error("Enter a number.");
    if (s.length > 32) throw new Error("Use at most 32 digits.");
    const patterns = { 2: /^[01]+$/, 10: /^[0-9]+$/, 16: /^[0-9A-F]+$/ };
    if (!patterns[base].test(s)) throw new Error("Use only " + (base === 2 ? "0 and 1" : base === 10 ? "digits 0–9" : "digits 0–9 and letters A–F") + " for " + names[base].toLowerCase() + ".");
    let n = 0n;
    for (const c of s) n = n * BigInt(base) + BigInt(parseInt(c, 16));
    return n;
  }
  function format(n, base) { return n.toString(base).toUpperCase(); }
  function convert(value, from, to) {
    if (!bases.includes(to)) throw new Error("Choose a supported base.");
    const n = parse(value, from);
    const s = String(value).trim().toUpperCase();
    const steps = [];
    if (from === to) steps.push("The bases match, so the value stays the same.");
    else {
      if (from !== 10) {
        const terms = [...s].map((c, i) => parseInt(c, 16) + " × " + from + "^" + (s.length - 1 - i));
        steps.push("Expand by place value: " + terms.join(" + ") + " = " + n + ".");
      } else steps.push("Start with decimal " + n + ".");
      if (to !== 10) {
        let q = n;
        const digits = [];
        do {
          const r = Number(q % BigInt(to));
          const next = q / BigInt(to);
          const digit = r.toString(16).toUpperCase();
          steps.push(q + " ÷ " + to + " = " + next + " remainder " + digit + ".");
          digits.unshift(digit);
          q = next;
        } while (q > 0n);
        steps.push("Read the remainders from bottom to top: " + digits.join("") + ".");
      }
    }
    return { result: format(n, to), steps };
  }
  function signed(value, direction) {
    const s = String(value).trim();
    if (direction === "encode") {
      if (!/^-?[0-9]+$/.test(s) || s.length > 5) throw new Error("Enter a whole decimal number from -128 to 127.");
      const n = Number(s);
      if (n < -128 || n > 127) throw new Error("Decimal value must be between -128 and 127.");
      const magnitude = Math.abs(n).toString(2).padStart(8, "0");
      const inverted = [...magnitude].map(b => b === "0" ? "1" : "0").join("");
      const bits = ((n + 256) % 256).toString(2).padStart(8, "0");
      const steps = ["Write the magnitude in 8 bits: " + magnitude + "."];
      if (n < 0) steps.push("Invert every bit: " + inverted + ".", "Add 1: " + bits + ".");
      else steps.push("The number is nonnegative, so keep the bits unchanged.");
      return { result: bits, steps };
    }
    if (direction !== "decode") throw new Error("Choose a conversion direction.");
    if (!/^[01]{8}$/.test(s)) throw new Error("Enter exactly 8 binary digits (0 or 1).");
    const u = parseInt(s, 2);
    const n = s[0] === "1" ? u - 256 : u;
    return { result: String(n), steps: ["Read the bits as unsigned: " + u + ".", s[0] === "1" ? "The leading bit is 1. Subtract 256: " + u + " − 256 = " + n + "." : "The leading bit is 0, so the value is " + n + "."] };
  }
  return { parse, format, convert, signed, names };
})();
if (typeof module !== "undefined" && module.exports) module.exports = NumberEngine;
