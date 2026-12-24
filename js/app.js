const ENDPOINT =
  "https://script.google.com/macros/s/AKfycbxcb3QA5uuCmPkM0nkVbmYVGQRvSbTvHvPEq1tSG_YFl4LoSQ4IOJQyqPD140qacN3G/exec";

const PRICE = 499000;
const SIZES = ["S", "M", "L", "XL", "XXL"];
const STORAGE = {
  cart: "veexoz.cart",
  favorites: "veexoz.favorites",
  history: "veexoz.history",
};

const PRODUCT_ID_ALIASES = {
  hoodie: "black-n-grey-hoodie",
  pants: "black-n-grey-pants",
  "colorblock-hoodie": "black-n-grey-hoodie",
  "colorblock-sweatpants": "black-n-grey-pants",
};

const PRODUCTS = {
  "black-n-grey-hoodie": {
    id: "black-n-grey-hoodie",
    name: "Black n' Grey Hoodie",
    price: PRICE,
    description:
      "Oversized Black n' Grey hoodie with a kangaroo pocket, ribbed cuffs and hem, and the VEEXOZ bolt on the chest.",
    images: [
      { src: "products/black-n-grey-hoodie-front.jpg", alt: "Black n' Grey Hoodie front view", label: "Front" },
      { src: "products/black-n-grey-hoodie-back.jpg", alt: "Black n' Grey Hoodie back view", label: "Back" },
      { src: "products/black-n-grey-hoodie-cuff.jpg", alt: "Black n' Grey Hoodie ribbed cuff with woven VEEXOZ tag", label: "Cuff tag" },
    ],
    chart: {
      title: "Black n' Grey Hoodie size chart (cm)",
      headers: ["Size", "Chest", "Length", "Sleeve"],
      rows: [
        ["S", "112", "68", "60"],
        ["M", "118", "70", "62"],
        ["L", "124", "72", "64"],
        ["XL", "130", "74", "66"],
        ["XXL", "136", "76", "68"],
      ],
    },
  },
  "black-n-grey-pants": {
    id: "black-n-grey-pants",
    name: "Black n' Grey Sweatpants",
    price: PRICE,
    description:
      "Wide-leg Black n' Grey sweatpants with a drawstring waist and the VEEXOZ bolt on the left hip. Cut to match the hoodie.",
    images: [
      { src: "products/black-n-grey-pants-front.jpg", alt: "Black n' Grey Sweatpants front view", label: "Front" },
      { src: "products/black-n-grey-pants-back.jpg", alt: "Black n' Grey Sweatpants back view", label: "Back" },
    ],
    chart: {
      title: "Black n' Grey Sweatpants size chart (cm)",
      headers: ["Size", "Waist", "Hip", "Length"],
      rows: [
        ["S", "72–80", "108", "102"],
        ["M", "76–84", "112", "104"],
        ["L", "80–88", "116", "106"],
        ["XL", "84–92", "120", "108"],
        ["XXL", "88–96", "124", "110"],
      ],
    },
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

function cartTotal(cart) {
  return cart.reduce((sum, item) => sum + item.qty * PRICE, 0);
}

function buildOrderText(cart) {
  return cart
    .map((item) => `${PRODUCTS[canonicalProductId(item.id)]?.name || item.name}, ${item.size} x ${item.qty}`)
    .join("; ");
}

function buildPreorderPayload({ name, email, number, cart }) {
  return {
    _subject: `VEEXOZ pre-order from ${name}`,
    Name: name,
    Email: email,
    Number: number,
    Order: buildOrderText(cart),
    Total: formatUZS(cartTotal(cart)),
  };
}

const state = {
  cart: load(STORAGE.cart, []),
  favorites: load(STORAGE.favorites, []),
  history: load(STORAGE.history, []),
  productUi: {
    "black-n-grey-hoodie": { size: "", qty: 1, slide: 0 },
    "black-n-grey-pants": { size: "", qty: 1, slide: 0 },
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

function addToCart(productId) {
  productId = canonicalProductId(productId);
  const product = PRODUCTS[productId];
  const ui = state.productUi[productId];
  if (!ui.size) return false;
  const existing = state.cart.find((item) => item.id === productId && item.size === ui.size);
  if (existing) existing.qty = Math.min(10, existing.qty + ui.qty);
  else {
    state.cart.push({
      id: productId,
      name: product.name,
      size: ui.size,
      qty: ui.qty,
    });
  }
  persist();
  renderCartChrome();
  return true;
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

function renderCartChrome() {
  const count = cartCount(state.cart);
  const badge = $("#float-badge");
  const totalEl = $("#float-total");
  badge.textContent = String(count);
  badge.hidden = count === 0;
  totalEl.textContent = formatAmount(cartTotal(state.cart));
  $("#float-cart").setAttribute(
    "aria-label",
    count ? `Cart, ${count} items, ${formatUZS(cartTotal(state.cart))}` : "Cart, empty"
  );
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
  return `
    <div class="gallery" data-gallery="${product.id}">
      <div class="gallery-track">${slides}</div>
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
        <p class="kicker">VXZ</p>
        <h1>${product.name}</h1>
        <p class="price">${formatUZS(product.price)}</p>
        <p class="lede">${product.description}</p>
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
      </div>
    </div>
  `;
  bindProduct(productId);
  setSlide(productId, ui.slide, false);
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
  track.style.transition = animate ? "transform 0.28s ease" : "none";
  track.style.transform = `translateX(-${ui.slide * 100}%)`;
  $$("[data-dot]", gallery).forEach((dot, i) => {
    dot.setAttribute("aria-current", String(i === ui.slide));
  });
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

function openChart(productId) {
  const chart = PRODUCTS[productId].chart;
  $("#chart-title").textContent = chart.title;
  $("#chart-body").innerHTML = `
    <table class="size-table">
      <thead><tr>${chart.headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead>
      <tbody>
        ${chart.rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}
      </tbody>
    </table>
    <p class="muted">Approximate garment measurements. Sizes run S–XXL.</p>
  `;
  $("#chart-dialog").showModal();
}

function renderCart() {
  const root = $("#view-cart");
  if (!state.cart.length) {
    root.innerHTML = `
      <div class="panel">
        <h1>Cart</h1>
        <p class="empty">Your cart is empty.</p>
        <a class="btn" href="#home">Shop the drop</a>
      </div>
    `;
    return;
  }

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
      <p class="price">Total ${formatUZS(cartTotal(state.cart))}</p>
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

  $$("[data-cart-qty]", root).forEach((btn) => {
    btn.addEventListener("click", () => updateCartItem(Number(btn.dataset.cartQty), Number(btn.dataset.d)));
  });
  $$("[data-remove]", root).forEach((btn) => {
    btn.addEventListener("click", () => removeCartItem(Number(btn.dataset.remove)));
  });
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

  const payload = buildPreorderPayload({ name, email, number, cart: state.cart });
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
      total: cartTotal(state.cart),
      order: payload.Order,
    });
    state.cart = [];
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

function render() {
  renderProduct("black-n-grey-hoodie");
  renderProduct("black-n-grey-pants");
  renderCart();
  renderFavorites();
  renderHistory();
  renderCartChrome();
}

function bindChrome() {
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
      $("#float-cart").classList.add("is-compact");
      clearTimeout(state.scrollTimer);
      state.scrollTimer = setTimeout(() => {
        $("#float-cart").classList.remove("is-compact");
      }, 280);
    },
    { passive: true }
  );
  document.addEventListener("keydown", (event) => {
    const routeName = currentRoute();
    if (routeName !== "black-n-grey-hoodie" && routeName !== "black-n-grey-pants") return;
    if (event.key === "ArrowRight") setSlide(routeName, state.productUi[routeName].slide + 1);
    if (event.key === "ArrowLeft") setSlide(routeName, state.productUi[routeName].slide - 1);
  });
}

window.VEEXOZ = {
  buildPreorderPayload,
  formatAmount,
  formatUZS,
  PRODUCTS,
  PRODUCT_ID_ALIASES,
  canonicalProductId,
  ENDPOINT,
  getState: () => state,
};

bindChrome();
route();
