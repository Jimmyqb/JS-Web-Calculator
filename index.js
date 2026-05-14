let result = '';
let justEvaluated = false;
const MAX_HISTORY = 20;
const COLLAPSED_ITEMS = 5;
let history = [];
let isExpanded = false;

//Carga historial guardado al iniciar
try {
  const saved = localStorage.getItem('calcHistory');
  if (saved) history = JSON.parse(saved);
} catch (e) {}

function saveHistory() {
  try {
    localStorage.setItem('calcHistory', JSON.stringify(history));
  } catch (e) {}
}

function updateDisplay(text) {
  const display = document.querySelector('.display');
  display.textContent = text
    .replace(/\*/g, '×')
    .replace(/\//g, '÷') || '0';
}

function addToHistory(expression, evalResult) {
  const entry = {
    expression: expression.replace(/\*/g, '×').replace(/\//g, '÷'),
    result: evalResult
  };
  history.unshift(entry);
  if (history.length > MAX_HISTORY) history.pop();
  isExpanded = false;
  saveHistory();
  renderHistory();
}

function renderHistory() {
  const container = document.getElementById('history');

  if (history.length === 0) {
    container.innerHTML = '';
    return;
  }

  const visible = isExpanded ? history : history.slice(0, COLLAPSED_ITEMS);
  const showToggle = history.length > COLLAPSED_ITEMS;

  container.innerHTML = `
    <div class="history-header">
      <span>Historial</span>
      <button class="history-clear" onclick="clearHistory()" title="Limpiar historial">
        <svg class="icon-closed" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
          <path d="M9 3v1H4v2h1l1 13a2 2 0 002 2h8a2 2 0 002-2l1-13h1V4h-5V3H9zm1 6h2v9h-2V9zm4 0h2v9h-2V9z"/>
        </svg>
        <svg class="icon-open" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
          <path d="M6 8l1 13a2 2 0 002 2h6a2 2 0 002-2l1-13H6zm3 2h2v8H9v-8zm4 0h2v8h-2v-8zM8 5h8v2H8V5zM10 2h4v2h-4z"/>
          <path d="M3 4l3-1 1 2-3 1z"/>
          <path d="M21 4l-3-1-1 2 3 1z"/>
        </svg>
      </button>
    </div>
    <ul class="history-list">
      ${visible.map((entry, i) => `
        <li class="history-item" onclick="loadFromHistory(${i})">
          <span class="history-expr">${entry.expression}</span>
          <span class="history-result">= ${entry.result}</span>
        </li>
      `).join('')}
    </ul>
    ${showToggle ? `
      <button class="history-toggle" onclick="toggleHistory()">
        ${isExpanded ? '▲' : '▾'}
      </button>
    ` : ''}
  `;
}

function toggleHistory() {
  isExpanded = !isExpanded;
  renderHistory();
}

function loadFromHistory(index) {
  result = history[index].result;
  updateDisplay(result);
  justEvaluated = true;
}

function clearHistory() {
  history = [];
  isExpanded = false;
  saveHistory();
  renderHistory();
}

function handleClick(value) {
  if (value === '=') {
    try {
      const evalResult = eval(result).toString();
      addToHistory(result, evalResult);
      result = evalResult;
      updateDisplay(result);
      justEvaluated = true;
    } catch (error) {
      result = '';
      updateDisplay('Error');
    }

  } else if (value === 'C') {
    result = '';
    justEvaluated = false;
    updateDisplay('');

  } else if (value === '←') {
    result = result.slice(0, -1);
    justEvaluated = false;
    updateDisplay(result);

  } else if (value === '%') {
    try {
      result = (eval(result) / 100).toString();
      updateDisplay(result);
      justEvaluated = true;
    } catch {
      updateDisplay('Error');
    }

  } else if (value === 'X') {
    justEvaluated = false;
    result += '*';
    updateDisplay(result);

  } else if (value === '÷') {
    justEvaluated = false;
    result += '/';
    updateDisplay(result);

  } else {
    if (justEvaluated && !isNaN(value)) {
      result = value;
      justEvaluated = false;
    } else {
      justEvaluated = false;
      result += value;
    }
    updateDisplay(result);
  }
}


renderHistory();

//teclado
document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') handleClick(e.key);
  else if (e.key === '+') handleClick('+');
  else if (e.key === '-') handleClick('-');
  else if (e.key === '*') handleClick('X');
  else if (e.key === '/') { e.preventDefault(); handleClick('÷'); }
  else if (e.key === '%') handleClick('%');
  else if (e.key === '.') handleClick('.');
  else if (e.key === 'Enter' || e.key === '=') handleClick('=');
  else if (e.key === 'Backspace') handleClick('←');
  else if (e.key === 'Escape') handleClick('C');
});