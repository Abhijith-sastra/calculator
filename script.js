const expressionEl = document.getElementById("expression");
const resultEl = document.getElementById("result");

let current = "0";      // current entry being typed
let previous = null;    // stored operand
let operator = null;    // pending operator
let justEvaluated = false;
let waitingForOperand = false;

const OPERATORS = { "+": "+", "-": "−", "*": "×", "/": "÷" };

function formatNumber(n) {
  if (!isFinite(n)) return "Error";
  const rounded = parseFloat(n.toPrecision(12));
  let str = String(rounded);
  if (str.includes("e") || str.includes("E")) {
    return rounded.toExponential(6).replace(/\.?0+e/, "e");
  }
  return str;
}

function compute(a, b, op) {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/":
      if (b === 0) return null;
      return a / b;
  }
}

function updateDisplay() {
  if (previous !== null && operator) {
    expressionEl.textContent = `${formatNumber(previous)} ${OPERATORS[operator]}`;
  } else {
    expressionEl.textContent = "";
  }
  resultEl.textContent = current;
}

function inputDigit(digit) {
  if (justEvaluated) {
    current = digit === "." ? "0." : digit;
    previous = null;
    operator = null;
    justEvaluated = false;
  } else if (waitingForOperand) {
    current = digit === "." ? "0." : digit;
    waitingForOperand = false;
  } else if (digit === ".") {
    if (current === "Error") current = "0.";
    else if (!current.includes(".")) current += ".";
  } else {
    if (current === "0") current = digit;
    else if (current === "Error") current = digit;
    else if (current === "-0") current = "-" + digit;
    else current += digit;
  }
  updateDisplay();
}

function setOperator(op) {
  if (waitingForOperand) {
    operator = op;
    updateDisplay();
    return;
  }
  if (operator && previous !== null && !justEvaluated) {
    const operand2 = parseFloat(current);
    const result = compute(previous, operand2, operator);
    if (result === null) {
      showError();
      return;
    }
    previous = result;
    current = formatNumber(result);
  } else {
    previous = parseFloat(current);
  }
  operator = op;
  justEvaluated = false;
  waitingForOperand = true;
  updateDisplay();
}

function equals() {
  if (operator === null || previous === null) return;
  const operand2 = parseFloat(current);
  const result = compute(previous, operand2, operator);
  expressionEl.textContent =
    `${formatNumber(previous)} ${OPERATORS[operator]} ${formatNumber(operand2)} =`;
  if (result === null) {
    showError();
    return;
  }
  current = formatNumber(result);
  previous = null;
  operator = null;
  justEvaluated = true;
  waitingForOperand = false;
  updateDisplay();
}

function showError() {
  current = "Error";
  previous = null;
  operator = null;
  justEvaluated = false;
  waitingForOperand = false;
  updateDisplay();
}

function clearAll() {
  current = "0";
  previous = null;
  operator = null;
  justEvaluated = false;
  waitingForOperand = false;
  updateDisplay();
}

function backspace() {
  if (justEvaluated || current === "Error") {
    clearAll();
    return;
  }
  if (waitingForOperand) {
    clearAll();
    return;
  }
  current = current.length > 1 ? current.slice(0, -1) : "0";
  if (current === "-" ) current = "0";
  updateDisplay();
}

function negate() {
  if (current === "Error" || current === "0") return;
  current = current.startsWith("-") ? current.slice(1) : "-" + current;
  waitingForOperand = false;
  updateDisplay();
}

function percent() {
  const value = parseFloat(current);
  if (isNaN(value) || current === "Error") return;
  current = formatNumber(value / 100);
  waitingForOperand = false;
  updateDisplay();
}

document.querySelectorAll(".key").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.dataset.digit !== undefined) inputDigit(btn.dataset.digit);
    else if (btn.dataset.op) setOperator(btn.dataset.op);
    else {
      const action = btn.dataset.action;
      if (action === "clear") clearAll();
      else if (action === "backspace") backspace();
      else if (action === "equals") equals();
      else if (action === "negate") negate();
      else if (action === "percent") percent();
    }
  });
});

document.addEventListener("keydown", (e) => {
  const key = e.key;
  if (/^[0-9]$/.test(key)) inputDigit(key);
  else if (key === "." || key === ",") inputDigit(".");
  else if (key === "+") setOperator("+");
  else if (key === "-") setOperator("-");
  else if (key === "*") setOperator("*");
  else if (key === "/") { e.preventDefault(); setOperator("/"); }
  else if (key === "Enter" || key === "=") { e.preventDefault(); equals(); }
  else if (key === "Backspace") backspace();
  else if (key === "Escape") clearAll();
  else if (key === "%") percent();
  else return;
  document.activeElement?.blur();
});

updateDisplay();
