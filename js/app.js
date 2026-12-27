const ENDPOINT =
  "https://script.google.com/macros/s/AKfycbxcb3QA5uuCmPkM0nkVbmYVGQRvSbTvHvPEq1tSG_YFl4LoSQ4IOJQyqPD140qacN3G/exec";

const PRICE = 449000;
const SET_DISCOUNT_RATE = 0.15;
const HOODIE_ID = "black-n-grey-hoodie";
const PANTS_ID = "black-n-grey-pants";
const SET_ID = "black-n-grey-set";
const SET_PRICE = Math.round(PRICE * 2 * (1 - SET_DISCOUNT_RATE));
const SIZES = ["S", "M", "L", "XL", "XXL"];
const STORAGE = {
  cart: "veexoz.cart",
  favorites: "veexoz.favorites",
  history: "veexoz.history",
  member: "veexoz.member",
  memberPrompt: "veexoz.memberPrompt",
};

const FINE_POINTER = window.matchMedia("(hover: hover) and (pointer: fine)");
const REDUCE_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)");

// Add future codes with this shape:
//   SAVE10: { type: "percent", value: 10 }
//   FLAT50K: { type: "fixed", value: 50000 }
const PROMO_CODES = {
  NEW50: { type: "fixed", value: 50000 },
};

const WELCOME_PROMO = "NEW50";
const PRODUCT_ID_ALIASES = {
  hoodie: "black-n-grey-hoodie",
  pants: "black-n-grey-pants",
  set: "black-n-grey-set",
  "colorblock-hoodie": "black-n-grey-hoodie",
  "colorblock-sweatpants": "black-n-grey-pants",
};

const PRODUCTS = {
  "black-n-grey-hoodie": {
    id: "black-n-grey-hoodie",
    name: "Black n' Grey Hoodie",
    price: PRICE,
    description:
      "Heavyweight Black n' Grey hoodie in 420–460 GSM 3-thread loopback cotton fleece, cut with a boxy drop-shoulder silhouette.",
    fit: [
      "420–460 GSM 3-thread loopback cotton fleece",
      "Boxy, drop-shoulder silhouette",
      "Structured double-layered no-drawstring hood, kangaroo pocket, ribbed cuffs and hem",
      "Woven VEEXOZ cuff tag",
      "True to size for an oversized streetwear fit",
    ],
    images: [
      { src: "products/black-n-grey-hoodie-front.jpg", alt: "Black n' Grey Hoodie front view", label: "Front" },
      { src: "products/black-n-grey-hoodie-back.jpg", alt: "Black n' Grey Hoodie back view", label: "Back" },
      { src: "products/black-n-grey-hoodie-cuff.jpg", alt: "Black n' Grey Hoodie ribbed cuff with woven VEEXOZ tag", label: "Cuff tag" },
    ],
    chart: {
      title: "Black n' Grey Hoodie size chart (cm)",
      headers: ["Size", "Chest", "Length", "Sleeve"],
      rows: [
        ["S", "118", "65", "53"],
        ["M", "124", "67", "54.5"],
        ["L", "130", "69", "56"],
        ["XL", "136", "71", "57.5"],
        ["XXL", "142", "73", "59"],
      ],
    },
  },
  "black-n-grey-pants": {
    id: "black-n-grey-pants",
    name: "Black n' Grey Sweatpants",
    price: PRICE,
    description:
      "Wide-leg Black n' Grey sweatpants in 420–460 GSM 3-thread loopback cotton fleece, cut to match the hoodie.",
    fit: [
      "420–460 GSM 3-thread loopback cotton fleece",
      "Baggy wide-leg silhouette with open hem",
      "Drawstring waist, deep side pockets, and two back welt pockets",
      "True to size for a relaxed wide-leg stack over sneakers",
    ],
    images: [
      { src: "products/black-n-grey-pants-front.jpg", alt: "Black n' Grey Sweatpants front view", label: "Front" },
      { src: "products/black-n-grey-pants-back.jpg", alt: "Black n' Grey Sweatpants back view", label: "Back" },
    ],
    chart: {
      title: "Black n' Grey Sweatpants size chart (cm)",
      headers: ["Size", "Waist", "Inseam", "Length"],
      rows: [
        ["S", "66–80", "73", "103"],
        ["M", "72–86", "74.5", "105"],
        ["L", "78–92", "76", "107"],
        ["XL", "84–98", "77.5", "109"],
        ["XXL", "90–104", "79", "111"],
      ],
    },
  },
  "black-n-grey-set": {
    id: "black-n-grey-set",
    name: "Black n' Grey Set",
    price: SET_PRICE,
    description:
      "The Black n' Grey Hoodie and Sweatpants together, both in 420–460 GSM 3-thread loopback cotton fleece. One size adds both pieces.",
    fit: [
      "420–460 GSM 3-thread loopback cotton fleece on both pieces",
      "Hoodie: boxy drop-shoulder silhouette, structured hood, kangaroo pocket, ribbed cuffs and hem",
      "Woven VEEXOZ cuff tag on the hoodie",
      "Sweatpants: wide-leg silhouette, drawstring waist, side pockets, two back welt pockets",
      "True to size for an oversized streetwear fit",
    ],
    images: [
      { src: "products/black-n-grey-hoodie-front.jpg", alt: "Black n' Grey Hoodie front view", label: "Hoodie front" },
      { src: "products/black-n-grey-hoodie-back.jpg", alt: "Black n' Grey Hoodie back view", label: "Hoodie back" },
      { src: "products/black-n-grey-hoodie-cuff.jpg", alt: "Black n' Grey Hoodie ribbed cuff with woven VEEXOZ tag", label: "Cuff tag" },
      { src: "products/black-n-grey-pants-front.jpg", alt: "Black n' Grey Sweatpants front view", label: "Sweatpants front" },
      { src: "products/black-n-grey-pants-back.jpg", alt: "Black n' Grey Sweatpants back view", label: "Sweatpants back" },
    ],
  },
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore quota / private mode */
  }
}

function canonicalProductId(id) {
  return PRODUCT_ID_ALIASES[id] || id;
}

function formatAmount(n) {
  return Math.round(n).toLocaleString("ru-RU");
}

function formatUZS(n) {
  return `${formatAmount(n)} UZS`;
}

function cartCount(cart) {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function cartSubtotal(cart) {
  return cart.reduce((sum, item) => sum + item.qty * PRICE, 0);
}

function productQty(cart, productId) {
  return cart.reduce((sum, item) => {
    return canonicalProductId(item.id) === productId ? sum + item.qty : sum;
  }, 0);
}

function setDiscountInfo(cart) {
  const hoodieQty = productQty(cart, HOODIE_ID);
  const pantsQty = productQty(cart, PANTS_ID);
  const sets = Math.min(hoodieQty, pantsQty);
  const amount = Math.round(sets * PRICE * 2 * SET_DISCOUNT_RATE);
  return { hoodieQty, pantsQty, sets, amount };
}

function setDiscountHint(cart) {
  const { hoodieQty, pantsQty, sets } = setDiscountInfo(cart);
  if (sets > 0 || (!hoodieQty && !pantsQty)) return "";
  if (hoodieQty && !pantsQty) return "Add the Black n' Grey Sweatpants to save 15% on the set";
  if (pantsQty && !hoodieQty) return "Add the Black n' Grey Hoodie to save 15% on the set";
  return "";
}

function normalizePromoCode(code) {
  return String(code || "")
    .trim()
    .toUpperCase();
}

function lookupPromo(code) {
  const key = normalizePromoCode(code);
  if (!key || !Object.prototype.hasOwnProperty.call(PROMO_CODES, key)) return null;
  return { key, def: PROMO_CODES[key] };
}

function promoDiscountAmount(afterSet, promoCode) {
  const promo = lookupPromo(promoCode);
  if (!promo || afterSet <= 0) return 0;
  const { type, value } = promo.def || {};
  if (type === "percent") return Math.min(afterSet, Math.round(afterSet * (Number(value) || 0) / 100));
  if (type === "fixed") return Math.min(afterSet, Math.max(0, Number(value) || 0));
  return 0;
}

function cartPricing(cart, promoCode = state?.promo?.applied || "") {
  const subtotal = cartSubtotal(cart);
  const set = setDiscountInfo(cart);
  const afterSet = Math.max(0, subtotal - set.amount);
  const appliedPromo = lookupPromo(promoCode) ? normalizePromoCode(promoCode) : "";
  const promoAmount = appliedPromo ? promoDiscountAmount(afterSet, appliedPromo) : 0;
  return {
    subtotal,
    set,
    afterSet,
    promoCode: appliedPromo,
    promoAmount,
    total: Math.max(0, afterSet - promoAmount),
    hint: setDiscountHint(cart),
  };
}

function cartTotal(cart, promoCode) {
  return cartPricing(cart, promoCode).total;
}

function buildOrderText(cart, pricing = cartPricing(cart)) {
  const items = cart
    .map((item) => `${PRODUCTS[canonicalProductId(item.id)]?.name || item.name}, ${item.size} x ${item.qty}`)
    .join("; ");
  const notes = [];
  if (pricing.set.amount) {
    notes.push(`Set Discount (15% off): -${formatUZS(pricing.set.amount)}`);
  }
  if (pricing.promoCode && pricing.promoAmount) {
    notes.push(`Promo Code ${pricing.promoCode}: -${formatUZS(pricing.promoAmount)}`);
  }
  return notes.length ? `${items}; ${notes.join("; ")}` : items;
}

function buildPreorderPayload({ name, email, number, cart, promoCode }) {
  const pricing = cartPricing(cart, promoCode);
  return {
    _subject: `VEEXOZ pre-order from ${name}`,
    Name: name,
    Email: email,
    Number: number,
    Order: buildOrderText(cart, pricing),
    Total: formatUZS(pricing.total),
  };
}

const state = {
  cart: load(STORAGE.cart, []),
  favorites: load(STORAGE.favorites, []),
  history: load(STORAGE.history, []),
  productUi: {
    "black-n-grey-hoodie": { size: "", qty: 1, slide: 0 },
    "black-n-grey-pants": { size: "", qty: 1, slide: 0 },
    "black-n-grey-set": { size: "", qty: 1, slide: 0 },
  },
  quickView: {
    productId: "",
    size: "",
    slide: 0,
  },
  promo: {
    input: "",
    applied: "",
    error: "",
    skipWelcome: false,
  },
  checkoutDraft: {
    name: "",
    email: "",
    number: "",
  },
  scrollTimer: 0,
};

function persist() {
  save(STORAGE.cart, state.cart);
  save(STORAGE.favorites, state.favorites);
  save(STORAGE.history, state.history);
}

function migrateStoredProductIds() {
  let changed = false;

  const mapItem = (item) => {
    if (!item || typeof item !== "object") return item;
    const nextId = canonicalProductId(item.id);
    const name = PRODUCTS[nextId]?.name;
    if (nextId === item.id && (!name || item.name === name)) return item;
    changed = true;
    return { ...item, id: nextId, name: name || item.name };
  };

  const mergedCart = [];
  for (const item of state.cart) {
    const mapped = mapItem(item);
    const existing = mergedCart.find((row) => row.id === mapped.id && row.size === mapped.size);
    if (existing) {
      existing.qty = Math.min(10, existing.qty + (mapped.qty || 0));
      changed = true;
    } else {
      mergedCart.push(mapped);
    }
  }
  state.cart = mergedCart;

  const nextFavorites = [];
  for (const id of state.favorites) {
    const nextId = canonicalProductId(id);
    if (nextId !== id) changed = true;
    if (!nextFavorites.includes(nextId)) nextFavorites.push(nextId);
    else changed = true;
  }
  state.favorites = nextFavorites;

  state.history = state.history.map((order) => {
    const orderText = String(order.order || "")
      .replaceAll("Colorblock", "Black n' Grey")
      .replaceAll("colorblock", "Black n' Grey");
    const items = (order.items || []).map(mapItem);
    if (orderText === order.order && items.every((item, index) => item === (order.items || [])[index])) {
      return order;
    }
    changed = true;
    return { ...order, order: orderText, items };
  });

  if (changed) persist();
}

migrateStoredProductIds();

function migrateHistoryPrices() {
  let changed = false;
  state.history = state.history.map((order) => {
    if (!order || !Array.isArray(order.items) || !order.items.length) return order;
    const qty = order.items.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
    if (!qty) return order;
    if (order.total !== qty * 499000) return order;
    const pricing = cartPricing(order.items, order.promoCode || "");
    if (order.total === pricing.total && order.subtotal === pricing.subtotal) return order;
    changed = true;
    return {
      ...order,
      subtotal: pricing.subtotal,
      setDiscount: pricing.set.amount,
      promoCode: pricing.promoCode,
      promoDiscount: pricing.promoAmount,
      total: pricing.total,
      order: order.order && String(order.order).includes("Set Discount")
        ? order.order
        : buildOrderText(order.items, pricing),
    };
  });
  if (changed) persist();
}

migrateHistoryPrices();

function currentRoute() {
  const hash = (location.hash || "#home").slice(1);
  return canonicalProductId(hash || "home");
}

function setMenu(open) {
  const btn = $("#menu-btn");
  const panel = $("#nav-panel");
  btn.setAttribute("aria-expanded", String(open));
  panel.hidden = !open;
  document.body.style.overflow = open ? "hidden" : "";
}

function route() {
  const rawHash = (location.hash || "#home").slice(1) || "home";
  const routeName = currentRoute();
  if (routeName !== rawHash && PRODUCTS[routeName]) {
    history.replaceState(null, "", `#${routeName}`);
  }
  closeQuickView();
  const views = $$("[data-view]");
  const known = views.some((view) => view.dataset.view === routeName);
  const active = known ? routeName : "home";

  views.forEach((view) => {
    view.hidden = view.dataset.view !== active;
  });

  $("#float-cart").hidden = active === "cart";

  $$("#nav-panel a").forEach((link) => {
    const target = (link.getAttribute("href") || "").replace("#", "");
    if (target === active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  const titles = {
    home: "VEEXOZ | VXZ",
    "black-n-grey-hoodie": "Black n' Grey Hoodie | VEEXOZ",
    "black-n-grey-pants": "Black n' Grey Sweatpants | VEEXOZ",
    "black-n-grey-set": "Black n' Grey Set | VEEXOZ",
    history: "Purchase History | VEEXOZ",
    favorites: "Favorites | VEEXOZ",
    cart: "Cart | VEEXOZ",
    contact: "Contact | VEEXOZ",
  };
  document.title = titles[active] || titles.home;
  setMenu(false);
  window.scrollTo(0, 0);
  render();
}

function shopTheSet(event) {
  event?.preventDefault();
  location.hash = `#${SET_ID}`;
}

function isFavorite(id) {
  return state.favorites.includes(canonicalProductId(id));
}

function toggleFavorite(id) {
  const productId = canonicalProductId(id);
  if (isFavorite(productId)) state.favorites = state.favorites.filter((item) => item !== productId);
  else state.favorites = [...state.favorites, productId];
  persist();
  render();
}

function addToCartItem(productId, size, qty = 1) {
  productId = canonicalProductId(productId);
  const product = PRODUCTS[productId];
  if (!product || !size) return false;
  const existing = state.cart.find((item) => item.id === productId && item.size === size);
  if (existing) existing.qty = Math.min(10, existing.qty + qty);
  else {
    state.cart.push({
      id: productId,
      name: product.name,
      size,
      qty,
    });
  }
  persist();
  renderCartChrome();
  return true;
}

function addToCart(productId) {
  productId = canonicalProductId(productId);
  const ui = state.productUi[productId];
  if (!ui?.size) return false;
  return addToCartItem(productId, ui.size, ui.qty);
}

function updateCartItem(index, delta) {
  const item = state.cart[index];
  if (!item) return;
  const nextQty = item.qty + delta;
  if (nextQty < 1) {
    removeCartItem(index);
    return;
  }
  item.qty = Math.min(10, nextQty);
  persist();
  render();
}

function removeCartItem(index) {
  state.cart.splice(index, 1);
  persist();
  render();
}

function maybeApplyWelcomeCredit() {
  if (!state.cart.length) return;
  if (state.promo.applied || state.promo.error || state.promo.skipWelcome) return;
  const member = currentMember();
  if (!member || member.creditUsed) return;
  state.promo.applied = WELCOME_PROMO;
  if (!state.promo.input) state.promo.input = WELCOME_PROMO;
}

function renderCartChrome() {
  maybeApplyWelcomeCredit();
  const count = cartCount(state.cart);
  const pricing = cartPricing(state.cart);
  const badge = $("#float-badge");
  const totalEl = $("#float-total");
  badge.textContent = String(count);
  badge.classList.toggle("is-on", count > 0);
  badge.setAttribute("aria-hidden", String(count === 0));
  totalEl.textContent = formatAmount(pricing.total);
  $("#float-cart").setAttribute(
    "aria-label",
    count ? `Cart, ${count} items, ${formatUZS(pricing.total)}` : "Cart, empty"
  );
}

function setCalloutMarkup() {
  return `
    <a class="set-callout" href="#black-n-grey-set" data-shop-set>
      <p class="set-callout-title">The Black n' Grey Set</p>
      <p>Hoodie + Sweatpants · 15% off · 763 300 UZS</p>
      <span class="set-callout-cta">Shop the set</span>
    </a>
  `;
}

function policyLineMarkup() {
  return `
    <p class="policy-line">
      <span>Free shipping across Uzbekistan · 7-day returns</span>
      <button type="button" class="linkish" data-policy>Details</button>
    </p>
  `;
}

function openPolicy() {
  setMenu(false);
  showInfoDialog("#policy-dialog", "#policy-title");
}

function openFaq() {
  setMenu(false);
  showInfoDialog("#faq-dialog", "#faq-title");
}

function openAbout() {
  setMenu(false);
  showInfoDialog("#about-dialog", "#about-title");
}

function productAccordionsMarkup(product) {
  return `
    <div class="product-accordions">
      <details class="product-accordion" open>
        <summary>Product Details</summary>
        <div class="product-accordion-body">
          <p>${product.description}</p>
          <ul>
            ${product.fit.map((item) => `<li>${item}</li>`).join("")}
          </ul>
        </div>
      </details>
      <details class="product-accordion">
        <summary>Shipping &amp; Returns</summary>
        <div class="product-accordion-body">
          <p>Free shipping anywhere in Uzbekistan. Return within 7 days of delivery if the item is unworn, unwashed, and in original condition for a full refund after inspection.</p>
        </div>
      </details>
    </div>
  `;
}

function completeLookMarkup(productId) {
  const matchId = productId === HOODIE_ID ? PANTS_ID : productId === PANTS_ID ? HOODIE_ID : "";
  if (!matchId) return "";
  const match = PRODUCTS[matchId];
  return `
    <section class="complete-look">
      <h2>Complete the Look</h2>
      <button type="button" class="complete-look-card" data-quick-view="${matchId}">
        <img src="${match.images[0].src}" alt="${match.name}">
        <span class="complete-look-copy">
          <strong>${match.name}</strong>
          <span class="price">${formatUZS(match.price)}</span>
          <span class="complete-look-save">Save 15% as a set</span>
        </span>
        <span class="complete-look-qv">Quick view</span>
      </button>
    </section>
  `;
}

function syncChromeHeight() {
  const top = $(".site-top");
  if (!top) return;
  document.documentElement.style.setProperty("--chrome-h", `${top.offsetHeight}px`);
}

function captureCheckoutDraft() {
  const name = $("#pre-name");
  const email = $("#pre-email");
  const number = $("#pre-number");
  const promo = $("#promo-code");
  if (name) state.checkoutDraft.name = name.value;
  if (email) state.checkoutDraft.email = email.value;
  if (number) state.checkoutDraft.number = number.value;
  if (promo) state.promo.input = promo.value;
}

function restoreCheckoutDraft() {
  const name = $("#pre-name");
  const email = $("#pre-email");
  const number = $("#pre-number");
  const promo = $("#promo-code");
  if (name) name.value = state.checkoutDraft.name;
  if (email) email.value = state.checkoutDraft.email;
  if (number) number.value = state.checkoutDraft.number;
  if (promo) promo.value = state.promo.input;
}

function applyPromoCode() {
  captureCheckoutDraft();
  const entered = normalizePromoCode(state.promo.input);
  state.promo.input = entered;
  if (!entered || !lookupPromo(entered)) {
    state.promo.applied = "";
    state.promo.error = "Invalid or expired promo code";
    renderCart();
    renderCartChrome();
    return;
  }
  state.promo.applied = entered;
  state.promo.error = "";
  renderCart();
  renderCartChrome();
}

function removePromoCode() {
  captureCheckoutDraft();
  if (normalizePromoCode(state.promo.applied) === WELCOME_PROMO) {
    state.promo.skipWelcome = true;
  }
  state.promo.applied = "";
  state.promo.error = "";
  state.promo.input = "";
  renderCart();
  renderCartChrome();
}

function cartSummaryMarkup(pricing) {
  const setRow = pricing.set.amount
    ? `<div class="cart-summary-row discount"><span>Set Discount (15% off)</span><span>-${formatUZS(pricing.set.amount)}</span></div>`
    : "";
  const hint = pricing.hint ? `<p class="set-hint">${pricing.hint}</p>` : "";
  const promoRow = pricing.promoAmount
    ? `<div class="cart-summary-row discount"><span>Promo Discount</span><span>-${formatUZS(pricing.promoAmount)}</span></div>`
    : "";
  return `
    <div class="cart-summary" id="cart-summary">
      <div class="cart-summary-row"><span>Subtotal</span><span>${formatUZS(pricing.subtotal)}</span></div>
      ${setRow}
      ${hint}
      ${promoRow}
      <div class="cart-summary-row total"><span>Total</span><span>${formatUZS(pricing.total)}</span></div>
    </div>
  `;
}

function promoMarkup() {
  if (state.promo.applied && lookupPromo(state.promo.applied)) {
    return `
      <div class="promo-box">
        <p class="promo-label">Promo code</p>
        <div class="promo-pill">
          <span>${state.promo.applied}</span>
          <button type="button" class="promo-remove" id="promo-remove">Remove</button>
        </div>
      </div>
    `;
  }
  return `
    <div class="promo-box">
      <label class="promo-label" for="promo-code">Promo code</label>
      <div class="promo-row">
        <input id="promo-code" name="promo" autocomplete="off" spellcheck="false" placeholder="Enter code">
        <button type="button" class="btn" id="promo-apply">Apply</button>
      </div>
      <p id="promo-msg" class="err" role="alert">${state.promo.error || ""}</p>
    </div>
  `;
}

function backImage(product) {
  return product.images.find((image) => image.label === "Back") || product.images[1] || product.images[0];
}

const REVEAL_HINT_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.2 11.2V7.1a1.45 1.45 0 0 1 2.9 0v3.4"/><path d="M11.1 10.4V5.8a1.45 1.45 0 0 1 2.9 0v5.1"/><path d="M14 11.2V8.1a1.45 1.45 0 1 1 2.9 0v5.6c0 3.15-2.15 5.4-5.35 5.4h-1.2c-2.05 0-3.45-.75-4.45-2.15L4.4 14.7a1.35 1.35 0 0 1 2.15-1.62L8.2 15.1"/></svg>`;

function revealHintLabel(active) {
  if (active) return "Showing back view";
  return FINE_POINTER.matches ? "Hover to view back" : "Hold to view back";
}

function syncRevealHint(hint, active) {
  if (!hint) return;
  hint.setAttribute("role", "img");
  hint.setAttribute("aria-label", revealHintLabel(active));
  hint.classList.toggle("is-active", Boolean(active));
  if (!hint.querySelector("svg")) hint.innerHTML = REVEAL_HINT_ICON;
}

function galleryMarkup(product) {
  const slides = product.images
    .map(
      (image) =>
        `<img src="${image.src}" alt="${image.alt}" draggable="false">`
    )
    .join("");
  const dots = product.images
    .map(
      (image, i) =>
        `<button type="button" data-dot="${i}" aria-label="${image.label}" aria-current="${i === 0}"></button>`
    )
    .join("");
  const back = backImage(product);
  return `
    <div class="gallery reveal-media" data-gallery="${product.id}" data-reveal data-reveal-mode="gallery" draggable="false">
      <div class="gallery-track">${slides}</div>
      <img class="gallery-back-reveal" src="${back.src}" alt="${back.alt}" draggable="false">
      <span class="reveal-hint" data-reveal-hint role="img" aria-label="${revealHintLabel(false)}">${REVEAL_HINT_ICON}</span>
      <button type="button" class="gallery-nav prev" data-dir="-1" aria-label="Previous photo">‹</button>
      <button type="button" class="gallery-nav next" data-dir="1" aria-label="Next photo">›</button>
      <div class="dots">${dots}</div>
    </div>
  `;
}

function renderProduct(productId) {
  productId = canonicalProductId(productId);
  const product = PRODUCTS[productId];
  const ui = state.productUi[productId];
  const root = $(`#view-${productId}`);
  root.innerHTML = `
    <a class="back" href="#home">← All products</a>
    <div class="product-layout">
      ${galleryMarkup(product)}
      <div class="product-info">
        <h1>${product.name}</h1>
        <p class="price">${formatUZS(product.price)}</p>
        ${setCalloutMarkup()}
        <div class="section-label">
          <h2>Size</h2>
          <button type="button" class="linkish" data-chart="${productId}">Size chart</button>
        </div>
        <div class="sizes" role="group" aria-label="Size">
          ${SIZES.map(
            (size) =>
              `<button type="button" data-size="${size}" aria-pressed="${ui.size === size}">${size}</button>`
          ).join("")}
        </div>
        <div class="section-label"><h2>Quantity</h2></div>
        <div class="qty">
          <button type="button" data-qty="-1" aria-label="Decrease quantity">−</button>
          <output>${ui.qty}</output>
          <button type="button" data-qty="1" aria-label="Increase quantity">+</button>
        </div>
        <div class="actions" style="margin-top:18px">
          <button type="button" class="btn" data-add="${productId}">Add to cart</button>
          <button type="button" class="icon-btn heart" data-fav="${productId}" aria-pressed="${isFavorite(productId)}" aria-label="Favorite">♥</button>
        </div>
        <button type="button" class="btn ghost wide" data-preorder="${productId}" style="margin-top:10px">Pre-order</button>
        <p class="err" data-err="${productId}" role="alert"></p>
        ${completeLookMarkup(productId)}
        ${productAccordionsMarkup(product)}
      </div>
    </div>
  `;
  bindProduct(productId);
  setSlide(productId, ui.slide, false);
  bindReveal($(`[data-gallery="${productId}"]`));
}

function bindProduct(productId) {
  const root = $(`#view-${productId}`);
  const ui = state.productUi[productId];

  $$("[data-size]", root).forEach((btn) => {
    btn.addEventListener("click", () => {
      ui.size = btn.dataset.size;
      $$("[data-size]", root).forEach((other) => {
        other.setAttribute("aria-pressed", String(other === btn));
      });
      $(`[data-err="${productId}"]`).textContent = "";
    });
  });

  $$("[data-qty]", root).forEach((btn) => {
    btn.addEventListener("click", () => {
      ui.qty = Math.min(10, Math.max(1, ui.qty + Number(btn.dataset.qty)));
      $("output", root).textContent = String(ui.qty);
    });
  });

  $(`[data-add="${productId}"]`, root).addEventListener("click", () => {
    if (!addToCart(productId)) {
      $(`[data-err="${productId}"]`).textContent = "Choose a size first.";
      return;
    }
    $(`[data-err="${productId}"]`).textContent = "";
    $(`[data-err="${productId}"]`).className = "status";
    $(`[data-err="${productId}"]`).textContent = "Added to cart.";
  });

  $(`[data-fav="${productId}"]`, root).addEventListener("click", () => {
    toggleFavorite(productId);
  });

  $(`[data-preorder="${productId}"]`, root).addEventListener("click", () => {
    if (!ui.size) {
      $(`[data-err="${productId}"]`).className = "err";
      $(`[data-err="${productId}"]`).textContent = "Choose a size first.";
      return;
    }
    addToCart(productId);
    location.hash = "#cart";
    openCheckout();
  });

  $(`[data-chart="${productId}"]`, root).addEventListener("click", () => {
    openChart(productId);
  });

  $$("[data-quick-view]", root).forEach((btn) => {
    btn.addEventListener("click", () => openQuickView(btn.dataset.quickView));
  });

  bindGallery(productId);
}

function setSlide(productId, index, animate = true) {
  const product = PRODUCTS[productId];
  const ui = state.productUi[productId];
  const count = product.images.length;
  ui.slide = (index + count) % count;
  const gallery = $(`[data-gallery="${productId}"]`);
  if (!gallery) return;
  const track = $(".gallery-track", gallery);
  track.style.transition = animate ? "transform 0.28s ease, opacity 0.28s ease" : "none";
  track.style.transform = `translateX(-${ui.slide * 100}%)`;
  $$("[data-dot]", gallery).forEach((dot, i) => {
    dot.setAttribute("aria-current", String(i === ui.slide));
  });
  const hint = $("[data-reveal-hint]", gallery);
  if (ui.slide !== 0) {
    gallery.classList.remove("is-back");
    if (hint) hint.hidden = true;
  } else if (hint) {
    hint.hidden = false;
    syncRevealHint(hint, gallery.classList.contains("is-back"));
  }
}

function bindGallery(productId) {
  const gallery = $(`[data-gallery="${productId}"]`);
  if (!gallery) return;
  $$("[data-dir]", gallery).forEach((btn) => {
    btn.addEventListener("click", () => {
      setSlide(productId, state.productUi[productId].slide + Number(btn.dataset.dir));
    });
  });
  $$("[data-dot]", gallery).forEach((dot) => {
    dot.addEventListener("click", () => setSlide(productId, Number(dot.dataset.dot)));
  });

  let startX = 0;
  let deltaX = 0;
  gallery.addEventListener(
    "touchstart",
    (event) => {
      startX = event.changedTouches[0].clientX;
      deltaX = 0;
    },
    { passive: true }
  );
  gallery.addEventListener(
    "touchmove",
    (event) => {
      deltaX = event.changedTouches[0].clientX - startX;
    },
    { passive: true }
  );
  gallery.addEventListener("touchend", () => {
    if (Math.abs(deltaX) < 40) return;
    setSlide(productId, state.productUi[productId].slide + (deltaX < 0 ? 1 : -1));
  });
}

function showInfoDialog(dialogSel, titleSel) {
  const dialog = $(dialogSel);
  dialog.showModal();
  dialog.scrollTop = 0;
  $(titleSel)?.focus();
}

function measureDimLine(x1, y1, x2, y2, tick) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const px = (-dy / len) * tick;
  const py = (dx / len) * tick;
  return `
    <g class="measure-dim">
      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>
      <line x1="${x1 - px}" y1="${y1 - py}" x2="${x1 + px}" y2="${y1 + py}"/>
      <line x1="${x2 - px}" y1="${y2 - py}" x2="${x2 + px}" y2="${y2 + py}"/>
    </g>
  `;
}

function measureGuide(x1, y1, x2, y2) {
  return `<line class="measure-guide" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
}

function measureLabel(x, y, text, anchor = "middle", rotate = 0) {
  const transform = rotate ? ` transform="rotate(${rotate} ${x} ${y})"` : "";
  return `<text class="measure-label" x="${x}" y="${y}" text-anchor="${anchor}"${transform}>${text}</text>`;
}

function hoodieMeasureDiagram() {
  const ox = 156;
  const oy = 28;
  const x = (value) => value + ox;
  const y = (value) => value + oy;
  const sleeveStart = [148, 146];
  const sleeveEnd = [28, 534];
  const sleeveDx = sleeveEnd[0] - sleeveStart[0];
  const sleeveDy = sleeveEnd[1] - sleeveStart[1];
  const sleeveLen = Math.hypot(sleeveDx, sleeveDy);
  const sleeveOut = 64;
  const sleevePx = (-sleeveDy / sleeveLen) * sleeveOut;
  const sleevePy = (sleeveDx / sleeveLen) * sleeveOut;
  const sleeveA = [sleeveStart[0] + sleevePx, sleeveStart[1] + sleevePy];
  const sleeveB = [sleeveEnd[0] + sleevePx, sleeveEnd[1] + sleevePy];
  return `
    <figure class="measure-figure">
      <div class="measure-stage measure-stage-hoodie">
        <img class="measure-sketch" src="brand/size-chart-hoodie.png" width="640" height="551" alt="Flat hoodie sketch for chest, length, and sleeve measurements">
        <svg class="measure-overlay" viewBox="0 0 980 730" aria-hidden="true">
          ${measureGuide(x(sleeveStart[0]), y(sleeveStart[1]), x(sleeveA[0]), y(sleeveA[1]))}
          ${measureGuide(x(sleeveEnd[0]), y(sleeveEnd[1]), x(sleeveB[0]), y(sleeveB[1]))}
          ${measureDimLine(x(sleeveA[0]), y(sleeveA[1]), x(sleeveB[0]), y(sleeveB[1]), 16)}
          ${measureLabel((x(sleeveA[0]) + x(sleeveB[0])) / 2 - 18, (y(sleeveA[1]) + y(sleeveB[1])) / 2 + 8, "SLEEVE", "end")}
          ${measureGuide(x(456), y(102), x(668), y(102))}
          ${measureGuide(x(628), y(512), x(668), y(512))}
          ${measureGuide(x(668), y(498), x(668), y(512))}
          ${measureDimLine(x(668), y(102), x(668), y(498), 16)}
          ${measureLabel(x(686), y(308), "LENGTH", "start")}
          ${measureGuide(x(171), y(504), x(171), y(572))}
          ${measureGuide(x(468), y(504), x(468), y(572))}
          ${measureDimLine(x(171), y(572), x(468), y(572), 16)}
          ${measureLabel(x(320), y(604), "CHEST")}
        </svg>
      </div>
      <figcaption>Chest is full circumference around the chest. Length is collar seam to hem. Sleeve is shoulder seam to cuff.</figcaption>
    </figure>
  `;
}

function pantsMeasureDiagram() {
  const ox = 120;
  const oy = 54;
  const x = (value) => value + ox;
  const y = (value) => value + oy;
  return `
    <figure class="measure-figure">
      <div class="measure-stage measure-stage-pants">
        <img class="measure-sketch" src="brand/size-chart-pants.png" width="399" height="640" alt="Flat sweatpants sketch for waist, inseam, and length measurements">
        <svg class="measure-overlay" viewBox="0 0 640 750" aria-hidden="true">
          ${measureGuide(x(98), y(14), x(98), y(-10))}
          ${measureGuide(x(300), y(14), x(300), y(-10))}
          ${measureDimLine(x(98), y(-10), x(300), y(-10), 14)}
          ${measureLabel(x(199), y(-24), "WAIST")}
          ${measureGuide(x(104), y(14), x(-34), y(14))}
          ${measureGuide(x(14), y(622), x(-34), y(622))}
          ${measureDimLine(x(-34), y(14), x(-34), y(622), 14)}
          ${measureLabel(x(-58), y(318), "LENGTH", "middle", -90)}
          ${measureGuide(x(356), y(211), x(438), y(211))}
          ${measureGuide(x(384), y(622), x(438), y(622))}
          ${measureDimLine(x(438), y(211), x(438), y(622), 14)}
          ${measureLabel(x(462), y(416), "INSEAM", "middle", 90)}
        </svg>
      </div>
      <figcaption>Waist is relaxed to stretched. Inseam is crotch seam to hem. Length is waistband to hem.</figcaption>
    </figure>
  `;
}

function measureDiagramMarkup(productId) {
  return productId === PANTS_ID ? pantsMeasureDiagram() : hoodieMeasureDiagram();
}

function measureNote(productId) {
  if (productId === PANTS_ID) {
    return "Lay a favorite pair of sweatpants flat and compare waist, inseam, and length to this chart.";
  }
  return "Lay a favorite hoodie flat and compare chest, length, and sleeve to this chart.";
}

function openChart(productId) {
  productId = canonicalProductId(productId);
  const chart = PRODUCTS[productId].chart;
  $("#chart-title").textContent = chart.title;
  $("#chart-body").innerHTML = `
    ${measureDiagramMarkup(productId)}
    <p class="measure-note">${measureNote(productId)}</p>
    <table class="size-table">
      <thead><tr>${chart.headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead>
      <tbody>
        ${chart.rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}
      </tbody>
    </table>
    <p class="muted">Approximate garment measurements. Sizes run S–XXL.</p>
  `;
  showInfoDialog("#chart-dialog", "#chart-title");
}

function quickViewImages(product) {
  const front = product.images.find((image) => image.label === "Front") || product.images[0];
  const back = product.images.find((image) => image.label === "Back") || product.images[1];
  return [front, back].filter((image, index, list) => image && list.indexOf(image) === index);
}

function setQuickViewSlide(index) {
  const product = PRODUCTS[state.quickView.productId];
  if (!product) return;
  const images = quickViewImages(product);
  const count = images.length || product.images.length;
  state.quickView.slide = (index + count) % count;
  const image = (images[state.quickView.slide] || product.images[state.quickView.slide]);
  const img = $("#quick-view-image");
  if (img && image) {
    img.src = image.src;
    img.alt = image.alt;
  }
  $$("[data-qv-dot]").forEach((dot, i) => {
    dot.setAttribute("aria-current", String(i === state.quickView.slide));
  });
  const label = $("#quick-view-side");
  if (label && image) label.textContent = image.label;
}

function renderQuickView() {
  const product = PRODUCTS[state.quickView.productId];
  const body = $("#quick-view-body");
  if (!product || !body) return;
  const images = quickViewImages(product);
  const current = images[state.quickView.slide] || images[0] || product.images[0];
  body.innerHTML = `
    <div class="quick-view-layout">
      <div class="quick-view-media">
        <img id="quick-view-image" src="${current.src}" alt="${current.alt}">
        <button type="button" class="gallery-nav prev" data-qv-dir="-1" aria-label="Previous photo">‹</button>
        <button type="button" class="gallery-nav next" data-qv-dir="1" aria-label="Next photo">›</button>
        <div class="quick-view-switch" role="group" aria-label="Photo">
          ${images
            .map(
              (image, i) =>
                `<button type="button" data-qv-dot="${i}" aria-current="${i === state.quickView.slide}">${image.label.replace("Hoodie ", "").replace("Sweatpants ", "")}</button>`
            )
            .join("")}
        </div>
        <p class="sr-only" id="quick-view-side">${current.label}</p>
      </div>
      <div class="quick-view-info">
        <h2 id="quick-view-title" tabindex="-1">${product.name}</h2>
        <p class="price">${formatUZS(product.price)}</p>
        <p class="quick-view-discount">15% set discount applies automatically in cart</p>
        <div class="section-label"><h2>Size</h2></div>
        <div class="sizes" role="group" aria-label="Quick view size">
          ${SIZES.map(
            (size) =>
              `<button type="button" data-qv-size="${size}" aria-pressed="${state.quickView.size === size}">${size}</button>`
          ).join("")}
        </div>
        <button type="button" class="btn wide" id="quick-view-add" style="margin-top:16px">Add to cart</button>
        <p class="err" id="quick-view-msg" role="alert"></p>
        <a class="quick-view-full" href="#${product.id}">View full product page</a>
      </div>
    </div>
  `;
  bindQuickView();
}

function bindQuickView() {
  const dialog = $("#quick-view-dialog");
  $$("[data-qv-size]", dialog).forEach((btn) => {
    btn.addEventListener("click", () => {
      state.quickView.size = btn.dataset.qvSize;
      $$("[data-qv-size]", dialog).forEach((other) => {
        other.setAttribute("aria-pressed", String(other === btn));
      });
      const msg = $("#quick-view-msg");
      if (msg) {
        msg.className = "err";
        msg.textContent = "";
      }
    });
  });
  $$("[data-qv-dir]", dialog).forEach((btn) => {
    btn.addEventListener("click", () => setQuickViewSlide(state.quickView.slide + Number(btn.dataset.qvDir)));
  });
  $$("[data-qv-dot]", dialog).forEach((dot) => {
    dot.addEventListener("click", () => setQuickViewSlide(Number(dot.dataset.qvDot)));
  });
  $("#quick-view-add")?.addEventListener("click", () => {
    const msg = $("#quick-view-msg");
    if (!addToCartItem(state.quickView.productId, state.quickView.size, 1)) {
      if (msg) {
        msg.className = "err";
        msg.textContent = "Choose a size first.";
      }
      return;
    }
    if (msg) {
      msg.className = "status";
      msg.textContent = "Added to cart.";
    }
  });
  $(".quick-view-full", dialog)?.addEventListener("click", () => {
    dialog.close();
  });

  const media = $(".quick-view-media", dialog);
  if (!media || media.dataset.swipeBound === "1") return;
  media.dataset.swipeBound = "1";
  let startX = 0;
  let deltaX = 0;
  media.addEventListener(
    "touchstart",
    (event) => {
      startX = event.changedTouches[0].clientX;
      deltaX = 0;
    },
    { passive: true }
  );
  media.addEventListener(
    "touchmove",
    (event) => {
      deltaX = event.changedTouches[0].clientX - startX;
    },
    { passive: true }
  );
  media.addEventListener("touchend", () => {
    if (Math.abs(deltaX) < 40) return;
    setQuickViewSlide(state.quickView.slide + (deltaX < 0 ? 1 : -1));
  });
}

function openQuickView(productId) {
  productId = canonicalProductId(productId);
  if (!PRODUCTS[productId] || productId === SET_ID) return;
  state.quickView = { productId, size: "", slide: 0 };
  renderQuickView();
  showInfoDialog("#quick-view-dialog", "#quick-view-title");
}

function closeQuickView() {
  const dialog = $("#quick-view-dialog");
  if (dialog?.open) dialog.close();
}

function renderCart() {
  const root = $("#view-cart");
  captureCheckoutDraft();
  if (!state.cart.length) {
    state.promo.applied = "";
    state.promo.error = "";
    state.promo.skipWelcome = false;
    root.innerHTML = `
      <div class="panel">
        <h1>Cart</h1>
        <p class="empty">Your cart is empty.</p>
        <a class="btn" href="#home">Shop the drop</a>
      </div>
    `;
    return;
  }

  if (state.promo.applied && !lookupPromo(state.promo.applied)) {
    state.promo.applied = "";
  }
  maybeApplyWelcomeCredit();

  const pricing = cartPricing(state.cart);

  root.innerHTML = `
    <div class="panel stack">
      <h1>Cart</h1>
      ${state.cart
        .map((item, index) => {
          const product = PRODUCTS[canonicalProductId(item.id)];
          return `
            <div class="line-item">
              <img src="${product.images[0].src}" alt="${product.name}">
              <div>
                <h3>${product.name}</h3>
                <p class="muted">Size ${item.size} · ${formatUZS(PRICE)}</p>
                <div class="qty">
                  <button type="button" data-cart-qty="${index}" data-d="-1" aria-label="Decrease quantity">−</button>
                  <output>${item.qty}</output>
                  <button type="button" data-cart-qty="${index}" data-d="1" aria-label="Increase quantity">+</button>
                </div>
              </div>
              <button type="button" class="linkish" data-remove="${index}">Remove</button>
            </div>
          `;
        })
        .join("")}
      ${cartSummaryMarkup(pricing)}
      ${promoMarkup()}
      ${policyLineMarkup()}
      <p class="muted">No payment now. Leave your contact and we will notify you when the drop comes out.</p>
      <form id="preorder-form" class="stack" novalidate>
        <label>Name<input id="pre-name" name="Name" autocomplete="name" required></label>
        <label>Email<input id="pre-email" name="Email" type="email" autocomplete="email" required></label>
        <label>Phone number<input id="pre-number" name="Number" type="tel" autocomplete="tel" required></label>
        <button type="submit" class="btn wide" id="preorder-submit">Pre-order</button>
        <p id="preorder-msg" class="status" role="status"></p>
      </form>
    </div>
  `;

  restoreCheckoutDraft();

  $$("[data-cart-qty]", root).forEach((btn) => {
    btn.addEventListener("click", () => updateCartItem(Number(btn.dataset.cartQty), Number(btn.dataset.d)));
  });
  $$("[data-remove]", root).forEach((btn) => {
    btn.addEventListener("click", () => removeCartItem(Number(btn.dataset.remove)));
  });
  const applyBtn = $("#promo-apply", root);
  if (applyBtn) applyBtn.addEventListener("click", applyPromoCode);
  const promoInput = $("#promo-code", root);
  if (promoInput) {
    promoInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        applyPromoCode();
      }
    });
  }
  const removeBtn = $("#promo-remove", root);
  if (removeBtn) removeBtn.addEventListener("click", removePromoCode);
  $("#preorder-form").addEventListener("submit", submitPreorder);
}

function openCheckout() {
  const form = $("#preorder-form");
  if (form) form.scrollIntoView({ behavior: "smooth", block: "center" });
  const name = $("#pre-name");
  if (name) name.focus();
}

async function submitPreorder(event) {
  event.preventDefault();
  const name = $("#pre-name").value.trim();
  const email = $("#pre-email").value.trim();
  const number = $("#pre-number").value.trim();
  const msg = $("#preorder-msg");
  const submit = $("#preorder-submit");

  if (!name || !email || !number || !$("#pre-email").checkValidity()) {
    msg.className = "err";
    msg.textContent = "Add your name, a valid email, and phone number.";
    return;
  }
  if (!state.cart.length) {
    msg.className = "err";
    msg.textContent = "Your cart is empty.";
    return;
  }

  const pricing = cartPricing(state.cart);
  const payload = buildPreorderPayload({
    name,
    email,
    number,
    cart: state.cart,
    promoCode: state.promo.applied,
  });
  window.__veexozLastPayload = payload;
  submit.disabled = true;
  msg.className = "status";
  msg.textContent = "Sending…";

  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (String(data.success) !== "true") throw new Error("send failed");

    state.history.unshift({
      id: Date.now(),
      date: new Date().toISOString(),
      name,
      email,
      number,
      items: state.cart.map((item) => ({ ...item })),
      subtotal: pricing.subtotal,
      setDiscount: pricing.set.amount,
      promoCode: pricing.promoCode,
      promoDiscount: pricing.promoAmount,
      total: pricing.total,
      order: payload.Order,
    });
    if (pricing.promoCode === WELCOME_PROMO) {
      const member = currentMember();
      if (member) {
        member.creditUsed = true;
        save(STORAGE.member, member);
      }
    }
    state.cart = [];
    state.promo.applied = "";
    state.promo.input = "";
    state.promo.error = "";
    state.promo.skipWelcome = false;
    state.checkoutDraft = { name: "", email: "", number: "" };
    persist();
    renderCartChrome();
    render();
    $("#success-dialog").showModal();
  } catch {
    msg.className = "err";
    msg.textContent = "It did not send. Please email veexozclo@gmail.com or message @byveexoz on Instagram.";
  } finally {
    submit.disabled = false;
  }
}

function renderFavorites() {
  const root = $("#view-favorites");
  const items = state.favorites.map((id) => PRODUCTS[canonicalProductId(id)]).filter(Boolean);
  if (!items.length) {
    root.innerHTML = `
      <div class="panel">
        <h1>Favorites</h1>
        <p class="empty">No favorites yet. Tap the heart on a product to save it.</p>
      </div>
    `;
    return;
  }
  root.innerHTML = `
    <div class="panel">
      <h1>Favorites</h1>
      ${items
        .map(
          (product) => `
            <div class="fav-card">
              <img src="${product.images[0].src}" alt="${product.name}">
              <div>
                <a href="#${product.id}"><strong>${product.name}</strong></a>
                <p class="price">${formatUZS(product.price)}</p>
              </div>
              <button type="button" class="linkish" data-unfav="${product.id}">Remove</button>
            </div>
          `
        )
        .join("")}
    </div>
  `;
  $$("[data-unfav]", root).forEach((btn) => {
    btn.addEventListener("click", () => toggleFavorite(btn.dataset.unfav));
  });
}

function renderHistory() {
  const root = $("#view-history");
  if (!state.history.length) {
    root.innerHTML = `
      <div class="panel">
        <h1>Purchase History</h1>
        <p class="empty">No pre-orders yet.</p>
      </div>
    `;
    return;
  }
  root.innerHTML = `
    <div class="panel">
      <h1>Purchase History</h1>
      ${state.history
        .map((order) => {
          const when = new Date(order.date).toLocaleString();
          return `
            <article class="history-card">
              <strong>${when}</strong>
              <p class="muted">${order.order}</p>
              <p class="price">${formatUZS(order.total)}</p>
              <p class="muted">${order.name} · ${order.email} · ${order.number}</p>
            </article>
          `;
        })
        .join("")}
    </div>
  `;
}

function addSetToCart() {
  const size = state.productUi[SET_ID].size;
  if (!size) return false;
  for (const productId of [HOODIE_ID, PANTS_ID]) {
    const product = PRODUCTS[productId];
    const existing = state.cart.find((item) => item.id === productId && item.size === size);
    if (existing) existing.qty = Math.min(10, existing.qty + 1);
    else state.cart.push({ id: productId, name: product.name, size, qty: 1 });
  }
  persist();
  renderCartChrome();
  return true;
}

function renderSet() {
  const product = PRODUCTS[SET_ID];
  const ui = state.productUi[SET_ID];
  const root = $(`#view-${SET_ID}`);
  if (!root) return;
  root.innerHTML = `
    <a class="back" href="#home">← All products</a>
    <div class="product-layout">
      ${galleryMarkup(product)}
      <div class="product-info">
        <h1>${product.name}</h1>
        <p class="price set-price"><s>${formatUZS(PRICE * 2)}</s> ${formatUZS(SET_PRICE)}</p>
        <p class="set-discount-note">15% set discount</p>
        <div class="section-label">
          <h2>Size</h2>
          <span class="chart-links">
            <button type="button" class="linkish" data-chart="${HOODIE_ID}">Hoodie size chart</button>
            <button type="button" class="linkish" data-chart="${PANTS_ID}">Sweatpants size chart</button>
          </span>
        </div>
        <div class="sizes" role="group" aria-label="Set size">
          ${SIZES.map(
            (size) =>
              `<button type="button" data-size="${size}" aria-pressed="${ui.size === size}">${size}</button>`
          ).join("")}
        </div>
        <div class="actions" style="margin-top:18px">
          <button type="button" class="btn" data-add-set>Add set to cart</button>
        </div>
        <button type="button" class="btn ghost wide" data-preorder-set style="margin-top:10px">Pre-order</button>
        <p class="err" data-err="${SET_ID}" role="alert"></p>
        ${productAccordionsMarkup(product)}
      </div>
    </div>
  `;

  $$("[data-size]", root).forEach((btn) => {
    btn.addEventListener("click", () => {
      ui.size = btn.dataset.size;
      $$("[data-size]", root).forEach((other) => {
        other.setAttribute("aria-pressed", String(other === btn));
      });
      $(`[data-err="${SET_ID}"]`).textContent = "";
    });
  });
  $("[data-add-set]", root).addEventListener("click", () => {
    const err = $(`[data-err="${SET_ID}"]`);
    if (!addSetToCart()) {
      err.className = "err";
      err.textContent = "Choose a size first.";
      return;
    }
    err.className = "status";
    err.textContent = "Set added to cart.";
  });
  $("[data-preorder-set]", root).addEventListener("click", () => {
    const err = $(`[data-err="${SET_ID}"]`);
    if (!ui.size) {
      err.className = "err";
      err.textContent = "Choose a size first.";
      return;
    }
    addSetToCart();
    location.hash = "#cart";
    openCheckout();
  });
  $$("[data-chart]", root).forEach((btn) => {
    btn.addEventListener("click", () => openChart(btn.dataset.chart));
  });
  bindGallery(SET_ID);
  setSlide(SET_ID, ui.slide, false);
  bindReveal($(`[data-gallery="${SET_ID}"]`));
}

function render() {
  renderProduct("black-n-grey-hoodie");
  renderProduct("black-n-grey-pants");
  renderSet();
  renderCart();
  renderFavorites();
  renderHistory();
  renderCartChrome();
}

function currentTheme() {
  return window.VEEXOZ_THEME?.get() === "dark" ? "dark" : "light";
}

function syncThemeToggle() {
  const btn = $("#theme-toggle");
  if (!btn) return;
  const dark = currentTheme() === "dark";
  btn.setAttribute("aria-pressed", String(dark));
  btn.setAttribute("aria-label", dark ? "Switch to Light Side" : "Switch to Dark Side");
  const label = $(".theme-toggle-label", btn);
  if (label) label.textContent = dark ? "Dark" : "Light";
}

function setReveal(el, on) {
  if (!el) return;
  if (el.dataset.revealMode === "gallery") {
    const productId = el.dataset.gallery;
    if (on && state.productUi[productId]?.slide !== 0) on = false;
  }
  el.classList.toggle("is-back", on);
  const hint = $("[data-reveal-hint]", el);
  if (hint && !hint.hidden) syncRevealHint(hint, on);
  const back = $(".reveal-back, .gallery-back-reveal", el);
  if (back) back.setAttribute("aria-hidden", String(!on));
}

function bindReveal(el) {
  if (!el || el.dataset.revealBound === "1") return;
  el.dataset.revealBound = "1";
  el.setAttribute("draggable", "false");
  const hint = $("[data-reveal-hint]", el);
  if (hint) syncRevealHint(hint, false);
  const href = el.dataset.productHref || "";

  const HOLD_MS = 250;
  const TAP_SLOP = 18;

  let holdTimer = 0;
  let startX = 0;
  let startY = 0;
  let holding = false;
  let revealed = false;
  let moved = false;
  let suppressClick = false;
  let gestureSettled = false;
  let trackingTouch = false;

  const canReveal = () => {
    if (el.dataset.revealMode === "gallery") {
      return state.productUi[el.dataset.gallery]?.slide === 0;
    }
    return true;
  };

  const clearHold = () => {
    holding = false;
    clearTimeout(holdTimer);
  };

  const armSuppressClick = () => {
    suppressClick = true;
    window.setTimeout(() => {
      suppressClick = false;
    }, 450);
  };

  const startHold = (x, y) => {
    startX = x;
    startY = y;
    holding = true;
    revealed = false;
    moved = false;
    gestureSettled = false;
    clearTimeout(holdTimer);
    if (!canReveal()) return;
    holdTimer = window.setTimeout(() => {
      if (!holding || moved) return;
      revealed = true;
      setReveal(el, true);
    }, HOLD_MS);
  };

  const trackMove = (x, y) => {
    if (!holding || moved) return;
    if (Math.hypot(x - startX, y - startY) > TAP_SLOP) {
      moved = true;
      clearHold();
      if (revealed) setReveal(el, false);
      revealed = false;
    }
  };

  const releaseReveal = () => {
    const wasRevealed = revealed;
    clearHold();
    if (wasRevealed) {
      setReveal(el, false);
      revealed = false;
    }
    return wasRevealed;
  };

  const settleTouchGesture = (allowNavigate) => {
    if (gestureSettled) return;
    gestureSettled = true;
    trackingTouch = false;
    const wasRevealed = releaseReveal();
    if (wasRevealed || moved || !allowNavigate) {
      if (wasRevealed || moved) armSuppressClick();
      return;
    }
    if (!href) return;
    location.hash = href;
    armSuppressClick();
  };

  el.addEventListener(
    "touchstart",
    (event) => {
      const touch = event.changedTouches[0];
      if (!touch) return;
      trackingTouch = true;
      startHold(touch.clientX, touch.clientY);
    },
    { passive: true }
  );
  el.addEventListener(
    "touchmove",
    (event) => {
      const touch = event.changedTouches[0];
      if (!touch) return;
      trackMove(touch.clientX, touch.clientY);
    },
    { passive: true }
  );
  el.addEventListener(
    "touchend",
    () => {
      settleTouchGesture(true);
    },
    { passive: true }
  );
  el.addEventListener(
    "touchcancel",
    () => {
      settleTouchGesture(false);
    },
    { passive: true }
  );

  el.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && FINE_POINTER.matches) return;
    if (trackingTouch || holding) return;
    startHold(event.clientX, event.clientY);
  });
  el.addEventListener("pointermove", (event) => {
    if (trackingTouch) return;
    trackMove(event.clientX, event.clientY);
  });
  el.addEventListener("pointerup", (event) => {
    if (event.pointerType === "mouse" && FINE_POINTER.matches) return;
    if (trackingTouch || gestureSettled) return;
    settleTouchGesture(true);
  });
  el.addEventListener("pointercancel", () => {
    if (trackingTouch || gestureSettled) return;
    settleTouchGesture(false);
  });
  el.addEventListener("contextmenu", (event) => event.preventDefault());
  el.addEventListener("dragstart", (event) => event.preventDefault());
  el.addEventListener("click", (event) => {
    if (!href) return;
    event.preventDefault();
    if (suppressClick || moved || revealed) return;
    location.hash = href;
  });
  el.addEventListener("keydown", (event) => {
    if (!href) return;
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    location.hash = href;
  });

  if (FINE_POINTER.matches) {
    el.addEventListener("mouseenter", () => {
      if (canReveal()) setReveal(el, true);
    });
    el.addEventListener("mouseleave", () => setReveal(el, false));
  }
}

function bindAllReveals(root = document) {
  $$("[data-reveal]", root).forEach((el) => bindReveal(el));
}

function cleanFirstName(value) {
  const first = String(value || "")
    .trim()
    .split(/\s+/)[0] || "";
  const letters = first.replace(/[^\p{L}'’-]/gu, "");
  if (!letters) return "";
  return letters.charAt(0).toUpperCase() + letters.slice(1).toLowerCase();
}

function formatMemberId(id) {
  const raw = String(id ?? "").trim();
  if (!raw) return "X PASS";
  if (/^X\s*-\s*.+/i.test(raw)) {
    const name = cleanFirstName(raw.replace(/^X\s*-\s*/i, ""));
    return name ? `X - ${name}` : "X PASS";
  }
  const name = cleanFirstName(raw);
  return name ? `X - ${name}` : "X PASS";
}

function memberPassLabel(member) {
  if (!member) return "X PASS";
  if (member.firstName) return formatMemberId(member.firstName);
  return formatMemberId(member.id);
}

function currentMember() {
  const member = load(STORAGE.member, null);
  return member && member.id ? member : null;
}

const MEMBER_SIGNUP_EMAIL = "veexozclo@gmail.com";
const MEMBER_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TELEGRAM_USERNAME_RE = /^[A-Za-z0-9_]{4,32}$/;

function normalizeTelegramHandle(value) {
  let handle = String(value || "").trim();
  handle = handle.replace(/^https?:\/\//i, "");
  handle = handle.replace(/^t\.me\//i, "");
  handle = handle.replace(/\/$/, "");
  if (handle.startsWith("@")) handle = handle.slice(1);
  if (!TELEGRAM_USERNAME_RE.test(handle)) return "";
  return `@${handle}`;
}

function normalizeMemberContact(value) {
  const contact = String(value || "").trim();
  if (MEMBER_EMAIL_RE.test(contact)) return contact;
  return normalizeTelegramHandle(contact);
}

function memberSuccessCopy(member) {
  const passId = memberPassLabel(member);
  if (member.creditUsed) {
    return `${passId}. Your NEW50 welcome credit has already been used.`;
  }
  return `${passId}. Use code NEW50 for 50 000 UZS off your first piece.`;
}

function syncMemberUi() {
  const member = currentMember();
  $$("[data-member-id]").forEach((el) => {
    el.textContent = memberPassLabel(member);
  });
  const form = $("#member-form");
  const success = $("#member-success");
  const copy = $("#member-success-copy");
  if (copy && member) copy.textContent = memberSuccessCopy(member);
  if (!form || !success) return;
  form.hidden = Boolean(member);
  success.hidden = !member;
  syncPromoPill();
}

function memberPromptSeen() {
  return load(STORAGE.memberPrompt, "") === "seen";
}

function syncPromoPill() {
  const pill = $("#float-promo");
  if (!pill) return;
  const dialogOpen = Boolean($("#member-dialog")?.open);
  const show = memberPromptSeen() && !currentMember() && !dialogOpen;
  pill.hidden = !show;
  pill.setAttribute("aria-hidden", String(!show));
  if (!show) {
    pill.classList.remove("is-on");
    return;
  }
  requestAnimationFrame(() => {
    if (!pill.hidden) pill.classList.add("is-on");
  });
}

function markMemberPromptSeen() {
  save(STORAGE.memberPrompt, "seen");
  syncPromoPill();
}

function openMemberCard() {
  setMenu(false);
  syncMemberUi();
  const dialog = $("#member-dialog");
  if (!dialog) return;
  dialog.showModal();
  dialog.scrollTop = 0;
  syncPromoPill();
  $("#member-title")?.focus();
}

function closeMemberCard() {
  markMemberPromptSeen();
  $("#member-dialog")?.close();
  syncPromoPill();
}

async function claimMember(event) {
  event.preventDefault();
  const firstName = cleanFirstName($("#member-firstname")?.value);
  const contact = normalizeMemberContact($("#member-contact").value);
  const optin = $("#member-optin").checked;
  const msg = $("#member-msg");
  const submit = $("#member-submit");
  if (!firstName) {
    msg.className = "err";
    msg.textContent = "Enter your first name.";
    return;
  }
  if (!contact) {
    msg.className = "err";
    msg.textContent = "Enter a valid email or Telegram @handle.";
    return;
  }
  if (!optin) {
    msg.className = "err";
    msg.textContent = "Please agree to receive drop updates.";
    return;
  }

  const memberCode = `X - ${firstName}`;
  const payload = {
    type: "member_signup",
    _subject: "VEEXOZ X Pass signup",
    Name: firstName,
    Email: MEMBER_SIGNUP_EMAIL,
    Number: contact,
    Contact: contact,
    MemberId: memberCode,
    Order: `X Pass Signup (${memberCode}) — ${contact} — Promo: NEW50`,
    Total: "0 UZS",
  };

  if (submit) {
    submit.disabled = true;
    submit.textContent = "Claiming…";
  }
  msg.className = "status";
  msg.textContent = "Claiming…";

  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (String(data.success) !== "true") throw new Error("claim failed");

    save(STORAGE.member, {
      id: memberCode,
      passId: memberCode,
      firstName,
      memberNumber: null,
      contact,
      claimedAt: new Date().toISOString(),
      creditUsed: false,
    });
    markMemberPromptSeen();
    msg.textContent = "";
    syncMemberUi();
    renderCart();
    renderCartChrome();
  } catch {
    msg.className = "err";
    msg.textContent = "Could not claim your X Pass. Please try again.";
  } finally {
    if (submit) {
      submit.disabled = false;
      submit.textContent = "CLAIM MY X PASS";
    }
  }
}

function bindScrollReveal() {
  const nodes = $$(".reveal-on-scroll");
  if (!nodes.length) return;
  if (!("IntersectionObserver" in window) || REDUCE_MOTION.matches) {
    nodes.forEach((node) => node.classList.add("is-in"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
  );
  nodes.forEach((node) => observer.observe(node));
}

function maybeAutoOpenMember() {
  if (currentMember()) return;
  if (load(STORAGE.memberPrompt, "") === "seen") return;
  window.setTimeout(() => {
    if (currentMember() || document.querySelector("dialog[open]")) return;
    openMemberCard();
    markMemberPromptSeen();
  }, 2400);
}

function bindStudio() {
  bindAllReveals();
  bindScrollReveal();
  syncMemberUi();
  $("#member-form")?.addEventListener("submit", claimMember);
  $("#member-close")?.addEventListener("click", closeMemberCard);
  $("#member-dismiss")?.addEventListener("click", closeMemberCard);
  $("#member-dialog")?.addEventListener("close", () => {
    markMemberPromptSeen();
    syncPromoPill();
  });
  $("#float-promo")?.addEventListener("click", openMemberCard);
  syncPromoPill();
  maybeAutoOpenMember();
}

function bindChrome() {
  syncThemeToggle();
  $("#theme-toggle")?.addEventListener("click", () => {
    window.VEEXOZ_THEME?.toggle();
    syncThemeToggle();
  });
  $("#menu-btn").addEventListener("click", () => {
    const open = $("#menu-btn").getAttribute("aria-expanded") !== "true";
    setMenu(open);
  });
  $$("#nav-panel a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });
  $("#nav-panel").addEventListener("click", (event) => {
    if (event.target === $("#nav-panel")) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });
  $("#float-cart").addEventListener("click", () => {
    location.hash = "#cart";
  });
  $("#chart-close").addEventListener("click", () => $("#chart-dialog").close());
  $("#quick-view-close")?.addEventListener("click", closeQuickView);
  $("#policy-close").addEventListener("click", () => $("#policy-dialog").close());
  $("#faq-close").addEventListener("click", () => $("#faq-dialog").close());
  $("#about-close").addEventListener("click", () => $("#about-dialog").close());
  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-policy]")) {
      event.preventDefault();
      openPolicy();
      return;
    }
    if (event.target.closest("[data-faq]")) {
      event.preventDefault();
      openFaq();
      return;
    }
    if (event.target.closest("[data-about]")) {
      event.preventDefault();
      openAbout();
      return;
    }
    if (event.target.closest("[data-claim-card]")) {
      event.preventDefault();
      openMemberCard();
      return;
    }
    if (event.target.closest("[data-shop-set]")) {
      shopTheSet(event);
    }
  });
  syncChromeHeight();
  window.addEventListener("resize", syncChromeHeight);
  $("#success-close").addEventListener("click", () => {
    $("#success-dialog").close();
    location.hash = "#home";
  });
  $("#success-history").addEventListener("click", () => {
    $("#success-dialog").close();
    location.hash = "#history";
  });

  window.addEventListener("hashchange", route);
  window.addEventListener(
    "scroll",
    () => {
      const cart = $("#float-cart");
      if (!cart.classList.contains("is-compact")) cart.classList.add("is-compact");
      clearTimeout(state.scrollTimer);
      state.scrollTimer = setTimeout(() => {
        cart.classList.remove("is-compact");
      }, 460);
    },
    { passive: true }
  );
  document.addEventListener("keydown", (event) => {
    if (document.querySelector("dialog[open]")) {
      if ($("#quick-view-dialog")?.open) {
        if (event.key === "ArrowRight") setQuickViewSlide(state.quickView.slide + 1);
        if (event.key === "ArrowLeft") setQuickViewSlide(state.quickView.slide - 1);
      }
      return;
    }
    const routeName = currentRoute();
    if (routeName !== "black-n-grey-hoodie" && routeName !== "black-n-grey-pants" && routeName !== "black-n-grey-set") return;
    if (event.key === "ArrowRight") setSlide(routeName, state.productUi[routeName].slide + 1);
    if (event.key === "ArrowLeft") setSlide(routeName, state.productUi[routeName].slide - 1);
  });
}

window.VEEXOZ = {
  buildPreorderPayload,
  cartPricing,
  cartTotal,
  formatAmount,
  formatUZS,
  PRODUCTS,
  PRODUCT_ID_ALIASES,
  PROMO_CODES,
  PRICE,
  canonicalProductId,
  ENDPOINT,
  normalizeMemberContact,
  getState: () => state,
  getTheme: currentTheme,
  currentMember,
};

bindChrome();
bindStudio();
route();
