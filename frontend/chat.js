// ── CONFIG ────────────────────────────────────────────────────────────────────
// Point this to your backend. For local dev: http://localhost:3001/api/resolve
// For production: https://your-backend.onrender.com/api/resolve
const API_URL = "https://returniq-vvnf.onrender.com/api/resolve";

// ── STATE ─────────────────────────────────────────────────────────────────────
let currentOrder = ORDERS[0];
let conversationHistory = [];
let isLoading = false;
let lastDraft = "";

// ── DOM REFS ──────────────────────────────────────────────────────────────────
const chatArea = document.getElementById("chatArea");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");

// ── ORDER LOADER ──────────────────────────────────────────────────────────────
function loadOrder(idx) {
  document.querySelectorAll(".order-chip").forEach((c, i) =>
    c.classList.toggle("active", i === idx)
  );
  currentOrder = ORDERS[idx];
  conversationHistory = [];
  lastDraft = "";
  chatArea.innerHTML = "";
  addBotMessage(buildWelcome(currentOrder));
}

function buildWelcome(order) {
  const days = daysSince(order.purchased);
  const eligible = isEligible(order);
  const statusBadge = eligible
    ? `<span class="badge refund">Eligible for return</span>`
    : order.digital
    ? `<span class="badge reject">Digital — non-returnable</span>`
    : `<span class="badge reject">Return window closed (${days}d ago)</span>`;

  return `Hi! I'm ReturnIQ, your returns assistant.<br><br>
<b>Order loaded:</b>
<div class="resolution-card">
  <div class="rc-row"><span class="rc-label">Order</span><span class="rc-value">${order.id}</span></div>
  <div class="rc-row"><span class="rc-label">Item</span><span class="rc-value">${order.item}</span></div>
  <div class="rc-row"><span class="rc-label">Price</span><span class="rc-value">$${order.price.toFixed(2)}</span></div>
  <div class="rc-row"><span class="rc-label">Purchased</span><span class="rc-value">${order.purchased} (${days}d ago)</span></div>
  <div class="rc-row"><span class="rc-label">Eligibility</span><span class="rc-value">${statusBadge}</span></div>
</div><br>
What's the reason for your return?
<div class="chip-row">
  <div class="chip" onclick="setInput('The item arrived damaged')">Arrived damaged</div>
  <div class="chip" onclick="setInput('Wrong size / doesn\\'t fit')">Wrong size</div>
  <div class="chip" onclick="setInput('Not as described on the website')">Not as described</div>
  <div class="chip" onclick="setInput('Changed my mind')">Changed my mind</div>
  <div class="chip" onclick="setInput('Item never arrived')">Never arrived</div>
</div>`;
}

// ── CHAT RENDERING ────────────────────────────────────────────────────────────
function addBotMessage(html) {
  const wrap = document.createElement("div");
  wrap.className = "msg bot";
  wrap.innerHTML = `
    <div class="avatar bot"><i class="ti ti-sparkles"></i></div>
    <div class="bubble">${html}</div>`;
  chatArea.appendChild(wrap);
  chatArea.scrollTop = chatArea.scrollHeight;
}

function addUserMessage(text) {
  const wrap = document.createElement("div");
  wrap.className = "msg user";
  wrap.innerHTML = `
    <div class="avatar user"><i class="ti ti-user"></i></div>
    <div class="bubble">${text}</div>`;
  chatArea.appendChild(wrap);
  chatArea.scrollTop = chatArea.scrollHeight;
}

function showTyping() {
  const wrap = document.createElement("div");
  wrap.className = "msg bot";
  wrap.id = "typingIndicator";
  wrap.innerHTML = `
    <div class="avatar bot"><i class="ti ti-sparkles"></i></div>
    <div class="bubble"><div class="typing"><span></span><span></span><span></span></div></div>`;
  chatArea.appendChild(wrap);
  chatArea.scrollTop = chatArea.scrollHeight;
}

function removeTyping() {
  const t = document.getElementById("typingIndicator");
  if (t) t.remove();
}

function setInput(text) {
  userInput.value = text;
  userInput.focus();
}

// ── RESPONSE FORMATTING ───────────────────────────────────────────────────────
function resolutionBadgeHTML(text) {
  const res = detectResolution(text);
  const map = {
    "Full Refund":  `<span class="badge refund"><i class="ti ti-cash" style="font-size:11px"></i> Full refund recommended</span>`,
    "Replacement":  `<span class="badge replace"><i class="ti ti-replace" style="font-size:11px"></i> Replacement recommended</span>`,
    "Store Credit": `<span class="badge credit"><i class="ti ti-coin" style="font-size:11px"></i> Store credit recommended</span>`,
    "Rejected":     `<span class="badge reject"><i class="ti ti-x" style="font-size:11px"></i> Return not eligible</span>`,
  };
  return map[res] || "";
}

function formatResponse(text, userMsg) {
  const parts = text.split("---DRAFT---");
  const badge = resolutionBadgeHTML(text);

  if (parts.length >= 2) {
    const analysis = parts[0].trim().replace(/\n/g, "<br>");
    const draft = parts[1].trim();
    lastDraft = draft;

    // Save to history
    saveReturn({
      orderId: currentOrder.id,
      item: currentOrder.item,
      reason: detectReason(userMsg + " " + text),
      resolution: detectResolution(text),
      date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      draft,
    });

    return `${badge ? badge + "<br><br>" : ""}${analysis}<br><br>
<div class="resolution-card">
  <div class="rc-label-sm">Draft response for customer</div>
  <div style="font-size:13px;line-height:1.6;color:var(--text-1)">${draft.replace(/\n/g, "<br>")}</div>
</div>
<div class="chip-row">
  <button class="email-btn" onclick="openEmail()"><i class="ti ti-mail"></i> Open in Gmail</button>
  <button class="email-btn" onclick="copyDraft()"><i class="ti ti-copy"></i> Copy draft</button>
  <div class="chip" onclick="setInput('Can I get a full refund instead?')">Ask for refund</div>
  <div class="chip" onclick="setInput('How long will this take?')">Processing time</div>
  <div class="chip" onclick="setInput('I need to escalate this')">Escalate</div>
</div>`;
  }

  return `${badge ? badge + "<br><br>" : ""}${text.replace(/\n/g, "<br>")}`;
}

// ── EMAIL EXPORT ──────────────────────────────────────────────────────────────
function openEmail() {
  if (!lastDraft) return;
  const subject = encodeURIComponent(`Re: Your Return Request — ${currentOrder.id}`);
  const body = encodeURIComponent(lastDraft);
  window.open(`https://mail.google.com/mail/?view=cm&fs=1&su=${subject}&body=${body}`, "_blank");
}

function copyDraft() {
  if (!lastDraft) return;
  navigator.clipboard.writeText(lastDraft).then(() => showToast("Draft copied!"));
}

function showToast(msg) {
  let toast = document.getElementById("copyToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "copyToast";
    toast.className = "copy-toast";
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2000);
}

// ── API CALL ──────────────────────────────────────────────────────────────────
async function callBackend(userMsg) {
  const orderCtx = `Current order context:
Order ID: ${currentOrder.id}
Item: ${currentOrder.item}
Price: $${currentOrder.price.toFixed(2)}
Purchase date: ${currentOrder.purchased} (${daysSince(currentOrder.purchased)} days ago)
Return window: ${currentOrder.window} days
Category: ${currentOrder.category}
Is digital: ${currentOrder.digital}
Return eligible: ${isEligible(currentOrder)}`;

  conversationHistory.push({ role: "user", content: userMsg });

  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: conversationHistory,
      orderCtx,
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.error || `Server error ${response.status}`);
  }

  const data = await response.json();
  const text = data.text || "";
  conversationHistory.push({ role: "assistant", content: text });
  return text;
}

// ── SEND MESSAGE ──────────────────────────────────────────────────────────────
async function sendMsg() {
  const text = userInput.value.trim();
  if (!text || isLoading) return;

  isLoading = true;
  sendBtn.disabled = true;
  userInput.value = "";

  addUserMessage(text);
  showTyping();

  try {
    const reply = await callBackend(text);
    removeTyping();
    addBotMessage(formatResponse(reply, text));
  } catch (e) {
    removeTyping();
    addBotMessage(
      `Something went wrong: <b>${e.message}</b><br>
       Make sure the backend is running: <code>cd backend && npm start</code>`
    );
  }

  isLoading = false;
  sendBtn.disabled = false;
  userInput.focus();
}

// ── INIT ──────────────────────────────────────────────────────────────────────
addBotMessage(buildWelcome(currentOrder));
