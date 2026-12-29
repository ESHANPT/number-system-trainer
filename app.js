"use strict";
const $ = id => document.getElementById(id);
function showWorking(target, result, suffix) {
  target.replaceChildren();
  const title = document.createElement("p");
  title.className = "result";
  title.textContent = result.result + suffix;
  const list = document.createElement("ol");
  result.steps.forEach(step => {
    const item = document.createElement("li");
    item.textContent = step;
    list.append(item);
  });
  target.append(title, list);
}
document.querySelectorAll("[data-mode]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-mode]").forEach(tab => {
      const active = tab === button;
      tab.setAttribute("aria-pressed", String(active));
      $(tab.dataset.mode).hidden = !active;
    });
  });
});
$("convert-form").addEventListener("submit", event => {
  event.preventDefault();
  $("convert-error").textContent = "";
  $("convert-output").replaceChildren();
  try {
    const to = Number($("to").value);
    const result = NumberEngine.convert($("number").value, Number($("from").value), to);
    showWorking($("convert-output"), result, " (base " + to + ")");
  } catch (error) { $("convert-error").textContent = error.message; }
});
$("direction").addEventListener("change", () => {
  $("signed-value").value = $("direction").value === "encode" ? "-1" : "11111111";
  $("signed-error").textContent = "";
  $("signed-output").replaceChildren();
});
$("signed-form").addEventListener("submit", event => {
  event.preventDefault();
  $("signed-error").textContent = "";
  $("signed-output").replaceChildren();
  try {
    const result = NumberEngine.signed($("signed-value").value, $("direction").value);
    showWorking($("signed-output"), result, $("direction").value === "encode" ? " (8 bits)" : " (decimal)");
  } catch (error) { $("signed-error").textContent = error.message; }
});


let score = 0, total = 0, current, answered = false;
let mistakes = [];
function updateScore() {
  $("score").textContent = "Score " + score + " / " + total;
  $("progress").textContent = "Question " + Math.min(total + (answered ? 0 : 1), QuizEngine.roundLength) + " / " + QuizEngine.roundLength;
}
function newQuestion() {
  current = QuizEngine.generate($("difficulty").value);
  answered = false;
  $("question").textContent = current.prompt;
  $("answer").value = "";
  $("answer").disabled = false;
  $("check").disabled = false;
  $("next").hidden = true;
  $("quiz-error").textContent = "";
  $("feedback").textContent = "";
  updateScore();
}
function restartRound() {
  score = 0;
  total = 0;
  mistakes = [];
  $("quiz-play").hidden = false;
  $("summary").hidden = true;
  $("mistakes").replaceChildren();
  newQuestion();
}
function finishRound() {
  $("quiz-play").hidden = true;
  $("summary").hidden = false;
  $("progress").textContent = "Round complete";
  $("no-mistakes").hidden = mistakes.length !== 0;
  const list = $("mistakes");
  list.replaceChildren();
  mistakes.forEach(mistake => {
    const item = document.createElement("li");
    const title = document.createElement("strong");
    title.textContent = "Question " + mistake.number + ": " + mistake.prompt;
    const detail = document.createElement("p");
    detail.textContent = "Your answer: " + mistake.answer + " · Correct answer: " + mistake.expected;
    const explanation = document.createElement("p");
    explanation.textContent = mistake.explanation;
    item.append(title, detail, explanation);
    list.append(item);
  });
  $("summary-title").focus();
}
$("quiz-form").addEventListener("submit", event => {
  event.preventDefault();
  if (answered) return;
  $("quiz-error").textContent = "";
  const answer = $("answer").value.trim().toUpperCase();
  let correct;
  try {
    correct = QuizEngine.check(current, answer);
  } catch (error) {
    $("quiz-error").textContent = error.message;
    return;
  }
  answered = true;
  total++;
  if (correct) score++;
  else mistakes.push({ number: total, prompt: current.prompt, answer, expected: current.expected, explanation: current.explanation });
  updateScore();
  $("feedback").textContent = correct ? "Correct! " + current.explanation : "Not quite. The answer is " + current.expected + ". " + current.explanation;
  $("answer").disabled = true;
  $("check").disabled = true;
  $("next").textContent = total === QuizEngine.roundLength ? "View results" : "Next question";
  $("next").hidden = false;
  $("next").focus();
});
$("next").addEventListener("click", () => {
  if (!answered) return;
  if (total === QuizEngine.roundLength) finishRound();
  else { newQuestion(); $("answer").focus(); }
});
$("difficulty").addEventListener("change", restartRound);
$("reset").addEventListener("click", () => { restartRound(); $("answer").focus(); });
restartRound();
