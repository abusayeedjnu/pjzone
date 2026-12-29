"use strict";

const STORE = {
  whatsappNumber: "8801XXXXXXXXX",
  delivery: { dhaka: 70, outside: 130 }
};

const DEFAULT_PRODUCTS = [
  ["Classic cotton T-shirt","Clothing","tee",390,490,"#dfe7dc"],
  ["Casual check shirt","Clothing","shirt",950,1200,"#eadbe0"],
  ["Winter heavyweight hoodie","Clothing","hoodie",1350,1600,"#dfe3ef"],
  ["Home team jersey","Jersey","jersey",750,900,"#f3dfb6"],
  ["Away team jersey","Jersey","jersey",750,900,"#cfe4ec"],
  ["Retro club jersey","Jersey","jersey",890,0,"#dfd8ec"],
  ["Wireless everyday earbuds","Gadget","buds",1450,1800,"#dae6e5"],
  ["Minimal smart watch","Gadget","watch",2200,2700,"#dde8d7"],
  ["20,000mAh power bank","Gadget","bank",1700,0,"#eee1d2"]
].map(([name,category,art,price,old,bg],id)=>({id,name,category,art,price,old,bg}));

const storedProducts = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem("pj-products"));
    return Array.isArray(saved) && saved.length ? saved : null;
  } catch {
    return null;
  }
})();

const PRODUCTS = (storedProducts || DEFAULT_PRODUCTS.map((product, id) => ({
  id,
  name: product.name,
  category: product.category,
  art: product.art,
  price: product.price,
  old: product.old,
  bg: product.bg
}))).map((product, id) => ({...product, id}))
  .filter(product => product.status !== "Draft");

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
let cart = readStorage("pj-cart", []);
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
    .sort((a, b) => sort ? (a.price - b.price) * sort : a.id - b.id);

  $("#grid").innerHTML = list.map(product => {
    const saved = wishlist.includes(product.id);
    const discount = product.old ? Math.round((1 - product.price / product.old) * 100) : 0;
    return `
      <article class="product">
        <div class="product-media" data-open="${product.id}" style="background:${product.bg}">
          ${discount ? `<span class="badge">${discount}% off</span>` : ""}
          <button class="wish ${saved ? "saved" : ""}" data-wish="${product.id}"
                  aria-label="${saved ? "Remove" : "Save"} ${product.name}"
                  aria-pressed="${saved}">${saved ? "♥" : "♡"}</button>
          ${product.image
            ? `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">`
            : `<svg viewBox="0 0 100 100" aria-hidden="true"
                 fill="${product.category === "Gadget" ? "#171914" : "#3d57dc"}">
                <path d="${ART[product.art]}"/>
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

function sizePicker(product) {
  if (product.category === "Gadget") return "<p>One size</p>";
  return `<select class="psize" aria-label="Size for ${product.name}"><option value="">Select size</option><option>S</option><option>M</option><option>L</option><option>XL</option></select>`;
}

function addProduct(product, scope) {
  const picker = scope.querySelector(".psize");
  if (picker && !picker.value) {
    toast("Select a size first");
    picker.focus();
    return;
  }
  addToCart(picker ? `${product.name} · ${picker.value}` : product.name, product.price);
}

function openDetail(product) {
  $("#detail-body").innerHTML = product ? `
    <div class="detail-art" style="background:${product.bg}">
      ${product.image
        ? `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">`
        : `<svg viewBox="0 0 100 100"><path d="${ART[product.art]}"/></svg>`}
    </div>
    <h2>${product.name}</h2><p class="price">${money(product.price)}</p>${sizePicker(product)}
    <button class="custom-add" data-detail-add="${product.id}">Add to bag</button>` : "<h2>Size guide</h2>";
  $("#guide").hidden = product?.category === "Gadget";
  $("#guide").open = !product;
  $("#detail").showModal();
}

$("#detail").addEventListener("click", event => {
  const add = event.target.closest("[data-detail-add]");
  if (add) addProduct(PRODUCTS[add.dataset.detailAdd], $("#detail"));
  if (event.target.closest("[data-close]") || event.target === $("#detail")) $("#detail").close();
});
$$("[data-size-guide]").forEach(button => button.addEventListener("click", () => openDetail()));

function subtotal() {
  return cart.reduce((total, item) => total + item.price * item.qty, 0);
}

function addToCart(name, price) {
  const existing = cart.find(item => item.name === name);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({name, price, qty: 1});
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
    addProduct(PRODUCTS[addButton.dataset.id], addButton.closest(".product"));
  } else if (event.target.closest("[data-open]") && !event.target.closest("[data-wish]")) {
    openDetail(PRODUCTS[event.target.closest("[data-open]").dataset.open]);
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
    cart[index].qty += Number(quantityButton.dataset.change);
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

$("#order").addEventListener("submit", event => {
  event.preventDefault();
  if (!cart.length) {
    toast("Your bag is empty");
    return;
  }
  if (STORE.whatsappNumber.includes("X")) {
    toast("Add the store WhatsApp number before checkout");
    return;
  }

  const form = new FormData(event.currentTarget);
  const delivery = subtotal() >= 2000 ? 0 : Number(form.get("area"));
  const message = [
    "New order — Premium Zone",
    ...cart.map(item => `${item.qty} × ${item.name} — ${money(item.price * item.qty)}`),
    `Subtotal: ${money(subtotal())}`,
    `Delivery: ${money(delivery)}`,
    `Total: ${money(subtotal() + delivery)}`,
    `Name: ${form.get("n")}`,
    `Mobile: ${form.get("ph")}`,
    `Address: ${form.get("ad")}`,
    "Payment: Cash on delivery"
  ].join("\n");

  let orders = [];
  try {
    orders = JSON.parse(localStorage.getItem("pj-orders")) || [];
    if (!Array.isArray(orders)) orders = [];
  } catch {
    orders = [];
  }
  orders.push({
    id: "PZ" + String(Date.now()).slice(-6),
    date: new Date().toLocaleDateString("en-BD", {day:"2-digit", month:"short", year:"numeric"}),
    customer: form.get("n"),
    phone: form.get("ph"),
    address: form.get("ad"),
    items: cart.map(item => `${item.qty} × ${item.name}`).join(", "),
    total: subtotal() + delivery,
    status: "Received"
  });
  try {
    localStorage.setItem("pj-orders", JSON.stringify(orders));
  } catch {
    // The WhatsApp order can still be sent when browser storage is unavailable.
  }

  window.open(`https://wa.me/${STORE.whatsappNumber}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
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
  addToCart(`Custom jersey · ${name} ${number} · ${jerseyColor} · ${$("#design").value} · ${$("#size").value}`, 850);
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
