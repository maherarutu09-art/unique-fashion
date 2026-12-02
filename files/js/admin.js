// Must match OWNER_PASSWORD in script.js (or change both)
const ADMIN_PASSWORD = "Ajay123";
const STATUSES = ["New", "Packed", "Shipped", "Delivered"];

const $ = (id) => document.getElementById(id);
const getOrders = () => JSON.parse(localStorage.getItem("mw_orders") || "[]");
const saveOrders = (o) => localStorage.setItem("mw_orders", JSON.stringify(o));
const money = (n) => "₹" + Number(n).toFixed(2);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let filter = { q: "", status: "all" };

// ---------- Login ----------
function init() {
  $("admin-form").addEventListener("submit", (e) => {
    e.preventDefault();
    if ($("admin-pass").value === ADMIN_PASSWORD) {
      sessionStorage.setItem("mw_admin", "1");
      showDash();
    } else {
      $("admin-msg").style.color = "#dc2626";
      $("admin-msg").textContent = "Wrong password.";
    }
  });

  $("logout").onclick = () => {
    sessionStorage.removeItem("mw_admin");
    $("dash").hidden = true;
    $("login-box").hidden = false;
    $("admin-form").reset();
  };

  $("search").addEventListener("input", (e) => { filter.q = e.target.value.trim(); render(); });
  $("status-filter").addEventListener("change", (e) => { filter.status = e.target.value; render(); });
  $("export").onclick = exportCSV;
  $("modal-close").onclick = () => $("modal").hidden = true;
  $("modal").addEventListener("click", (e) => { if (e.target.id === "modal") $("modal").hidden = true; });

  // Row actions (event delegation)
  $("rows").addEventListener("change", (e) => {
    if (e.target.matches("select[data-status]")) setStatus(Number(e.target.dataset.status), e.target.value);
  });
  $("rows").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-act]");
    if (!b) return;
    const i = Number(b.dataset.i);
    if (b.dataset.act === "view") showDetail(i);
    if (b.dataset.act === "invoice") printInvoice(i);
    if (b.dataset.act === "delete") deleteOrder(i);
  });

  if (sessionStorage.getItem("mw_admin") === "1") showDash();
}

function showDash() {
  $("login-box").hidden = true;
  $("dash").hidden = false;
  render();
}

// ---------- Filtering & stats ----------
function filteredOrders() {
  const q = filter.q.toLowerCase();
  return getOrders()
    .map((o, i) => ({ o, i }))
    .filter(({ o }) => filter.status === "all" || o.status === filter.status)
    .filter(({ o }) => {
      if (!q) return true;
      const text = [o.id, o.customer.name, o.customer.phone, o.customer.city, o.customer.pincode,
      ...o.items.flatMap(x => [x.name, x.color || ""])].join(" ").toLowerCase();
      return text.includes(q);
    });
}

function renderStats() {
  const orders = getOrders();
  const count = (s) => orders.filter(o => o.status === s).length;
  $("st-total").textContent = orders.length;
  $("st-new").textContent = count("New");
  $("st-open").textContent = count("Packed") + count("Shipped");
  $("st-done").textContent = count("Delivered");
  $("st-rev").textContent = money(orders.reduce((s, o) => s + o.total, 0));
}

// ---------- Table ----------
function render() {
  renderStats();
  const list = filteredOrders();
  $("no-rows").hidden = list.length !== 0;

  $("rows").innerHTML = list.map(({ o, i }) => `
    <tr>
      <td><strong>${esc(o.id)}</strong><br><small>${esc(o.date)}</small></td>
      <td>${esc(o.customer.name)}<br><small>${esc(o.customer.phone)}</small></td>
      <td>${esc(o.customer.city)}${o.customer.state ? ", " + esc(o.customer.state) : ""}<br><small>${esc(o.customer.pincode)}</small></td>
      <td>${o.items.reduce((s, it) => s + it.qty, 0)} pcs</td>
      <td><strong>${money(o.total)}</strong></td>
      <td>
        <select data-status="${i}" class="status-select">
          ${STATUSES.map(s => `<option ${s === o.status ? "selected" : ""}>${s}</option>`).join("")}
        </select>
      </td>
      <td class="actions">
        <button class="btn btn-outline small" data-act="view" data-i="${i}">View</button>
        <button class="btn btn-outline small" data-act="invoice" data-i="${i}">Invoice</button>
        <button class="remove" data-act="delete" data-i="${i}">Delete</button>
      </td>
    </tr>`).join("");
}

function setStatus(i, status) {
  const all = getOrders();
  all[i].status = status;
  saveOrders(all);
  render();
}

function deleteOrder(i) {
  const all = getOrders();
  if (!confirm(`Delete order ${all[i].id}? This cannot be undone.`)) return;
  all.splice(i, 1);
  saveOrders(all);
  $("modal").hidden = true;
  render();
}

// ---------- Full order details ----------
function detailHTML(o, i) {
  const c = o.customer;
  const waPhone = c.phone.replace(/\D/g, "");
  return `
    <h2>Order ${esc(o.id)}</h2>
    <p><small>${esc(o.date)}</small></p>
    <p style="margin:12px 0"><strong>Status:</strong> ${esc(o.status)}</p>
    <div class="detail-grid">
      <div>
        <h4>Customer</h4>
        <p>${esc(c.name)}<br>${esc(c.phone)}${c.email ? `<br>${esc(c.email)}` : ""}</p>
      </div>
      <div>
        <h4>Delivery address</h4>
        <p>${esc(c.address)}<br>${esc(c.city)}${c.state ? ", " + esc(c.state) : ""} - ${esc(c.pincode)}</p>
      </div>
    </div>
    ${c.note ? `<p><strong>Note:</strong> ${esc(c.note)}</p>` : ""}
    <table class="admin-table" style="margin:14px 0">
      <thead><tr><th>Item</th><th>Color</th><th>Size</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead>
      <tbody>
        ${o.items.map(i => `<tr><td>${esc(i.name)}</td><td>${esc(i.color || "—")}</td><td>${esc(i.size)}</td><td>${i.qty}</td><td>${money(i.unitPrice)}</td><td>${money(i.lineTotal)}</td></tr>`).join("")}
      </tbody>
    </table>
    <p>Subtotal: ${money(o.subtotal)}<br>Shipping: ${o.shipping ? money(o.shipping) : "Free"}<br><strong>Total: ${money(o.total)}</strong></p>
    <div class="actions" style="margin-top:16px">
      <a class="btn btn-wa small" href="https://wa.me/${waPhone}" target="_blank">Message customer</a>
      <button class="btn btn-outline small" onclick="printInvoice(${i})">Print invoice</button>
    </div>`;
}

function showDetail(i) {
  const o = getOrders()[i];
  if (!o) return;
  $("modal-body").innerHTML = detailHTML(o, i);
  $("modal").hidden = false;
}

// ---------- Invoice (print) ----------
function printInvoice(i) {
  const o = getOrders()[i];
  if (!o) return;
  const c = o.customer;
  const w = window.open("", "_blank");
  w.document.write(`<!DOCTYPE html><html><head><title>Invoice ${esc(o.id)}</title>
    <style>
      body { font-family: Arial, sans-serif; color: #111827; padding: 32px; }
      h1 { margin: 0; } .muted { color: #6b7280; }
      table { width: 100%; border-collapse: collapse; margin-top: 20px; }
      th, td { text-align: left; padding: 8px; border-bottom: 1px solid #ddd; }
      .total { font-size: 1.2rem; font-weight: bold; text-align: right; margin-top: 16px; }
    </style></head><body>
    <h1>Unique Fashion Point</h1><p class="muted">Invoice ${esc(o.id)} · ${esc(o.date)}</p>
    <p><strong>Bill to</strong><br>${esc(c.name)}<br>${esc(c.phone)}<br>${esc(c.address)}<br>${esc(c.city)}${c.state ? ", " + esc(c.state) : ""} - ${esc(c.pincode)}</p>
    <table><thead><tr><th>Item</th><th>Color</th><th>Size</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead><tbody>
      ${o.items.map(i => `<tr><td>${esc(i.name)}</td><td>${esc(i.color || "—")}</td><td>${esc(i.size)}</td><td>${i.qty}</td><td>${money(i.unitPrice)}</td><td>${money(i.lineTotal)}</td></tr>`).join("")}
    </tbody></table>
    <p>Subtotal: ${money(o.subtotal)}<br>Shipping: ${o.shipping ? money(o.shipping) : "Free"}</p>
    <p class="total">Total: ${money(o.total)}</p>
    </body></html>`);
  w.document.close();
  w.focus();
  w.print();
}

// ---------- Export ----------
function exportCSV() {
  const rows = [["Order ID", "Date", "Status", "Name", "Phone", "Email", "Address", "City", "State", "Pincode", "Items", "Total"]];
  filteredOrders().forEach(({ o }) => {
    const c = o.customer;
    rows.push([o.id, o.date, o.status, c.name, c.phone, c.email, c.address, c.city, c.state, c.pincode,
    o.items.map(i => `${i.name} (${i.color ? `${i.color}, ` : ""}${i.size} x${i.qty})`).join("; "), o.total.toFixed(2)]);
  });
  const csv = rows.map(r => r.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

document.addEventListener("DOMContentLoaded", init);
