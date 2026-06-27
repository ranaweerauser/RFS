// ══ UI.JS — Tabs, Slider, Products, Search ══

// Page Loader
window.addEventListener('load', () => {
  setTimeout(() => {
    const l = document.getElementById('pageLoader');
    if (l) { l.style.opacity = '0'; setTimeout(() => l.classList.add('hidden'), 500); }
    initReveal();
  }, 2000);
});

// Tab Navigation
let _activeTab = 'home';
function openTab(name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.bnav').forEach(b => b.classList.remove('active'));
  const tab = document.getElementById('tab-' + name);
  if (tab) tab.classList.add('active');
  const btn = document.querySelector(`.bnav[data-tab="${name}"]`);
  if (btn) btn.classList.add('active');
  _activeTab = name; window.scrollTo(0, 0);
  if (name === 'cart') renderCart();
  if (name === 'orders') renderOrders();
  if (name === 'deals') renderDeals();
  if (name === 'items') renderItems();
}
window.openTab = openTab;

// Dark Mode Toggle
function toggleDark() {
  const cur = document.documentElement.getAttribute('data-mode') === 'dark';
  const next = !cur;
  document.documentElement.setAttribute('data-mode', next ? 'dark' : 'light');
  const di = document.getElementById('darkIco');
  if (di) di.className = next ? 'fa fa-sun' : 'fa fa-moon';
  try { db.collection('settings').doc('site').set({ darkMode: next }, { merge: true }); } catch (e) {}
}
window.toggleDark = toggleDark;

// Alert Panel
function toggleAlertPanel() { document.getElementById('alertPanel')?.classList.toggle('hidden'); }
window.toggleAlertPanel = toggleAlertPanel;
document.addEventListener('click', e => {
  const p = document.getElementById('alertPanel');
  if (p && !p.classList.contains('hidden') && !e.target.closest('#alertBtn') && !e.target.closest('.alert-panel'))
    p.classList.add('hidden');
});

// Slider
let _si = 0, _timer = null, _slides = [];
function buildSlider(slidesData) {
  const track = document.getElementById('slideTrack'); if (!track) return;
  track.innerHTML = slidesData.map(s => `
    <div class="slide" style="background:${s.bg||'linear-gradient(135deg,#1b5e20,#43a047)'}">
      <div class="slide-overlay"></div>
      <div class="slide-body">
        ${s.eyebrow ? `<p class="s-eye">${s.eyebrow}</p>` : ''}
        <h1 class="s-h1">${s.headline||''}</h1>
        ${s.subtitle ? `<p class="s-sub">${s.subtitle}</p>` : ''}
        <div class="s-btns">
          ${s.btn1Text ? `<button class="s-btn-p" onclick="openTab('${s.btn1Link||'items'}')">${s.btn1Text}</button>` : ''}
          ${s.btn2Text ? `<button class="s-btn-s" onclick="openTab('${s.btn2Link||'deals'}')">${s.btn2Text}</button>` : ''}
        </div>
      </div>
      <div class="s-deco"><div class="sc1"></div><div class="sc2"></div></div>
    </div>`).join('');
  _slides = Array.from(track.querySelectorAll('.slide'));
  buildDots(); goSlide(0); startTimer();
}
window.buildSlider = buildSlider;

function initSlider() {
  _slides = Array.from(document.querySelectorAll('.slide'));
  if (!_slides.length) return;
  buildDots(); goSlide(0); startTimer();
  document.getElementById('slPrev')?.addEventListener('click', () => { goSlide((_si-1+_slides.length)%_slides.length); resetTimer(); });
  document.getElementById('slNext')?.addEventListener('click', () => { goSlide((_si+1)%_slides.length); resetTimer(); });
}
function buildDots() {
  const w = document.getElementById('slDots'); if (!w) return;
  w.innerHTML = _slides.map((_,i) => `<button class="sdot${i===0?' on':''}" onclick="goSlide(${i});resetTimer()"></button>`).join('');
}
function goSlide(n) {
  _slides.forEach((s,i) => s.classList.toggle('active-sl', i===n));
  document.querySelectorAll('.sdot').forEach((d,i) => d.classList.toggle('on', i===n));
  _si = n;
}
function startTimer() { _timer = setInterval(() => goSlide((_si+1)%_slides.length), 5000); }
function resetTimer() { clearInterval(_timer); startTimer(); }
window.goSlide = goSlide; window.resetTimer = resetTimer;

// Category Filter
let _activeFilter = 'all';
function setFilter(cat, el) {
  _activeFilter = cat;
  document.querySelectorAll('.fchip').forEach(c => c.classList.remove('active'));
  if (el) el.classList.add('active');
  else document.querySelector(`.fchip[data-cat="${cat}"]`)?.classList.add('active');
  renderItems();
}
window.setFilter = setFilter;

function renderFilterChips() {
  const fc = document.getElementById('filterChips'); if (!fc) return;
  fc.innerHTML = `<button class="fchip${_activeFilter==='all'?' active':''}" data-cat="all" onclick="setFilter('all',this)">All</button>` +
    APP.categories.map(c => `<button class="fchip${_activeFilter===c.id?' active':''}" data-cat="${c.id}" onclick="setFilter('${c.id}',this)"><i class="fa ${c.icon}"></i> ${c.name}</button>`).join('');
}
window.renderFilterChips = renderFilterChips;

function renderHomeCats() {
  const r = document.getElementById('homeCats'); if (!r) return;
  r.innerHTML = APP.categories.map(c => `
    <button class="cat-chip" onclick="setFilter('${c.id}',null);openTab('items')">
      <div class="cat-ico"><i class="fa ${c.icon}"></i></div>
      <span>${c.name}</span>
    </button>`).join('');
}
window.renderHomeCats = renderHomeCats;

// Product Card
function pCardHTML(p) {
  const opts = getQtyOpts(p.unit);
  const dp = calcPrice(p.price, p.unit, opts[0]?.val||1, p.discount);
  return `
  <div class="p-card reveal" id="pc-${p.id}">
    <div class="pc-img-wrap" onclick="openPv('${p.id}')">
      <img class="pc-img" src="${p.image||'https://via.placeholder.com/300x200?text=Product'}" alt="${p.name}" loading="lazy" onerror="this.src='https://via.placeholder.com/300x200?text=No+Image'"/>
      ${p.discount>0?`<span class="pc-disc">${p.discount}% OFF</span>`:''}
      ${p.showInDeals?'<span class="pc-deal">DEAL</span>':''}
      ${!p.inStock?'<div class="pc-oos">Out of Stock</div>':''}
    </div>
    <div class="pc-body">
      <div class="pc-name">${p.name}</div>
      <div class="pc-prices">
        <span class="pc-price" id="ppr-${p.id}">Rs. ${dp.toLocaleString()}</span>
        ${p.discount>0?`<span class="pc-old">Rs. ${p.price.toLocaleString()}</span>`:''}
        <span class="pc-unit">/${p.unit}</span>
      </div>
      <div class="pc-qty">${qtySelectHTML(p.unit, p.id, 'card')}</div>
      <button class="btn-atc${!p.inStock?' btn-oos':''}" id="atc-${p.id}" onclick="${p.inStock?`addToCart('${p.id}')`:''}" ${!p.inStock?'disabled':''}>
        ${p.inStock?'<i class="fa fa-plus"></i> Add to Cart':'Out of Stock'}
      </button>
    </div>
  </div>`;
}

function onQtyChange(pid, ctx) {
  const p = APP.products.find(x=>x.id===pid); if(!p) return;
  const {val} = getSelQty(pid, ctx);
  const np = calcPrice(p.price, p.unit, val, p.discount);
  const el = document.getElementById(`ppr-${pid}`);
  if (el) el.textContent = `Rs. ${np.toLocaleString()}`;
}
window.onQtyChange = onQtyChange;

function renderFeatured() {
  const g = document.getElementById('featuredGrid'); if (!g) return;
  const prods = APP.products.filter(p=>p.inStock).slice(0,8);
  g.innerHTML = prods.length ? prods.map(pCardHTML).join('') : '<p style="color:var(--muted);padding:1rem">No products yet.</p>';
  initReveal();
}
window.renderFeatured = renderFeatured;

function renderDeals() {
  const g = document.getElementById('dealsGrid'), em = document.getElementById('dealsEmpty'); if (!g) return;
  const deals = APP.products.filter(p=>p.showInDeals && p.inStock);
  if (!deals.length) { g.innerHTML=''; em?.classList.remove('hidden'); return; }
  em?.classList.add('hidden');
  g.innerHTML = deals.map(pCardHTML).join('');
  initReveal();
}
window.renderDeals = renderDeals;

function renderDealsStrip() {
  const g = document.getElementById('dealsStripGrid'); if (!g) return;
  const deals = APP.products.filter(p=>p.showInDeals&&p.inStock).slice(0,6);
  g.innerHTML = deals.map(p => {
    const dp = calcPrice(p.price,p.unit,getQtyOpts(p.unit)[0]?.val||1,p.discount);
    return `<div class="ds-item" onclick="openPv('${p.id}')">
      <img src="${p.image}" alt="${p.name}" onerror="this.src='https://via.placeholder.com/80'"/>
      <span class="dsi-n">${p.name}</span>
      <span class="dsi-p">Rs. ${dp.toLocaleString()}</span>
      ${p.discount?`<span class="dsi-s">Save ${p.discount}%</span>`:''}
    </div>`;
  }).join('');
}
window.renderDealsStrip = renderDealsStrip;

function renderItems() {
  const g = document.getElementById('itemsGrid'), em = document.getElementById('itemsEmpty'); if (!g) return;
  let prods = _activeFilter==='all' ? APP.products.filter(p=>p.inStock) : APP.products.filter(p=>p.category===_activeFilter&&p.inStock);
  if (window._searchQ) prods = prods.filter(p=>p.name.toLowerCase().includes(window._searchQ));
  if (!prods.length) { g.innerHTML=''; em?.classList.remove('hidden'); return; }
  em?.classList.add('hidden');
  g.innerHTML = prods.map(pCardHTML).join('');
  initReveal();
}
window.renderItems = renderItems;

// Product Quick View
function openPv(pid) {
  const p = APP.products.find(x=>x.id===pid); if (!p) return;
  const opts = getQtyOpts(p.unit);
  const dp = calcPrice(p.price,p.unit,opts[0]?.val||1,p.discount);
  document.getElementById('pvBody').innerHTML = `
    <img src="${p.image}" class="pv-img" alt="${p.name}" onerror="this.src='https://via.placeholder.com/480x240'"/>
    <div class="pv-body">
      ${p.discount>0?`<span class="pc-disc" style="position:static;display:inline-block;margin-bottom:.5rem">${p.discount}% OFF</span>`:''}
      <div class="pv-name">${p.name}</div>
      <div class="pv-prices">
        <span class="pc-price" id="pvpr-${p.id}">Rs. ${dp.toLocaleString()}</span>
        ${p.discount>0?`<span class="pc-old">Rs. ${p.price.toLocaleString()}</span>`:''}
        <span class="pc-unit">/${p.unit}</span>
      </div>
      <div class="fg" style="margin:.8rem 0">
        <label style="font-size:.8rem;font-weight:700;display:block;margin-bottom:.4rem">Select Quantity</label>
        ${qtySelectHTML(p.unit,p.id,'pv')}
      </div>
      <div class="pv-acts">
        <button class="btn-out" onclick="closePv()">Close</button>
        <button class="btn-p" onclick="addToCartPv('${p.id}')"><i class="fa fa-cart-plus"></i> Add to Cart</button>
      </div>
    </div>`;
  document.getElementById(`qs-pv-${p.id}`)?.addEventListener('change', () => {
    const s = document.getElementById(`qs-pv-${p.id}`); if (!s) return;
    const np = calcPrice(p.price,p.unit,parseInt(s.value),p.discount);
    const el = document.getElementById(`pvpr-${p.id}`); if (el) el.textContent=`Rs. ${np.toLocaleString()}`;
  });
  document.getElementById('pvModal').classList.remove('hidden');
}
function closePv() { document.getElementById('pvModal').classList.add('hidden'); }
function addToCartPv(pid) { const {val,label}=getSelQty(pid,'pv'); addToCartQty(pid,val,label); closePv(); }
window.openPv=openPv; window.closePv=closePv; window.addToCartPv=addToCartPv;

// Search
window._searchQ = '';
const si = document.getElementById('searchInp');
const sd = document.getElementById('searchDrop');
si?.addEventListener('input', e => {
  const q = e.target.value.trim().toLowerCase(); window._searchQ=q;
  document.getElementById('searchX')?.classList.toggle('hidden',!q);
  if (!q) { sd?.classList.add('hidden'); return; }
  const res = APP.products.filter(p=>p.name.toLowerCase().includes(q)).slice(0,8);
  if (!res.length) { sd?.classList.add('hidden'); return; }
  sd.innerHTML = res.map(p => {
    const dp=calcPrice(p.price,p.unit,getQtyOpts(p.unit)[0]?.val||1,p.discount);
    return `<div class="sr-row" onclick="openPv('${p.id}');clearSearch()">
      <img src="${p.image}" onerror="this.src='https://via.placeholder.com/40'" alt="${p.name}"/>
      <div><strong>${p.name}</strong><span>Rs. ${dp.toLocaleString()} / ${p.unit}</span></div>
    </div>`;
  }).join('');
  sd?.classList.remove('hidden');
});
function clearSearch() {
  if(si)si.value=''; window._searchQ=''; sd?.classList.add('hidden');
  document.getElementById('searchX')?.classList.add('hidden');
}
window.clearSearch=clearSearch;
document.addEventListener('click', e => { if (!e.target.closest('.hdr-search-wrap')) sd?.classList.add('hidden'); });

// Scroll Reveal
function initReveal() {
  const obs = new IntersectionObserver(en => { en.forEach(e => { if(e.isIntersecting){e.target.classList.add('vis');obs.unobserve(e.target);} }); }, {threshold:.1});
  document.querySelectorAll('.reveal:not(.vis)').forEach(el => obs.observe(el));
}
window.initReveal=initReveal;

// Header scroll
window.addEventListener('scroll', () => {
  document.getElementById('siteHeader')?.classList.toggle('scrolled', window.scrollY>30);
});

// Checkout helpers
let _oType = 'cod';
function setOType(t, el) {
  _oType=t;
  document.querySelectorAll('.otype').forEach(b=>b.classList.remove('active'));
  el.classList.add('active');
  const dn=document.getElementById('delNote');
  if(dn) dn.style.display=t==='pickup'?'none':'';
}
window.setOType=setOType;

function openCheckout() {
  if(!window._currentUser){alert('Please sign in with Google to place an order.');triggerGoogleLogin();return;}
  const cart=getCart(); if(!cart.length){alert('Cart is empty!');return;}
  const sub=cart.reduce((s,i)=>s+i.lineTotal,0);
  const del=APP.settings.deliveryFee||200;
  document.getElementById('coSumWrap').innerHTML=`
    <div class="co-sum">
      ${cart.map(i=>`<div class="cos-r"><span>${i.name} (${i.ql} ×${i.count})</span><span>Rs. ${i.lineTotal.toLocaleString()}</span></div>`).join('')}
      <div class="cos-r"><span>Delivery</span><span>Rs. ${del.toLocaleString()}</span></div>
      <div class="cos-r cos-tot"><span>Total</span><span>Rs. ${(sub+del).toLocaleString()}</span></div>
    </div>`;
  document.getElementById('checkoutModal').classList.remove('hidden');
}
function closeCheckout() { document.getElementById('checkoutModal').classList.add('hidden'); }
function closeSuc() { document.getElementById('successModal').classList.add('hidden'); openTab('orders'); }
window.openCheckout=openCheckout; window.closeCheckout=closeCheckout; window.closeSuc=closeSuc;

// Init
document.addEventListener('DOMContentLoaded', () => {
  initStoreListeners();
  setTimeout(initSlider, 400);
});
