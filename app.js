const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const price = n => n + " TL";
const products = [
  {id:"external", name:"MTA EXTERNAL", desc:"Premium MTA:SA External Edition.", on:true},
  {id:"internal", name:"MTA INTERNAL", desc:"Internal edition in development."},
  {id:"spoofer", name:"MTA SPOOFER", desc:"Spoofer tool in development."}
];
let qty = 0;
try { qty = Math.min(10, Math.max(0, parseInt(localStorage.nxQty) || 0)); } catch {}

$$(".logo").forEach(i => { i.onerror = () => i.hidden = true; i.src = CONFIG.LOGO; });

function toast(msg) {
  const t = $("#toast"), open = [...$$("dialog[open]")].pop();
  (open || document.body).append(t);
  t.textContent = msg; t.classList.add("show");
  clearTimeout(t.timer); t.timer = setTimeout(() => t.classList.remove("show"), 2600);
}
function go(url, what) {
  if (!/^https?:\/\//.test(url)) return toast(what + " link is not set up yet.");
  location.href = url;
}
function render() {
  const q = $("#search").value.trim().toLowerCase(), c = $("#cat").value;
  const list = products.filter(p => p.name.toLowerCase().includes(q) && (!c || c === "MTA:SA"));
  $("#grid").innerHTML = list.map(p => `<article class="card ${p.on ? "open" : "locked"}">
    <div class="thumb ">${p.on ? '<img src="assets/menu.jpg" alt="Nexsis menu">' : `<span>${p.name.slice(4)}</span>`}</div><div class="body">
    <div class="tags">MTA:SA <b>${p.on ? "ACTIVE" : "COMING SOON"}</b></div>
    <h4>${p.name}</h4><p>${p.desc}</p>
    <div class="price">${p.on ? price(CONFIG.PRICE) + " <small>/ week</small>" : "Coming Soon"}</div>
    <button class="btn" ${p.on ? "" : "disabled"}>${p.on ? "PURCHASE NOW" : "LOCKED"}</button></div></article>`).join("");
  $("#none").hidden = list.length > 0;
  const card = $(".card.open");
  if (card) {
    card.onclick = () => $("#modal").showModal();
    
  }
}
function setQty(n) {
  qty = Math.min(10, Math.max(0, n));
  try { localStorage.nxQty = qty; } catch {}
  $("#count").textContent = qty;
  $("#items").innerHTML = qty ? `<div class="row"><span>MTA EXTERNAL<br><small>Weekly</small></span>
    <button data-q="${qty-1}" aria-label="Decrease">−</button>${qty}<button data-q="${qty+1}" aria-label="Increase">+</button><button data-q="0">Remove</button></div>
    <p>Subtotal: ${price(qty*CONFIG.PRICE)}</p><p class="price">Total: ${price(qty*CONFIG.PRICE)}</p>
    <p><small>Please confirm the quantity on Shopier.</small></p><button class="btn" id="checkout">Checkout with Shopier</button>`
    : `<p class="empty">Your cart is empty.</p>`;
}
$("#items").onclick = e => {
  if (e.target.dataset.q !== undefined) setQty(+e.target.dataset.q);
  if (e.target.id === "checkout") go(CONFIG.SHOPIER_URL, "Shopier");
};
$("#search").oninput = $("#cat").onchange = render;
$("#cartBtn").onclick = () => $("#cart").showModal();
$$("dialog").forEach(d => d.onclick = e => { if (e.target.classList.contains("x")) d.close(); });
$("#modal .price").textContent = $("#modal .unit").textContent = price(CONFIG.PRICE);
$("#agree").onchange = e => $("#modal .buy").disabled = !e.target.checked;
$("#modal .buy").onclick = () => go(CONFIG.SHOPIER_URL, "Shopier");
$("#modal .add").onclick = () => { setQty(qty + 1); toast("Added to cart"); };
$("#discord").onclick = () => go(CONFIG.DISCORD_URL, "Discord");
$("#contact").textContent = "Email: " + (CONFIG.EMAIL || "coming soon");
for (const [name, url] of Object.entries(CONFIG.SOCIAL)) {
  const a = document.createElement("button"); a.className = "btn ghost"; a.textContent = name;
  a.onclick = () => go(url, name); $("#social").append(a);
}
if (!CONFIG.REVIEWS.length) $("#reviews").innerHTML = '<p class="empty">No reviews yet.</p>';
CONFIG.REVIEWS.forEach(r => {
  const d = document.createElement("div"); d.className = "review";
  d.textContent = `${"★".repeat(r.stars)}${"☆".repeat(5-r.stars)}  ${r.name}: ${r.text}`; $("#reviews").append(d);
});
$("#year").textContent = new Date().getFullYear();

const watch = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) $$("nav a").forEach(a => a.classList.toggle("on", a.hash === "#" + e.target.id));
}), {rootMargin:"-45% 0px -54% 0px"});
$$("section").forEach(s => watch.observe(s));

render(); setQty(qty);

const still = !CONFIG.MOTION;
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add("seen")));
$$("section>h3,#grid,#reviews,details,.steps li").forEach(el => { el.classList.add("reveal"); io.observe(el); });
addEventListener("scroll", () => $("#bar").style.transform = `scaleX(${scrollY / (document.body.scrollHeight - innerHeight)})`, {passive:true});
$("#grid").onpointermove = e => {
  const c = e.target.closest(".card"); if (!c || still) return;
  const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
  c.style.cssText = `--mx:${px*100}%;--my:${py*100}%;--ry:${(px-.5)*9}deg;--rx:${(.5-py)*9}deg`;
};


const shot = $(".shot");
shot.onclick = () => $("#zoom").showModal();
shot.onpointermove = e => { if (still) return; const r = shot.getBoundingClientRect();
  shot.style.transform = `perspective(1100px) rotateY(${((e.clientX-r.left)/r.width-.5)*10}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*10}deg)`; };
shot.onpointerleave = () => shot.style.transform = "";

$$(".gallery figure, .shot").forEach(f => f.onclick = () => {
  const img = f.querySelector("img"), big = $("#zoom img"); big.src = img.src; big.alt = img.alt; $("#zoom").showModal(); });
