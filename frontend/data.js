// ── ORDER DATA ────────────────────────────────────────────────────────────────
// In production, replace with a fetch() call to your OMS API.
const ORDERS = [
  {
    id: "ORD-7821",
    item: "Nike Air Max 270 (Size 10, Black)",
    price: 149.99,
    purchased: "2026-06-08",
    window: 30,
    status: "Delivered",
    category: "footwear",
    digital: false,
  },
  {
    id: "ORD-3304",
    item: "Levi's 501 Jeans (32x32, Blue)",
    price: 89.50,
    purchased: "2026-04-15",
    window: 30,
    status: "Delivered",
    category: "apparel",
    digital: false,
  },
  {
    id: "ORD-9915",
    item: "Sony WH-1000XM5 Headphones",
    price: 349.00,
    purchased: "2026-06-17",
    window: 30,
    status: "Delivered",
    category: "electronics",
    digital: false,
  },
  {
    id: "ORD-0142",
    item: "Adobe Photoshop Annual License",
    price: 239.88,
    purchased: "2026-06-05",
    window: 0,
    status: "Fulfilled",
    category: "software",
    digital: true,
  },
];

// ── UTILS ─────────────────────────────────────────────────────────────────────
function daysSince(dateStr) {
  const d = new Date(dateStr);
  const now = new Date();
  return Math.floor((now - d) / (1000 * 60 * 60 * 24));
}

function isEligible(order) {
  return !order.digital && daysSince(order.purchased) <= order.window;
}

function detectReason(text) {
  const t = text.toUpperCase();
  if (t.includes("DAMAGED") || t.includes("BROKEN") || t.includes("DEFECTIVE")) return "Damaged";
  if (t.includes("WRONG_ITEM") || t.includes("WRONG ITEM") || t.includes("WRONG SIZE") || t.includes("SIZE")) return "Wrong Item/Size";
  if (t.includes("NOT_AS_DESCRIBED") || t.includes("NOT AS DESCRIBED")) return "Not as Described";
  if (t.includes("CHANGE_OF_MIND") || t.includes("CHANGED MY MIND") || t.includes("CHANGE OF MIND")) return "Change of Mind";
  if (t.includes("LOST_IN_TRANSIT") || t.includes("NEVER ARRIVED") || t.includes("NOT ARRIVED")) return "Lost in Transit";
  return "Other";
}

function detectResolution(text) {
  const t = text.toUpperCase();
  if (t.includes("FULL_REFUND") || t.includes("FULL REFUND")) return "Full Refund";
  if (t.includes("REPLACEMENT")) return "Replacement";
  if (t.includes("STORE_CREDIT") || t.includes("STORE CREDIT")) return "Store Credit";
  if (t.includes("REJECT")) return "Rejected";
  return "Pending";
}
