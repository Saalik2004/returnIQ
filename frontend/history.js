// ── RETURN HISTORY (localStorage) ────────────────────────────────────────────
const HISTORY_KEY = "returniq_history";

function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
  } catch {
    return [];
  }
}

function saveReturn(entry) {
  const history = getHistory();
  history.unshift(entry); // newest first
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 50))); // cap at 50
  renderHistory();
}

function clearHistory() {
  if (!confirm("Clear all return history?")) return;
  localStorage.removeItem(HISTORY_KEY);
  renderHistory();
}

function renderHistory() {
  const el = document.getElementById("historyList");
  if (!el) return;
  const history = getHistory();
  if (history.length === 0) {
    el.innerHTML = `<div class="history-empty">No returns yet.<br>Start a conversation.</div>`;
    return;
  }
  el.innerHTML = history.map((h) => `
    <div class="history-item">
      <div class="history-item-id">${h.orderId}</div>
      <div class="history-item-reason">${h.reason}</div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:4px">
        <span class="badge ${resolutionClass(h.resolution)}" style="font-size:10px;padding:1px 7px">${h.resolution}</span>
        <span class="history-item-date">${h.date}</span>
      </div>
    </div>`).join("");
}

function resolutionClass(res) {
  if (res === "Full Refund") return "refund";
  if (res === "Replacement") return "replace";
  if (res === "Store Credit") return "credit";
  if (res === "Rejected") return "reject";
  return "refund";
}

// init on load
document.addEventListener("DOMContentLoaded", renderHistory);
