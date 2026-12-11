const currentDisplay = document.querySelector('#current');
const previousDisplay = document.querySelector('#previous');

let currentValue = '0';
let storedValue = null;
let pendingOperator = null;
let replaceCurrent = false;
let calculationFinished = false;

const symbols = { '+': '+', '−': '−', '×': '×', '÷': '÷' };

function render() {
  currentDisplay.textContent = currentValue;
  previousDisplay.textContent = storedValue !== null && pendingOperator
    ? `${formatNumber(storedValue)} ${symbols[pendingOperator]}`
    : '';
}

function formatNumber(value) {
  return String(value);
}

function reset() {
  currentValue = '0';
  storedValue = null;
  pendingOperator = null;
  replaceCurrent = false;
  calculationFinished = false;
  render();
}

function inputDigit(digit) {
  if (!/^\d$/.test(digit)) return;
  if (replaceCurrent || calculationFinished || currentValue === 'Error') {
    currentValue = digit;
    replaceCurrent = false;
    calculationFinished = false;
  } else if (currentValue === '0') {
    currentValue = digit;
  } else if (currentValue.replace('-', '').replace('.', '').length < 14) {
    currentValue += digit;
  }
  render();
}

function inputDecimal() {
  if (replaceCurrent || calculationFinished || currentValue === 'Error') {
    currentValue = '0.';
    replaceCurrent = false;
    calculationFinished = false;
  } else if (!currentValue.includes('.')) {
    currentValue += '.';
  }
  render();
}

function calculate(left, operator, right) {
  let result;
  switch (operator) {
    case '+': result = left + right; break;
    case '−': result = left - right; break;
    case '×': result = left * right; break;
    case '÷':
      if (right === 0) return null;
      result = left / right;
      break;
    default: return null;
  }
  if (!Number.isFinite(result)) return null;
  return Number.parseFloat(result.toPrecision(12)).toString();
}

function chooseOperator(operator) {
  if (!(operator in symbols) || currentValue === 'Error') return;
  if (pendingOperator && !replaceCurrent) {
    const result = calculate(storedValue, pendingOperator, Number(currentValue));
    if (result === null) return showError();
    currentValue = result;
  }
  storedValue = Number(currentValue);
  pendingOperator = operator;
  replaceCurrent = true;
  calculationFinished = false;
  render();
}

function equals() {
  if (!pendingOperator || storedValue === null || currentValue === 'Error') return;
  const left = storedValue;
  const operator = pendingOperator;
  const right = Number(currentValue);
  const result = calculate(left, operator, right);
  if (result === null) return showError();
  previousDisplay.textContent = `${formatNumber(left)} ${symbols[operator]} ${formatNumber(right)} =`;
  currentValue = result;
  storedValue = null;
  pendingOperator = null;
  replaceCurrent = true;
  calculationFinished = true;
  currentDisplay.textContent = currentValue;
}

function showError() {
  currentValue = 'Error';
  storedValue = null;
  pendingOperator = null;
  replaceCurrent = true;
  calculationFinished = true;
  previousDisplay.textContent = 'Cannot divide by zero';
  currentDisplay.textContent = currentValue;
}

function percent() {
  if (currentValue === 'Error') return;
  const value = Number(currentValue) / 100;
  currentValue = Number.isFinite(value) ? Number.parseFloat(value.toPrecision(12)).toString() : '0';
  replaceCurrent = false;
  calculationFinished = false;
  render();
}

function toggleSign() {
  if (currentValue === 'Error' || Number(currentValue) === 0) return;
  currentValue = currentValue.startsWith('-') ? currentValue.slice(1) : `-${currentValue}`;
  render();
}

function deleteDigit() {
  if (currentValue === 'Error') return reset();
  if (replaceCurrent || calculationFinished) {
    currentValue = '0';
    replaceCurrent = false;
    calculationFinished = false;
  } else {
    currentValue = currentValue.slice(0, -1);
    if (currentValue === '' || currentValue === '-') currentValue = '0';
  }
  render();
}

function performAction(action) {
  switch (action) {
    case 'clear': reset(); break;
    case 'delete': deleteDigit(); break;
    case 'decimal': inputDecimal(); break;
    case 'percent': percent(); break;
    case 'sign': toggleSign(); break;
    case 'equals': equals(); break;
  }
}

document.querySelector('.keypad').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.digit !== undefined) inputDigit(button.dataset.digit);
  else if (button.dataset.operator) chooseOperator(button.dataset.operator);
  else if (button.dataset.action) performAction(button.dataset.action);
});

document.addEventListener('keydown', (event) => {
  if (/^\d$/.test(event.key)) { inputDigit(event.key); event.preventDefault(); return; }
  if (event.key === '.' || event.key === ',') { inputDecimal(); event.preventDefault(); return; }
  const operatorKeys = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  if (operatorKeys[event.key]) { chooseOperator(operatorKeys[event.key]); event.preventDefault(); return; }
  if (event.key === 'Enter' || event.key === '=') { equals(); event.preventDefault(); return; }
  if (event.key === 'Backspace') { deleteDigit(); event.preventDefault(); return; }
  if (event.key === 'Escape' || event.key.toLowerCase() === 'c') { reset(); event.preventDefault(); return; }
  if (event.key === '%') { percent(); event.preventDefault(); }
});

render();
