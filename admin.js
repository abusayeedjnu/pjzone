"use strict";

let products = [];
let orders = [];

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
  const sales = orders.filter(order => order.status === "Delivered").reduce((sum, order) => sum + Number(order.total || 0), 0);
  $("#salesStat").textContent = money(sales);
  $("#ordersStat").textContent = orders.length;
  $("#productsStat").textContent = products.filter(product => product.status !== "Draft").length;
  $("#salesNote").textContent = orders.length ? `${orders.length} order${orders.length === 1 ? "" : "s"}` : "No orders yet";

  $("#recentOrders").innerHTML = orders.length
    ? orders.slice(0, 5).map(order => `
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
  const rows = orders.filter(order =>
    `${order.id} ${order.customer} ${order.phone} ${order.address}`.toLowerCase().includes(query)
  );
  $("#orderTable").innerHTML = rows.map(order => `
    <tr>
      <td><strong>#${escapeHtml(order.id)}</strong><br><small style="color:#9aa1af">${escapeHtml(order.date)}</small></td>
      <td class="customer"><strong>${escapeHtml(order.customer)}</strong><br><a href="tel:${escapeHtml(order.phone)}">${escapeHtml(order.phone)}</a><br><span>${escapeHtml(order.address || "")}</span></td>
      <td>${escapeHtml(order.items || "")}</td>
      <td><strong>${money(order.total)}</strong></td>
      <td><select data-status="${order.dbId}" aria-label="Order status">${["Received","Confirmed","Shipped","Delivered","Cancelled"].map(s => `<option${s === order.status ? " selected" : ""}>${s}</option>`).join("")}</select></td>
    </tr>
  `).join("") || '<tr><td colspan="5"><p class="empty">No orders have been received.</p></td></tr>';
}

function openProduct(product) {
  const form = $("#productForm");
  form.reset();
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

$$("[data-view]").forEach(item => item.addEventListener("click", () => setView(item.dataset.view)));
$("#menuButton").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
$("#addProduct").addEventListener("click", () => openProduct());
$("#closeDialog").addEventListener("click", () => $("#productDialog").close());
$("#cancelDialog").addEventListener("click", () => $("#productDialog").close());
$("[data-go-orders]").addEventListener("click", () => setView("orders"));
$("#productSearch").addEventListener("input", renderProducts);
$("#productFilter").addEventListener("change", renderProducts);
$("#orderSearch").addEventListener("input", renderOrders);

async function load() {
  const [p, o] = await Promise.all([
    db.from("products").select("*").order("id"),
    db.from("orders").select("*").order("created_at", {ascending: false})
  ]);
  if (p.error || o.error) return toast("Could not load data");
  products = p.data.map(fromRow);
  orders = o.data.map(row => ({...row, dbId: row.id, id: row.order_number,
    date: new Date(row.created_at).toLocaleDateString("en-BD", {day: "2-digit", month: "short", year: "numeric"})}));
  renderDashboard();
  renderProducts();
  renderOrders();
}

async function start() {
  const {data: {session}} = await db.auth.getSession();
  if (!session) {
    window.location.replace("admin-login.html");
    return;
  }
  await load();
}

$("#logout").addEventListener("click", async () => {
  await db.auth.signOut();
  window.location.replace("admin-login.html");
});

$("#productTable").addEventListener("click", async event => {
  const edit = event.target.closest("[data-edit]");
  const remove = event.target.closest("[data-delete]");
  if (edit) openProduct(products.find(product => product.id === Number(edit.dataset.edit)));
  if (!remove) return;
  const product = products.find(item => item.id === Number(remove.dataset.delete));
  if (!product || !confirm(`Delete "${product.name}"?`)) return;
  const {error} = await db.from("products").delete().eq("id", product.id);
  if (error) return toast("Delete failed");
  await load();
  toast("Product deleted");
});

$("#orderTable").addEventListener("change", async event => {
  const select = event.target.closest("[data-status]");
  if (!select) return;
  const {error} = await db.from("orders").update({status: select.value}).eq("id", Number(select.dataset.status));
  await load();
  toast(error ? "Update failed" : "Order updated");
});

// Phone photos are often several MB; resize them to fit the 1 MB limit.
async function shrink(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("resize failed")), "image/jpeg", .85));
}

$("#productForm").addEventListener("submit", async event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const id = form.get("id");
  let image = String(form.get("image") || "").trim();
  const file = form.get("upload");
  if (file && file.size) {
    let photo;
    try { photo = await shrink(file); } catch { return toast("Use a JPG, PNG or WebP photo"); }
    const path = `${crypto.randomUUID()}.${photo.type.split("/")[1]}`;
    const {error} = await db.storage.from("product-images").upload(path, photo, {contentType: photo.type});
    if (error) return toast("Image upload failed");
    image = db.storage.from("product-images").getPublicUrl(path).data.publicUrl;
  }
  const row = {
    name: String(form.get("name")).trim(),
    category: form.get("category"),
    status: form.get("status"),
    price: Number(form.get("price")),
    old_price: Number(form.get("old") || 0),
    image
  };
  if (!id) row.art = {Clothing: "tee", Jersey: "jersey", Gadget: "bank"}[row.category];
  const {error} = id
    ? await db.from("products").update(row).eq("id", Number(id))
    : await db.from("products").insert(row);
  if (error) return toast("Save failed");
  $("#productDialog").close();
  await load();
  toast("Product saved");
});

start();
