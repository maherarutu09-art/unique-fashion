// ---------- Settings (change these) ----------
// WhatsApp number: country code + number, no "+" or spaces. Example India: 919812345678
const SHOP_WHATSAPP = "919227003841";
const SHOP_INSTAGRAM = "unique_fashion_ponit_1";
// Password for the owner page (owner.html). Change this to your own secret password.
const OWNER_PASSWORD = "owner123";

// ---------- Product data (edit freely) ----------
const defaultProducts = [
  { id: 1, name: "Essential Oversized Hoodie", cat: "Hoodies", price: 550, old: 650, color: "#374151", tag: "New", desc: "Heavyweight cotton hoodie with an oversized fit and minimal design.", sizes: ["S", "M", "L", "XL"], image: "../images/product-essential-oversized-hoodie.jpg" },
  { id: 2, name: "Loose Fit Hoodie", cat: "Hoodies", price: 550, color: "#7f1d1d", desc: "Soft, breathable loose-fit hoodie for everyday comfort.", sizes: ["S", "M", "L", "XL"], image: "../images/product-loose-fit-hoodie.jpg" },
  { id: 3, name: "Gradient Graphic T-Shirt", cat: "T-Shirts", price: 350, color: "#14532d", tag: "Sale", desc: "Premium cotton tee with a graphic print on the chest.", sizes: ["S", "M", "L", "XL"], image: "../images/product-gradient-graphic-tshirt.jpg" },
  { id: 4, name: "Cargo Pants", cat: "Pants", price: 850, color: "#8b5cf6", desc: "Relaxed cargo pants with multiple pockets and a tapered fit.", sizes: ["30", "32", "34", "36"], image: "../images/product-cargo-pants.jpg" },
  { id: 5, name: "Striped Jacket", cat: "Jackets", price: 1100, color: "#0f766e", desc: "Lightweight jacket with a striped design and zip front.", sizes: ["M", "L", "XL"], image: "../images/product-striped-jacket.jpg" },
  { id: 6, name: "Classic Sneakers", cat: "Shoes", price: 799, color: "#f59e0b", tag: "New", desc: "Comfortable everyday sneakers with a durable sole.", sizes: ["40", "41", "42", "43"], image: "../images/product-classic-sneakers.jpg" }
];
function getStoreProducts() {
  const savedProducts = JSON.parse(localStorage.getItem("mw_products") || "[]");
  const storedVariants = JSON.parse(localStorage.getItem("mw_product_variants") || "{}");
  const variants = storedVariants && typeof storedVariants === "object" && !Array.isArray(storedVariants) ? storedVariants : {};
  return [...defaultProducts, ...savedProducts].map(product => ({
    ...product,
    variants: (Array.isArray(variants[String(product.id)]) ? variants[String(product.id)] : [])
      .filter(variant => variant && typeof variant.color === "string" && variant.color.trim() && typeof variant.image === "string" && variant.image.startsWith("data:image/"))
  }));
}
const products = getStoreProducts();
window.getStoreProducts = getStoreProducts;

// ---------- Storage helpers ----------
const getCart = () => JSON.parse(localStorage.getItem("mw_cart") || "[]");
const saveCart = (cart) => localStorage.setItem("mw_cart", JSON.stringify(cart));
const getOrders = () => JSON.parse(localStorage.getItem("mw_orders") || "[]");
const saveOrders = (orders) => localStorage.setItem("mw_orders", JSON.stringify(orders));
const findProductVariant = (product, color) => {
  if (typeof color !== "string") return null;
  const normalizedColor = color.trim().toLowerCase();
  return product?.variants?.find(variant => variant.color.trim().toLowerCase() === normalizedColor) || null;
};

function addToCart(id, size, qty, color) {
  const product = byId(id);
  const selectedColor = findProductVariant(product, color)?.color;
  const cart = getCart();
  const found = cart.find(i => i.id === id && i.size === size && findProductVariant(product, i.color)?.color === selectedColor);
  if (found) found.qty += qty;
  else cart.push({ id, size, qty, ...(selectedColor ? { color: selectedColor } : {}) });
  saveCart(cart);
  updateBadge();
}

function updateBadge() {
  const count = getCart().reduce((sum, i) => sum + i.qty, 0);
  document.querySelectorAll(".badge").forEach(b => b.textContent = count);
}

// ---------- Helpers ----------
const money = (n) => "₹" + n.toFixed(2);
const byId = (id) => products.find(p => p.id === Number(id));
const shippingFor = (subtotal) => (subtotal >= 100 || subtotal === 0 ? 0 : 9.99);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function toast(text) {
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = text;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}

function setupSocialLinks() {
  document.querySelectorAll("footer").forEach(footer => {
    if (footer.querySelector(".social-contact")) return;
    const contact = document.createElement("div");
    contact.className = "social-contact";
    contact.innerHTML = `
      <h4>Contact</h4>
      <a href="https://wa.me/${SHOP_WHATSAPP}" target="_blank" rel="noopener">WhatsApp: +91 92270 03841</a>
      <a href="https://instagram.com/${SHOP_INSTAGRAM}" target="_blank" rel="noopener">Instagram: @${SHOP_INSTAGRAM}</a>
      <a href="https://www.google.com/maps/search/?api=1&amp;query=Kabir%20complex%2C%20First%20Floor%2C%20Above%20Punjab%20National%20Bank%2C%20opp.%20Bharat%20petrol%20pump%2C%20Balasinor" target="_blank" rel="noopener">📍 Kabir complex, First Floor, Above Punjab National Bank, opp. Bharat petrol pump, Balasinor</a>`;
    footer.insertBefore(contact, footer.querySelector(".copy"));
  });
}

// Scroll-reveal animation
function observeReveal(elements) {
  if (!("IntersectionObserver" in window)) {
    elements.forEach(el => el.classList.add("show"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("show"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  elements.forEach(el => io.observe(el));
}

// ---------- Product card ----------
function productCard(p, i) {
  const image = p.variants?.[0]?.image || p.image;
  return `
    <article class="card" style="animation-delay:${i * 0.08}s">
      ${p.tag ? `<span class="tag">${p.tag}</span>` : ""}
      <a href="product.html?id=${p.id}" class="card-img" style="background:${p.color}">${image ? `<img src="${esc(image)}" alt="${esc(p.name)}">` : esc(p.cat)}</a>
      <div class="card-body">
        <div class="cat">${esc(p.cat)}</div>
        <h3>${esc(p.name)}</h3>
        <div class="card-bottom">
          <div class="price">${money(p.price)}${p.old ? `<s>${money(p.old)}</s>` : ""}</div>
          <button class="quick-add" type="button" data-add="${p.id}" aria-label="Add ${esc(p.name)} to cart">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h2l2.4 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 1.9-1.4L21 7H6.1M9 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm9 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z"/></svg>
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </article>`;
}

function bindQuickAddButtons(grid) {
  grid.querySelectorAll("[data-add]").forEach(button => {
    button.addEventListener("click", event => {
      event.preventDefault();
      const product = byId(Number(button.dataset.add));
      addToCart(product.id, product.sizes[0], 1, product.variants?.[0]?.color);
      toast("Added to cart ✓");
    });
  });
}

// ---------- Home page: categories filter the products ----------
function renderHome() {
  const grid = document.getElementById("product-grid");
  if (!grid) return;
  const cat = new URLSearchParams(location.search).get("cat");
  const list = cat ? products.filter(p => p.cat === cat) : products;

  document.getElementById("new-title").textContent = cat ? cat : "New Arrivals";
  document.querySelectorAll("[data-cat]").forEach(a => {
    a.classList.toggle("active", (a.dataset.cat || "") === (cat || ""));
  });

  grid.innerHTML = list.length
    ? list.map(productCard).join("")
    : `<p class="empty">No products in this category yet.</p>`;

  bindQuickAddButtons(grid);
}

// ---------- Product page ----------
function renderProduct() {
  const box = document.getElementById("product");
  if (!box) return;
  const p = byId(new URLSearchParams(location.search).get("id")) || products[0];
  const variants = (p.variants || []).filter(variant => variant.color && variant.image);
  let size = p.sizes[0], selectedVariant = variants[0] || null, qty = 1;
  const image = selectedVariant?.image || p.image;

  box.innerHTML = `
    <div class="product-img" style="background:${p.color}">${image ? `<img id="product-photo" src="${esc(image)}" alt="${esc(p.name)}">` : esc(p.cat)}</div>
    <div>
      <h1>${esc(p.name)}</h1>
      <div class="big-price">${money(p.price)}</div>
      <p class="desc">${esc(p.desc)}</p>
      <div class="delivery">🚚 Free delivery on orders over ₹100 · 30-day easy returns</div>
      ${selectedVariant ? `
        <strong>Color: <span id="selected-color">${esc(selectedVariant.color)}</span></strong>
        <div class="color-options" role="group" aria-label="Choose a color">
          ${variants.map((variant, i) => `<button class="color-option ${i === 0 ? "active" : ""}" type="button" data-color="${esc(variant.color)}" aria-pressed="${i === 0}">${esc(variant.color)}</button>`).join("")}
        </div>` : ""}
      <strong>Size</strong>
      <div class="sizes">${p.sizes.map(s => `<button class="size-btn ${s === size ? "active" : ""}" data-s="${esc(s)}">${esc(s)}</button>`).join("")}</div>
      <strong>Quantity</strong>
      <div class="qty">
        <button id="minus">−</button><span id="qty">${qty}</span><button id="plus">+</button>
      </div>
      <button class="btn btn-block" id="add">Add to Cart</button>
      <div class="msg" id="msg"></div>
    </div>`;

  box.querySelectorAll(".size-btn").forEach(btn => btn.onclick = () => {
    box.querySelectorAll(".size-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    size = btn.dataset.s;
  });
  box.querySelectorAll(".color-option").forEach(btn => btn.onclick = () => {
    box.querySelectorAll(".color-option").forEach(option => {
      option.classList.remove("active");
      option.setAttribute("aria-pressed", "false");
    });
    btn.classList.add("active");
    btn.setAttribute("aria-pressed", "true");
    selectedVariant = variants.find(variant => variant.color === btn.dataset.color);
    document.getElementById("product-photo").src = selectedVariant.image;
    document.getElementById("product-photo").alt = `${p.name} - ${selectedVariant.color}`;
    document.getElementById("selected-color").textContent = selectedVariant.color;
  });
  document.getElementById("plus").onclick = () => { qty++; document.getElementById("qty").textContent = qty; };
  document.getElementById("minus").onclick = () => { if (qty > 1) qty--; document.getElementById("qty").textContent = qty; };
  document.getElementById("add").onclick = () => {
    addToCart(p.id, size, qty, selectedVariant?.color);
    const selection = selectedVariant ? ` (${selectedVariant.color}, ${size})` : ` (${size})`;
    document.getElementById("msg").textContent = `Added ${qty} × ${p.name}${selection} to your cart`;
    toast("Added to cart ✓");
  };

  const similarSection = document.getElementById("similar-products");
  const similarGrid = document.getElementById("similar-grid");
  if (similarSection && similarGrid) {
    const similarProducts = products.filter(candidate => candidate.id !== p.id && candidate.cat === p.cat);
    similarSection.hidden = similarProducts.length === 0;
    similarGrid.innerHTML = similarProducts.map(productCard).join("");
    bindQuickAddButtons(similarGrid);
  }
}

// ---------- Cart page ----------
function renderCart() {
  const list = document.getElementById("cart-items");
  if (!list) return;
  const cart = getCart();
  const sendBtn = document.getElementById("send-btn");

  if (cart.length === 0) {
    list.innerHTML = `<div class="empty"><p>Your cart is empty.</p><br><a class="btn" href="index.html">Continue shopping</a></div>`;
  } else {
    list.innerHTML = cart.map((item, i) => {
      const p = byId(item.id);
      const variant = findProductVariant(p, item.color);
      const image = variant?.image || p.image;
      return `
        <div class="cart-item" style="animation: fadeUp .5s ease ${i * 0.08}s both">
          <div class="thumb" style="background:${p.color}">${image ? `<img src="${esc(image)}" alt="">` : ""}</div>
          <div class="info">
            <strong>${esc(p.name)}</strong><br>
            <small>${variant ? `Color: ${esc(variant.color)} · ` : ""}Size: ${esc(item.size)} · Qty: ${item.qty}</small>
          </div>
          <div>${money(p.price * item.qty)}</div>
          <button class="remove" data-i="${i}">Remove</button>
        </div>`;
    }).join("");
  }

  const subtotal = cart.reduce((s, i) => s + byId(i.id).price * i.qty, 0);
  const shipping = shippingFor(subtotal);
  document.getElementById("subtotal").textContent = money(subtotal);
  document.getElementById("shipping").textContent = shipping ? money(shipping) : "Free";
  document.getElementById("total").textContent = money(subtotal + shipping);
  if (sendBtn) sendBtn.disabled = cart.length === 0;

  list.querySelectorAll(".remove").forEach(btn => btn.onclick = () => {
    const c = getCart();
    c.splice(Number(btn.dataset.i), 1);
    saveCart(c);
    updateBadge();
    renderCart();
  });
}

function setupDeliveryMap() {
  const mapElement = document.getElementById("delivery-map");
  if (!mapElement) return;

  const status = document.getElementById("map-status");
  const locationButton = document.getElementById("use-location");
  if (!window.L) {
    status.textContent = "The map could not be loaded. You can still enter your address manually.";
    return;
  }

  const defaultLocation = [23.0225, 72.5714];
  const map = L.map(mapElement).setView(defaultLocation, 13);
  const marker = L.marker(defaultLocation).addTo(map);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19
  }).addTo(map);

  let lookupInProgress = false;
  let lastLookupAt = 0;

  async function setDeliveryLocation(latitude, longitude) {
    if (lookupInProgress) return;
    lookupInProgress = true;
    const wait = 1000 - (Date.now() - lastLookupAt);
    if (wait > 0) await new Promise(resolve => setTimeout(resolve, wait));

    lastLookupAt = Date.now();
    marker.setLatLng([latitude, longitude]);
    map.setView([latitude, longitude], 16);
    status.textContent = "Finding the address for this location…";

    try {
      const query = new URLSearchParams({
        format: "jsonv2",
        lat: latitude,
        lon: longitude,
        addressdetails: "1"
      });
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${query}`);
      if (!response.ok) throw new Error(`Address lookup failed (${response.status}).`);

      const result = await response.json();
      const parts = result.address || {};
      const city = parts.city || parts.town || parts.village || parts.municipality || parts.county || "";
      document.getElementById("address").value = result.display_name || `${latitude}, ${longitude}`;
      if (city) document.getElementById("city").value = city;
      if (parts.state) document.getElementById("state").value = parts.state;
      if (parts.postcode) document.getElementById("pincode").value = parts.postcode;
      status.textContent = "Address filled from the selected map location. You can edit any field.";
    } catch (error) {
      status.textContent = `${error.message} Please enter the address manually.`;
    } finally {
      lookupInProgress = false;
    }
  }

  map.on("click", event => {
    setDeliveryLocation(event.latlng.lat, event.latlng.lng);
  });

  locationButton.addEventListener("click", () => {
    if (!navigator.geolocation) {
      status.textContent = "Location access is not available in this browser. Click the map or enter your address manually.";
      return;
    }

    status.textContent = "Requesting your location…";
    navigator.geolocation.getCurrentPosition(
      position => setDeliveryLocation(position.coords.latitude, position.coords.longitude),
      error => {
        status.textContent = error.code === error.PERMISSION_DENIED
          ? "Location permission was denied. Click the map or enter your address manually."
          : "Could not get your location. Click the map or enter your address manually.";
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });
}

// ---------- Order: save, then send via WhatsApp ----------
function buildOrder(customer) {
  const cart = getCart();
  const items = cart.map(item => {
    const p = byId(item.id);
    const variant = findProductVariant(p, item.color);
    return {
      name: p.name,
      ...(variant ? { color: variant.color } : {}),
      size: item.size,
      qty: item.qty,
      unitPrice: p.price,
      lineTotal: p.price * item.qty
    };
  });
  const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
  const shipping = shippingFor(subtotal);
  return {
    id: "MW" + Date.now().toString().slice(-6),
    date: new Date().toLocaleString("en-IN"),
    status: "New",
    customer,
    items,
    subtotal,
    shipping,
    total: subtotal + shipping
  };
}

function orderToWhatsAppText(order) {
  const c = order.customer;
  const lines = order.items.map((i, n) =>
    `${n + 1}. ${i.name}${i.color ? ` | Color: ${i.color}` : ""} | Size: ${i.size} | Qty: ${i.qty} | ${money(i.lineTotal)}`);
  return [
    `*NEW ORDER ${order.id} - UNIQUE FASHION POINT*`,
    "",
    "*Order details*",
    ...lines,
    "",
    `Subtotal: ${money(order.subtotal)}`,
    `Shipping: ${order.shipping ? money(order.shipping) : "Free"}`,
    `*Total: ${money(order.total)}*`,
    "",
    "*Customer details*",
    `Name: ${c.name}`,
    `Phone: ${c.phone}`,
    c.email ? `Email: ${c.email}` : null,
    "",
    "*Delivery address*",
    c.address,
    `${c.city}${c.state ? ", " + c.state : ""} - ${c.pincode}`,
    c.note ? `\nNote: ${c.note}` : null
  ].filter(l => l !== null).join("\n");
}

function placeOrder(form) {
  if (getCart().length === 0) { toast("Your cart is empty"); return; }
  if (!form.reportValidity()) return;

  const data = new FormData(form);
  const customer = {
    name: data.get("name").trim(),
    phone: data.get("phone").trim(),
    email: data.get("email").trim(),
    address: data.get("address").trim(),
    city: data.get("city").trim(),
    state: data.get("state").trim(),
    pincode: data.get("pincode").trim(),
    note: data.get("note").trim()
  };

  const order = buildOrder(customer);
  saveOrders([order, ...getOrders()]);

  const url = `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(orderToWhatsAppText(order))}`;
  window.open(url, "_blank");

  saveCart([]);
  updateBadge();
  form.reset();
  renderCart();
  toast("Order sent to WhatsApp ✓");
}

// ---------- Owner page: check and manage orders ----------
function setupOwner() {
  const loginBox = document.getElementById("login-box");
  if (!loginBox) return;
  const dash = document.getElementById("dash");
  const ownerForm = document.getElementById("owner-form");
  const ownerMsg = document.getElementById("owner-msg");

  const showDash = () => {
    loginBox.hidden = true;
    dash.hidden = false;
    renderOwner();
  };

  ownerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (document.getElementById("owner-pass").value === OWNER_PASSWORD) {
      sessionStorage.setItem("mw_owner", "1");
      showDash();
    } else {
      ownerMsg.style.color = "#dc2626";
      ownerMsg.textContent = "Wrong password.";
    }
  });

  document.getElementById("logout").onclick = () => {
    sessionStorage.removeItem("mw_owner");
    dash.hidden = true;
    loginBox.hidden = false;
    ownerForm.reset();
  };

  if (sessionStorage.getItem("mw_owner") === "1") showDash();
}

function renderOwner() {
  const orders = getOrders();
  document.getElementById("st-total").textContent = orders.length;
  document.getElementById("st-new").textContent = orders.filter(o => o.status === "New").length;
  document.getElementById("st-rev").textContent = money(orders.reduce((s, o) => s + o.total, 0));

  const box = document.getElementById("orders");
  if (orders.length === 0) {
    box.innerHTML = `<p class="empty">No orders yet. Orders appear here after a customer sends one from the cart page.</p>`;
    return;
  }

  box.innerHTML = orders.map((o, idx) => {
    const c = o.customer;
    const waPhone = c.phone.replace(/\D/g, "");
    return `
    <div class="order-card">
      <div class="order-head">
        <div><strong>Order ${esc(o.id)}</strong><br><small>${esc(o.date)}</small></div>
        <select data-idx="${idx}" class="status-select">
          ${["New", "Packed", "Shipped", "Delivered"].map(s => `<option ${s === o.status ? "selected" : ""}>${s}</option>`).join("")}
        </select>
      </div>
      <div class="order-grid">
        <div>
          <h4>Customer</h4>
          <p>${esc(c.name)}<br>${esc(c.phone)}${c.email ? `<br>${esc(c.email)}` : ""}</p>
          <a class="btn btn-wa" href="https://wa.me/${waPhone}" target="_blank">Message customer</a>
        </div>
        <div>
          <h4>Delivery address</h4>
          <p>${esc(c.address)}<br>${esc(c.city)}${c.state ? ", " + esc(c.state) : ""} - ${esc(c.pincode)}</p>
          ${c.note ? `<p><strong>Note:</strong> ${esc(c.note)}</p>` : ""}
        </div>
      </div>
      <table class="order-table">
        <thead><tr><th>Item</th><th>Color</th><th>Size</th><th>Qty</th><th>Amount</th></tr></thead>
        <tbody>
          ${o.items.map(i => `<tr><td>${esc(i.name)}</td><td>${esc(i.color || "—")}</td><td>${esc(i.size)}</td><td>${i.qty}</td><td>${money(i.lineTotal)}</td></tr>`).join("")}
        </tbody>
      </table>
      <div class="order-foot">
        <span>Subtotal ${money(o.subtotal)} · Shipping ${o.shipping ? money(o.shipping) : "Free"} · <strong>Total ${money(o.total)}</strong></span>
        <button class="remove" data-del="${idx}">Delete order</button>
      </div>
    </div>`;
  }).join("");

  box.querySelectorAll(".status-select").forEach(sel => sel.onchange = () => {
    const all = getOrders();
    all[Number(sel.dataset.idx)].status = sel.value;
    saveOrders(all);
    renderOwner();
  });
  box.querySelectorAll("[data-del]").forEach(btn => btn.onclick = () => {
    if (!confirm("Delete this order? This cannot be undone.")) return;
    const all = getOrders();
    all.splice(Number(btn.dataset.del), 1);
    saveOrders(all);
    renderOwner();
  });
}

// ---------- Account page (login / register) ----------
function setupAuth() {
  const form = document.getElementById("auth-form");
  if (!form) return;

  const title = document.getElementById("auth-title");
  const nameRow = document.getElementById("name-row");
  const submit = document.getElementById("auth-submit");
  const switchText = document.getElementById("switch-text");
  const toggle = document.getElementById("toggle-mode");
  const msg = document.getElementById("auth-msg");

  function setMode(mode) {
    form.dataset.mode = mode;
    const reg = mode === "register";
    title.textContent = reg ? "Create Account" : "Login";
    nameRow.style.display = reg ? "block" : "none";
    submit.textContent = reg ? "Register" : "Log In";
    switchText.textContent = reg ? "Already have an account?" : "New here?";
    toggle.textContent = reg ? "Log in" : "Create an account";
    msg.textContent = "";
  }

  toggle.onclick = (e) => {
    e.preventDefault();
    setMode(form.dataset.mode === "login" ? "register" : "login");
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    const password = form.password.value;

    if (!email.includes("@") || password.length < 6) {
      msg.style.color = "#dc2626";
      msg.textContent = "Enter a valid email and a password of 6+ characters.";
      return;
    }

    if (form.dataset.mode === "register") {
      localStorage.setItem("mw_user", JSON.stringify({ name: form.name.value.trim(), email, password }));
      msg.style.color = "#14532d";
      msg.textContent = "Account created! You can now log in.";
      setMode("login");
    } else {
      const user = JSON.parse(localStorage.getItem("mw_user") || "null");
      if (user && user.email === email && user.password === password) {
        msg.style.color = "#14532d";
        msg.textContent = `Welcome back, ${user.name || "friend"}!`;
      } else {
        msg.style.color = "#dc2626";
        msg.textContent = "Wrong email or password, or no account yet.";
      }
    }
  });

  setMode("login");
}

// ---------- Start ----------
document.addEventListener("DOMContentLoaded", () => {
  updateBadge();
  setupSocialLinks();
  renderHome();
  renderProduct();
  renderCart();
  setupDeliveryMap();
  setupAuth();
  setupOwner();

  const orderForm = document.getElementById("order-form");
  if (orderForm) {
    orderForm.addEventListener("submit", (e) => { e.preventDefault(); placeOrder(orderForm); });
  }

  observeReveal(document.querySelectorAll(".reveal"));
});
