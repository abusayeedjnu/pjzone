"use strict";

const STORE = {
  whatsappNumber: "8801XXXXXXXXX",
  delivery: { dhaka: 70, outside: 130 }
};

let PRODUCTS = [];

const ART = {
  tee:"M30 15 10 28l9 16 9-5v46h44V39l9 5 9-16-20-13q-20 14-40 0z",
  shirt:"M30 14 12 24l10 22 10-5v59h36V41l10 5 10-22-18-10-15 12H45zM50 26v74",
  hoodie:"M36 26C34 2 66 2 64 26l18 8 12 40-13 4-9-25v39H28V53l-9 25-13-4 12-40zM42 26q8 14 16 0 2-16-8-16t-8 16zM36 66h28l5 16H31z",
  jersey:"M32 10 8 22l8 20 10-4v52h48V38l10 4 8-20-24-12-18 14z",
  buds:"M18 52h64v18q0 20-20 20H38q-20 0-20-20zM30 12a10 10 0 0 1 6 18v20h-9V30a10 10 0 0 1 3-18zm40 0a10 10 0 0 0-6 18v20h9V30a10 10 0 0 0-3-18z",
  watch:"M36 5h28v20q10 3 10 13v24q0 10-10 13v20H36V75q-10-3-10-13V38q0-10 10-13z",
  bank:"M28 8h44q8 0 8 8v68q0 8-8 8H28q-8 0-8-8V16q0-8 8-8z"
};

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const money = amount => "৳" + amount.toLocaleString("en-IN");
const escapeHtml = value => String(value).replace(/[&<>"]/g, character => `&#${character.charCodeAt(0)};`);

let category = "All";
let cart = readStorage("pj-cart", []).filter(item => item.id != null || item.custom);
let wishlist = readStorage("pj-wishlist", []);
let jerseyColor = "Blue";

function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The store remains usable when browser storage is unavailable.
  }
}

function toast(message) {
  const notice = $("#msg");
  const open = document.querySelector("dialog[open]");
  (open || document.body).append(notice);
  notice.textContent = message;
  notice.classList.add("show");
  clearTimeout(toast.timeout);
  toast.timeout = setTimeout(() => notice.classList.remove("show"), 1800);
}

function showProducts() {
  const query = $("#searchline").value.trim().toLowerCase();
  const sort = Number($("#sort").value);
  const list = PRODUCTS
    .filter(product =>
      (query || category === "All" || (category === "Saved" ? wishlist.includes(product.id) : product.category === category)) &&
      `${product.name} ${product.category}`.toLowerCase().includes(query)
    )
    .sort((a, b) => sort ? (a.price - b.price) * sort : b.id - a.id);

  $("#grid").innerHTML = list.map(product => {
    const saved = wishlist.includes(product.id);
    const discount = product.old ? Math.round((1 - product.price / product.old) * 100) : 0;
    return `
      <article class="product">
        <div class="product-media" data-open="${product.id}" style="background:${product.bg}">
          ${discount ? `<span class="badge">${discount}% off</span>` : ""}
          <button class="wish ${saved ? "saved" : ""}" data-wish="${product.id}"
                  aria-label="${saved ? "Remove" : "Save"} ${escapeHtml(product.name)}"
                  aria-pressed="${saved}">${saved ? "♥" : "♡"}</button>
          ${product.image
            ? `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">`
            : `<svg viewBox="0 0 100 100" aria-hidden="true"
                 fill="${product.category === "Gadget" ? "#171914" : "#3d57dc"}">
                <path d="${ART[product.art] || ART.tee}"/>
              </svg>`}
          <button class="quick" data-id="${product.id}">Quick add</button>
        </div>
        <div class="product-info">
          <div>
            <h3>${escapeHtml(product.name)}</h3>
            ${sizePicker(product)}
          </div>
          <div class="price">${money(product.price)}${product.old ? `<s>${money(product.old)}</s>` : ""}</div>
        </div>
      </article>`;
  }).join("") || '<p style="padding:30px 0">No products match your search.</p>';
}

const findProduct = id => PRODUCTS.find(product => product.id === Number(id));

function sizePicker(product) {
  if (product.category === "Gadget") return "<p>One size</p>";
  return `<select class="psize" aria-label="Size for ${escapeHtml(product.name)}"><option value="">Select size</option><option>S</option><option>M</option><option>L</option><option>XL</option></select>`;
}

function addProduct(product, scope) {
  const picker = scope.querySelector(".psize");
  if (picker && !picker.value) {
    toast("Select a size first");
    picker.focus();
    return;
  }
  addToCart(picker ? `${product.name} · ${picker.value}` : product.name, product.price, {id: product.id, size: picker?.value || null});
}

function openDetail(product) {
  $("#detail-body").innerHTML = product ? `
    <div class="detail-art" style="background:${product.bg}">
      ${product.image
        ? `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">`
        : `<svg viewBox="0 0 100 100"><path d="${ART[product.art] || ART.tee}"/></svg>`}
    </div>
    <h2>${escapeHtml(product.name)}</h2><p class="price">${money(product.price)}</p>${sizePicker(product)}
    <button class="custom-add" data-detail-add="${product.id}">Add to bag</button>` : "<h2>Size guide</h2>";
  $("#guide").hidden = product?.category === "Gadget";
  $("#guide").open = !product;
  $("#detail").showModal();
}

$("#detail").addEventListener("click", event => {
  const add = event.target.closest("[data-detail-add]");
  if (add) addProduct(findProduct(add.dataset.detailAdd), $("#detail"));
  if (event.target.closest("[data-close]") || event.target === $("#detail")) $("#detail").close();
});
$$("[data-size-guide]").forEach(button => button.addEventListener("click", () => openDetail()));

function subtotal() {
  return cart.reduce((total, item) => total + item.price * item.qty, 0);
}

function addToCart(name, price, meta) {
  const existing = cart.find(item => item.name === name);
  if (existing ? existing.qty >= 20 : cart.length >= 20) return toast("Bag limit reached (20)");
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({name, price, qty: 1, ...meta});
  }
  renderCart();
  toast("Added to your bag");
}

function renderCart() {
  writeStorage("pj-cart", cart);
  $("#count").textContent = cart.reduce((total, item) => total + item.qty, 0);
  $("#items").innerHTML = cart.map((item, index) => `
    <div class="line">
      <span>
        <strong>${escapeHtml(item.name)}</strong><br>
        ${money(item.price)}
        <button class="remove-item" data-remove="${index}" type="button">Remove</button>
      </span>
      <span class="qty">
        <button data-index="${index}" data-change="-1" type="button" aria-label="Decrease quantity">−</button>
        ${item.qty}
        <button data-index="${index}" data-change="1" type="button" aria-label="Increase quantity">+</button>
      </span>
    </div>`).join("") || '<p style="padding:30px 0;color:var(--muted)">Your bag is empty.</p>';

  const hasItems = cart.length > 0;
  $("#order").hidden = !hasItems;
  $("#cart-summary").hidden = !hasItems;
  if (hasItems) updateTotals();
}

function updateTotals() {
  const delivery = subtotal() >= 2000 ? 0 : Number($("[name=area]").value);
  $("#subtotal").textContent = money(subtotal());
  $("#delivery").textContent = delivery === 0 ? "Free" : money(delivery);
  $("#total").textContent = money(subtotal() + delivery);
}

function setCategory(nextCategory) {
  category = nextCategory;
  $$(".chip").forEach(button => {
    button.classList.toggle("active", button.dataset.cat === nextCategory);
  });
  showProducts();
  $("#catalog").scrollIntoView({behavior: "smooth", block: "start"});
}

function closeMobileMenu() {
  $("#navlinks").classList.remove("open");
  $("#mobileMenu").setAttribute("aria-expanded", "false");
}

$$(".chip").forEach(button => {
  button.addEventListener("click", () => setCategory(button.dataset.cat));
});

$$("[data-nav]").forEach(link => {
  link.addEventListener("click", () => {
    setCategory(link.dataset.nav);
    closeMobileMenu();
  });
});

$$("[data-side]").forEach(link => {
  link.addEventListener("click", () => setCategory(link.dataset.side));
});

$("#searchline").addEventListener("input", showProducts);
$("#sort").addEventListener("change", showProducts);
$("#focusSearch").addEventListener("click", () => {
  $("#searchline").focus();
  $("#catalog").scrollIntoView({behavior: "smooth"});
});

$("#grid").addEventListener("click", event => {
  const addButton = event.target.closest("[data-id]");
  if (addButton) {
    addProduct(findProduct(addButton.dataset.id), addButton.closest(".product"));
  } else if (event.target.closest("[data-open]") && !event.target.closest("[data-wish]")) {
    openDetail(findProduct(event.target.closest("[data-open]").dataset.open));
  }

  const wishButton = event.target.closest("[data-wish]");
  if (wishButton) {
    const id = Number(wishButton.dataset.wish);
    if (wishlist.includes(id)) {
      wishlist = wishlist.filter(savedId => savedId !== id);
      toast("Removed from saved items");
    } else {
      wishlist.push(id);
      toast("Saved for later");
    }
    writeStorage("pj-wishlist", wishlist);
    showProducts();
  }
});

$("#openCart").addEventListener("click", () => $("#cart").showModal());
$("#closeCart").addEventListener("click", () => $("#cart").close());

$("#items").addEventListener("click", event => {
  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) {
    cart.splice(Number(removeButton.dataset.remove), 1);
    renderCart();
    return;
  }

  const quantityButton = event.target.closest("[data-change]");
  if (quantityButton) {
    const index = Number(quantityButton.dataset.index);
    cart[index].qty = Math.min(20, cart[index].qty + Number(quantityButton.dataset.change));
    if (cart[index].qty < 1) cart.splice(index, 1);
    renderCart();
  }
});

$("[name=area]").addEventListener("change", updateTotals);

$("#clearCart").addEventListener("click", () => {
  cart = [];
  renderCart();
  toast("Bag cleared");
});

const hasWhatsApp = () => /^8801[3-9][0-9]{8}$/.test(STORE.whatsappNumber);
if (!hasWhatsApp()) $("#order [type=submit]").textContent = "Place order";

// Stays on screen until the customer closes the bag or adds something new.
function showConfirmation(data, link) {
  $("#items").innerHTML = `
    <div class="confirm">
      <h3>Order placed</h3>
      <p>Order number: <strong>${escapeHtml(data.order_number)}</strong></p>
      <p>Total: <strong>${money(data.total)}</strong> (cash on delivery)</p>
      <p>Please save your order number.</p>
      ${link ? `<a href="${link}" target="_blank" rel="noopener">Send on WhatsApp too</a>` : ""}
    </div>`;
}

$("#order").addEventListener("submit", async event => {
  event.preventDefault();
  if (!cart.length) return toast("Your bag is empty");
  const form = new FormData(event.currentTarget);
  const button = event.currentTarget.querySelector("[type=submit]");
  button.disabled = true;
  const {data, error} = await db.rpc("place_order", {
    p_name: form.get("n"),
    p_phone: form.get("ph"),
    p_address: form.get("ad"),
    p_area: Number(form.get("area")) === STORE.delivery.dhaka ? "dhaka" : "outside",
    p_items: cart.map(item => item.custom
      ? {qty: item.qty, size: item.size, custom: item.custom}
      : {qty: item.qty, size: item.size, id: item.id})
  });
  button.disabled = false;
  if (error) return toast(error.code === "P0001" ? error.message : "Order failed. Please try again.");
  cart = [];
  renderCart();
  $("#order").reset();
  const message = [`New order ${data.order_number} — Premium Zone`, data.items,
    `Total: ${money(data.total)}`, `Name: ${form.get("n")}`, `Mobile: ${form.get("ph")}`,
    `Address: ${form.get("ad")}`, "Payment: Cash on delivery"].join("\n");
  showConfirmation(data, hasWhatsApp() ? `https://wa.me/${STORE.whatsappNumber}?text=${encodeURIComponent(message)}` : "");
});

[
  ["Blue","#1C9BD8"],
  ["Navy","#0b1f4d"],
  ["Gold","#b98a2e"],
  ["Red","#c8323c"]
].forEach(([name, color], index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `swatch${index === 0 ? " active" : ""}`;
  button.style.background = color;
  button.setAttribute("aria-label", name);
  button.setAttribute("aria-pressed", index === 0 ? "true" : "false");
  button.addEventListener("click", () => {
    jerseyColor = name;
    $$(".shirt").forEach(shirt => shirt.setAttribute("fill", color));
    $$(".swatch").forEach(swatch => {
      const active = swatch === button;
      swatch.classList.toggle("active", active);
      swatch.setAttribute("aria-pressed", String(active));
    });
  });
  $("#colors").append(button);
});

$("#name").addEventListener("input", event => {
  $("#tname").textContent = event.target.value.trim().toUpperCase() || "JERSEY";
});
$("#num").addEventListener("input", event => {
  event.target.value = event.target.value.replace(/\D/g, "").slice(0, 2);
  $("#tnum").textContent = event.target.value || "0";
});
$("#customAdd").addEventListener("click", () => {
  const name = $("#name").value.trim().toUpperCase() || "JERSEY";
  const number = $("#num").value || "0";
  addToCart(`Custom jersey · ${name} ${number} · ${jerseyColor} · ${$("#design").value} · ${$("#size").value}`, 850, {custom: `${name} ${number} · ${jerseyColor} · ${$("#design").value}`, size: $("#size").value});
});

$("#mobileMenu").addEventListener("click", () => {
  const open = $("#navlinks").classList.toggle("open");
  $("#mobileMenu").setAttribute("aria-expanded", String(open));
});

$("#cart").addEventListener("click", event => {
  if (event.target === $("#cart")) $("#cart").close();
});

$("#year").textContent = new Date().getFullYear();
showProducts();
renderCart();

const PATTERNS = {
  Plain: "",
  Stripes: "M30 0h8v100h-8zM46 0h8v100h-8zM62 0h8v100h-8z",
  Chevron: "M0 36 50 62 100 36v14L50 76 0 50z",
  Sash: "M10 90 75 0h16L26 90z"
};
$("#design").addEventListener("change", event => {
  $$(".pattern").forEach(path => path.setAttribute("d", PATTERNS[event.target.value]));
});

// Keep the saved bag in step with current prices and availability.
function syncCart() {
  let changed = false;
  cart = cart.filter(item => {
    if (item.custom) return true;
    const product = findProduct(item.id);
    if (!product) { changed = true; return false; }
    const name = item.size ? `${product.name} · ${item.size}` : product.name;
    if (item.price !== product.price || item.name !== name) {
      item.price = product.price;
      item.name = name;
      changed = true;
    }
    return true;
  });
  renderCart();
  if (changed) toast("Your bag was updated with current prices");
}

async function loadProducts() {
  const {data, error} = await db.from("products").select("*").eq("status", "Published").order("id");
  if (error) return toast("Could not load products. Please refresh.");
  PRODUCTS = data.map(fromRow);
  syncCart();
  showProducts();
}
loadProducts();
