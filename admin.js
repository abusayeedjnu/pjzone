"use strict";

const defaults = [
  { id: 0, name: "Classic cotton T-shirt", category: "Clothing", art: "tee", price: 390, old: 490, bg: "#dfe7dc", status: "Published", image: "" },
  { id: 1, name: "Casual check shirt", category: "Clothing", art: "shirt", price: 950, old: 1200, bg: "#eadbe0", status: "Published", image: "" },
  { id: 2, name: "Winter heavyweight hoodie", category: "Clothing", art: "hoodie", price: 1350, old: 1600, bg: "#dfe3ef", status: "Published", image: "assets/hoodie.webp" },
  { id: 3, name: "Home team jersey", category: "Jersey", art: "jersey", price: 750, old: 900, bg: "#f3dfb6", status: "Published", image: "" },
  { id: 4, name: "Away team jersey", category: "Jersey", art: "jersey", price: 750, old: 900, bg: "#cfe4ec", status: "Published", image: "" },
  { id: 5, name: "Retro club jersey", category: "Jersey", art: "jersey", price: 890, old: 0, bg: "#dfd8ec", status: "Published", image: "" },
  { id: 6, name: "Wireless everyday earbuds", category: "Gadget", art: "buds", price: 1450, old: 1800, bg: "#dae6e5", status: "Published", image: "assets/gadgets.webp" },
  { id: 7, name: "Minimal smart watch", category: "Gadget", art: "watch", price: 2200, old: 2700, bg: "#dde8d7", status: "Published", image: "" },
  { id: 8, name: "20,000mAh power bank", category: "Gadget", art: "bank", price: 1700, old: 0, bg: "#eee1d2", status: "Published", image: "" }
];

const read = (key, fallback) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
let products = read("pj-products", defaults);
if (!Array.isArray(products) || !products.length) products = defaults;
let orders = read("pj-orders", []);
let uploadedImage = "";

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const money = amount => "৳" + Number(amount || 0).toLocaleString("en-IN");
const escapeHtml = value => String(value).replace(/[&<>"]/g, char => `&#${char.charCodeAt(0)};`);

function toast(message) {
  $("#toast").textContent = message;
  $("#toast").classList.add("show");
  clearTimeout(toast.timeout);
  toast.timeout = setTimeout(() => $("#toast").classList.remove("show"), 1800);
}

function setView(name) {
  $$(".view").forEach(view => view.classList.toggle("active", view.id === name));
  $$(".nav-item").forEach(item => item.classList.toggle("active", item.dataset.view === name));
  $("#pageTitle").textContent = name[0].toUpperCase() + name.slice(1);
  $("#sidebar").classList.remove("open");
  if (name === "dashboard") renderDashboard();
  if (name === "products") renderProducts();
  if (name === "orders") renderOrders();
}

function renderDashboard() {
  const sales = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);
  $("#salesStat").textContent = money(sales);
  $("#ordersStat").textContent = orders.length;
  $("#productsStat").textContent = products.filter(product => product.status !== "Draft").length;
  $("#salesNote").textContent = orders.length ? `${orders.length} completed checkout${orders.length === 1 ? "" : "s"}` : "No orders yet";

  $("#recentOrders").innerHTML = orders.length
    ? [...orders].reverse().slice(0, 5).map(order => `
      <div class="order-row"><strong>#${escapeHtml(order.id)}</strong><div><strong>${escapeHtml(order.customer)}</strong><br><span>${escapeHtml(order.date)}</span></div><span class="amount">${money(order.total)}</span></div>
    `).join("")
    : '<p class="empty">New store orders will appear here.</p>';

  $("#topProducts").innerHTML = [...products]
    .filter(product => product.status !== "Draft")
    .sort((a, b) => b.price - a.price)
    .slice(0, 5)
    .map(product => `
      <div class="top-row">
        <img class="product-thumb" src="${escapeHtml(product.image || "assets/premium-zone-banner.webp")}" alt="">
        <div><strong>${escapeHtml(product.name)}</strong><span>${escapeHtml(product.category)}</span></div>
        <strong>${money(product.price)}</strong>
      </div>
    `).join("") || '<p class="empty">No published products.</p>';
}

function renderProducts() {
  const query = $("#productSearch").value.trim().toLowerCase();
  const category = $("#productFilter").value;
  const rows = products.filter(product =>
    (category === "All" || product.category === category) &&
    `${product.name} ${product.category}`.toLowerCase().includes(query)
  );

  $("#productTable").innerHTML = rows.map(product => `
    <tr>
      <td><div class="product-cell"><img class="product-thumb" src="${escapeHtml(product.image || "assets/premium-zone-banner.webp")}" alt=""><span>${escapeHtml(product.name)}</span></div></td>
      <td>${escapeHtml(product.category)}</td>
      <td><strong>${money(product.price)}</strong>${product.old ? ` <s style="color:#9aa1af">${money(product.old)}</s>` : ""}</td>
      <td><span class="badge-status ${String(product.status || "Published").toLowerCase()}">${escapeHtml(product.status || "Published")}</span></td>
      <td><div class="row-actions"><button class="icon-action" type="button" data-edit="${product.id}" aria-label="Edit ${escapeHtml(product.name)}">✎</button><button class="icon-action danger" type="button" data-delete="${product.id}" aria-label="Delete ${escapeHtml(product.name)}">×</button></div></td>
    </tr>
  `).join("") || '<tr><td colspan="5"><p class="empty">No products found.</p></td></tr>';
}

function renderOrders() {
  const query = $("#orderSearch").value.trim().toLowerCase();
  const rows = [...orders].reverse().filter(order =>
    `${order.id} ${order.customer} ${order.phone} ${order.address}`.toLowerCase().includes(query)
  );
  $("#orderTable").innerHTML = rows.map(order => `
    <tr>
      <td><strong>#${escapeHtml(order.id)}</strong><br><small style="color:#9aa1af">${escapeHtml(order.date)}</small></td>
      <td><strong>${escapeHtml(order.customer)}</strong><br><span>${escapeHtml(order.phone)}</span></td>
      <td>${escapeHtml(order.items || "")}</td>
      <td><strong>${money(order.total)}</strong></td>
      <td><span class="badge-status published">${escapeHtml(order.status || "Received")}</span></td>
    </tr>
  `).join("") || '<tr><td colspan="5"><p class="empty">No orders have been received.</p></td></tr>';
}

function openProduct(product) {
  const form = $("#productForm");
  form.reset();
  uploadedImage = "";
  $("#dialogTitle").textContent = product ? "Edit product" : "Add product";
  form.elements.id.value = product?.id ?? "";
  form.elements.name.value = product?.name || "";
  form.elements.category.value = product?.category || "Clothing";
  form.elements.status.value = product?.status || "Published";
  form.elements.price.value = product?.price || "";
  form.elements.old.value = product?.old || "";
  form.elements.image.value = product?.image || "";
  $("#productDialog").showModal();
}

$$(".nav-item").forEach(item => item.addEventListener("click", () => setView(item.dataset.view)));
$("#menuButton").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
$("#addProduct").addEventListener("click", () => openProduct());
$("#closeDialog").addEventListener("click", () => $("#productDialog").close());
$("#cancelDialog").addEventListener("click", () => $("#productDialog").close());
$("[data-go-orders]").addEventListener("click", () => setView("orders"));
$("#productSearch").addEventListener("input", renderProducts);
$("#productFilter").addEventListener("change", renderProducts);
$("#orderSearch").addEventListener("input", renderOrders);

$("#productTable").addEventListener("click", event => {
  const edit = event.target.closest("[data-edit]");
  const remove = event.target.closest("[data-delete]");
  if (edit) openProduct(products.find(product => product.id === Number(edit.dataset.edit)));
  if (remove) {
    const product = products.find(item => item.id === Number(remove.dataset.delete));
    if (product && confirm(`Delete "${product.name}"?`)) {
      products = products.filter(item => item.id !== product.id);
      write("pj-products", products);
      renderProducts();
      renderDashboard();
      toast("Product deleted");
    }
  }
});

$("#productForm").elements.upload.addEventListener("change", event => {
  const file = event.target.files[0];
  if (!file) return;
  if (file.size > 900000) {
    toast("Choose an image smaller than 900 KB");
    event.target.value = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    uploadedImage = String(reader.result);
    $("#productForm").elements.image.value = uploadedImage;
  };
  reader.readAsDataURL(file);
});

$("#productForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const idValue = form.get("id");
  const existing = idValue === "" ? null : products.find(product => product.id === Number(idValue));
  const id = existing ? existing.id : (products.reduce((max, product) => Math.max(max, Number(product.id) || 0), -1) + 1);
  const product = {
    id,
    name: String(form.get("name")).trim(),
    category: String(form.get("category")),
    status: String(form.get("status")),
    price: Number(form.get("price")),
    old: Number(form.get("old") || 0),
    image: uploadedImage || String(form.get("image") || "").trim(),
    art: existing?.art || "tee",
    bg: existing?.bg || "#e3e7ef"
  };

  if (existing) {
    products = products.map(item => item.id === id ? product : item);
  } else {
    products.push(product);
  }
  write("pj-products", products);
  $("#productDialog").close();
  renderProducts();
  renderDashboard();
  toast(existing ? "Product updated" : "Product published");
});
