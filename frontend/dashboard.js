// ── DASHBOARD ─────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  const history = getHistory();
  renderStats(history);
  renderReasonChart(history);
  renderResolutionChart(history);
  renderTable(history);
});

function renderStats(history) {
  document.getElementById("totalReturns").textContent = history.length;
  document.getElementById("totalRefunds").textContent =
    history.filter((h) => h.resolution === "Full Refund").length;
  document.getElementById("totalReplacements").textContent =
    history.filter((h) => h.resolution === "Replacement").length;
  document.getElementById("totalRejected").textContent =
    history.filter((h) => h.resolution === "Rejected").length;
}

function countBy(history, key) {
  return history.reduce((acc, h) => {
    acc[h[key]] = (acc[h[key]] || 0) + 1;
    return acc;
  }, {});
}

function renderBarChart(containerId, counts, colorMap) {
  const el = document.getElementById(containerId);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  if (total === 0) {
    el.innerHTML = `<div style="font-size:13px;color:var(--text-3);padding:12px 0">No data yet.</div>`;
    return;
  }
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  el.innerHTML = sorted.map(([label, count]) => `
    <div class="bar-row">
      <div class="bar-meta">
        <span class="bar-key">${label}</span>
        <span class="bar-count">${count}</span>
      </div>
      <div class="bar-track">
        <div class="bar-fill ${colorMap[label] || "gray"}"
          style="width:${Math.round((count / total) * 100)}%"></div>
      </div>
    </div>`).join("");
}

function renderReasonChart(history) {
  const counts = countBy(history, "reason");
  const colors = {
    "Damaged":          "red",
    "Wrong Item/Size":  "purple",
    "Not as Described": "amber",
    "Change of Mind":   "blue",
    "Lost in Transit":  "teal",
    "Other":            "gray",
  };
  renderBarChart("reasonChart", counts, colors);
}

function renderResolutionChart(history) {
  const counts = countBy(history, "resolution");
  const colors = {
    "Full Refund":  "teal",
    "Replacement":  "purple",
    "Store Credit": "amber",
    "Rejected":     "red",
    "Pending":      "gray",
  };
  renderBarChart("resolutionChart", counts, colors);
}

function renderTable(history) {
  const tbody = document.getElementById("caseTableBody");
  if (history.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-row">No cases yet. Start resolving returns in the Chat tab.</td></tr>`;
    return;
  }
  tbody.innerHTML = history.map((h) => `
    <tr>
      <td><b>${h.orderId}</b></td>
      <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${h.item}</td>
      <td>${h.reason}</td>
      <td><span class="badge ${resolutionClass(h.resolution)}" style="font-size:11px">${h.resolution}</span></td>
      <td style="color:var(--text-2)">${h.date}</td>
    </tr>`).join("");
}
