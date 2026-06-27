// ══ STORE.JS — Firebase Realtime Data & Settings ══
window.APP = { products:[], categories:[], settings:{}, alerts:[], slides:[] };

const DEFAULT_CATS = [
  {id:'veg',name:'Vegetables',icon:'fa-carrot',order:1},{id:'fruit',name:'Fruits',icon:'fa-apple-whole',order:2},
  {id:'meat',name:'Meat',icon:'fa-drumstick-bite',order:3},{id:'fish',name:'Fish',icon:'fa-fish',order:4},
  {id:'bakery',name:'Bakery',icon:'fa-bread-slice',order:5},{id:'dairy',name:'Dairy',icon:'fa-bottle-droplet',order:6},
  {id:'bev',name:'Beverages',icon:'fa-mug-hot',order:7},{id:'frozen',name:'Frozen',icon:'fa-snowflake',order:8},
  {id:'house',name:'Household',icon:'fa-house',order:9},{id:'care',name:'Personal Care',icon:'fa-pump-soap',order:10},
  {id:'baby',name:'Baby Care',icon:'fa-baby',order:11},{id:'snack',name:'Snacks',icon:'fa-cookie-bite',order:12},
  {id:'grocery',name:'Grocery',icon:'fa-bag-shopping',order:13},{id:'rice',name:'Rice',icon:'fa-wheat-awn',order:14},
  {id:'spice',name:'Spices',icon:'fa-pepper-hot',order:15},{id:'cook',name:'Cooking',icon:'fa-fire-burner',order:16},
  {id:'clean',name:'Cleaning',icon:'fa-soap',order:17},{id:'pet',name:'Pet Supplies',icon:'fa-paw',order:18}
];
const DEFAULT_PRODS = [
  {id:'p1',name:'Keells Samba Rice',category:'rice',price:258,unit:'Kg',image:'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400',inStock:true,showInDeals:true,discount:10,order:1},
  {id:'p2',name:'Anchor Milk Powder',category:'dairy',price:2190,unit:'Kg',image:'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400',inStock:true,showInDeals:true,discount:5,order:2},
  {id:'p3',name:'Sunlight Detergent',category:'clean',price:390,unit:'Kg',image:'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400',inStock:true,showInDeals:true,discount:8,order:3},
  {id:'p4',name:'Fresh Tomatoes',category:'veg',price:120,unit:'Kg',image:'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=400',inStock:true,showInDeals:false,discount:0,order:4},
  {id:'p5',name:'Red Onions',category:'veg',price:150,unit:'Kg',image:'https://images.unsplash.com/photo-1518977956812-cd3dbadaaf31?w=400',inStock:true,showInDeals:false,discount:0,order:5},
  {id:'p6',name:'Bananas',category:'fruit',price:80,unit:'Kg',image:'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400',inStock:true,showInDeals:false,discount:0,order:6},
  {id:'p7',name:'Fuji Apples',category:'fruit',price:450,unit:'Kg',image:'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400',inStock:true,showInDeals:true,discount:15,order:7},
  {id:'p8',name:'Fresh Bread Loaf',category:'bakery',price:180,unit:'Items',image:'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400',inStock:true,showInDeals:false,discount:0,order:8},
  {id:'p9',name:'Chicken Breast',category:'meat',price:950,unit:'Kg',image:'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=400',inStock:true,showInDeals:false,discount:0,order:9},
  {id:'p10',name:'Tuna Fish',category:'fish',price:800,unit:'Kg',image:'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400',inStock:true,showInDeals:false,discount:0,order:10},
  {id:'p11',name:'Coca-Cola 1.5L',category:'bev',price:220,unit:'Bottles',image:'https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=400',inStock:true,showInDeals:true,discount:0,order:11},
  {id:'p12',name:'Lays Chips',category:'snack',price:120,unit:'Items',image:'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400',inStock:true,showInDeals:false,discount:0,order:12},
  {id:'p13',name:'Dove Soap',category:'care',price:185,unit:'Items',image:'https://images.unsplash.com/photo-1607006344380-b6775a0824a7?w=400',inStock:true,showInDeals:false,discount:0,order:13},
  {id:'p14',name:'Dettol Hand Wash',category:'care',price:295,unit:'Bottles',image:'https://images.unsplash.com/photo-1584515933487-779824d29309?w=400',inStock:true,showInDeals:true,discount:12,order:14},
  {id:'p15',name:'Basmati Rice',category:'rice',price:340,unit:'Kg',image:'https://images.unsplash.com/photo-1536304929831-ee1ca9d44906?w=400',inStock:true,showInDeals:false,discount:0,order:15},
  {id:'p16',name:'Green Chilli',category:'spice',price:200,unit:'Kg',image:'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?w=400',inStock:true,showInDeals:false,discount:0,order:16},
  {id:'p17',name:'Coconut Milk',category:'cook',price:95,unit:'Bottles',image:'https://images.unsplash.com/photo-1570275239925-4af0aa93a0dc?w=400',inStock:true,showInDeals:false,discount:0,order:17},
  {id:'p18',name:'Baby Diapers',category:'baby',price:1200,unit:'Boxes',image:'https://images.unsplash.com/photo-1622292216873-9d3c6d671f0b?w=400',inStock:true,showInDeals:true,discount:0,order:18},
  {id:'p19',name:'Dog Food Pack',category:'pet',price:850,unit:'Kg',image:'https://images.unsplash.com/photo-1589924691995-400dc9eee119?w=400',inStock:true,showInDeals:false,discount:0,order:19},
  {id:'p20',name:'Vanilla Ice Cream',category:'frozen',price:380,unit:'Items',image:'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400',inStock:true,showInDeals:false,discount:0,order:20}
];
const DEFAULT_SETTINGS = {
  storeName:'RANAWEERA',storeTag:'FAMILY SUPER',phone:'077 123 4567',
  email:'info@ranaweerafamilysuper.lk',address:'No. 191, Negombo Road, Nittambuwa, Sri Lanka.',
  whatsapp:'94771234567',whatsappEnabled:true,facebook:'Ranaweera Family Super',
  instagram:'@ranaweerafamilysuper',deliveryFee:200,theme:'default',darkMode:false,
  maintenanceMode:false,maintTitle:"We'll be back soon!",maintMsg:'Under maintenance.',logoUrl:'',
  hours:{weekday:'7:00 AM – 9:00 PM',saturday:'7:00 AM – 9:00 PM',sunday:'7:00 AM – 8:00 PM',holiday:'7:00 AM – 8:00 PM'},
  storeInfoTitle:'Store Information',dsTitle:'Best Deals & Offers',dsSub:'Huge savings on everyday essentials',dsBtn:'View All Deals'
};

function initStoreListeners() {
  // Settings
  db.collection('settings').doc('site').onSnapshot(snap => {
    APP.settings = Object.assign({}, DEFAULT_SETTINGS, snap.exists ? snap.data() : {});
    applySettings(APP.settings);
  }, () => { APP.settings = {...DEFAULT_SETTINGS}; applySettings(APP.settings); });

  // Categories
  db.collection('categories').orderBy('order','asc').onSnapshot(snap => {
    APP.categories = snap.empty ? DEFAULT_CATS : snap.docs.map(d => ({id:d.id,...d.data()}));
    renderFilterChips(); renderHomeCats();
  }, () => { APP.categories = DEFAULT_CATS; renderFilterChips(); renderHomeCats(); });

  // Products
  db.collection('products').orderBy('order','asc').onSnapshot(snap => {
    APP.products = snap.empty ? DEFAULT_PRODS : snap.docs.map(d => ({id:d.id,...d.data()}));
    renderFeatured(); renderDeals(); renderDealsStrip(); renderItems();
  }, () => { APP.products = DEFAULT_PRODS; renderFeatured(); renderDeals(); renderDealsStrip(); renderItems(); });

  // Alerts
  db.collection('alerts').where('active','==',true).onSnapshot(snap => {
    APP.alerts = snap.docs.map(d => ({id:d.id,...d.data()}));
    renderAlerts();
  }, () => {});

  // Slides
  db.collection('slides').orderBy('order','asc').onSnapshot(snap => {
    APP.slides = snap.docs.map(d => ({id:d.id,...d.data()}));
    if (APP.slides.length) buildSlider(APP.slides);
  }, () => {});
}

function applySettings(s) {
  // Names
  ['hdrStoreName','pl-storeName'].forEach(id => { const e=document.getElementById(id); if(e) e.textContent=s.storeName||'RANAWEERA'; });
  ['hdrStoreTag','pl-storeTag'].forEach(id => { const e=document.getElementById(id); if(e) e.textContent=s.storeTag||'FAMILY SUPER'; });
  // Logo
  const li=document.getElementById('logoCustomImg'), ls=document.getElementById('logoDefaultSvg');
  if(s.logoUrl){if(li){li.src=s.logoUrl;li.style.display='';}if(ls)ls.style.display='none';}
  else{if(li)li.style.display='none';if(ls)ls.style.display='';}
  // Theme
  document.documentElement.setAttribute('data-theme', s.theme||'default');
  document.documentElement.setAttribute('data-mode', s.darkMode?'dark':'light');
  const di=document.getElementById('darkIco');
  if(di) di.className=s.darkMode?'fa fa-sun':'fa fa-moon';
  // Maintenance
  const ms=document.getElementById('maintScreen');
  if(s.maintenanceMode && !window._isAdmin){ ms?.classList.remove('hidden'); }
  else ms?.classList.add('hidden');
  const mt=document.getElementById('maintTitle'),mm=document.getElementById('maintMsg');
  if(mt)mt.textContent=s.maintTitle||"We'll be back soon!";
  if(mm)mm.textContent=s.maintMsg||'Under maintenance.';
  // FABs
  const fw=document.getElementById('fabWa'),fp=document.getElementById('fabPh');
  if(fw)fw.href=`https://wa.me/${s.whatsapp||'94771234567'}`;
  if(fp)fp.href=`tel:+${s.whatsapp||'94771234567'}`;
  // Deals strip labels
  const dt=document.getElementById('dsTitle'),dsub=document.getElementById('dsSub'),db2=document.getElementById('dsBtn'),sit=document.getElementById('storeInfoTitle');
  if(dt)dt.textContent=s.dsTitle||'Best Deals & Offers';
  if(dsub)dsub.textContent=s.dsSub||'Huge savings on everyday essentials';
  if(db2)db2.textContent=s.dsBtn||'View All Deals';
  if(sit)sit.textContent=s.storeInfoTitle||'Store Information';
  // Store info section
  renderStoreInfoSec(s);
}

function renderAlerts() {
  const dot=document.getElementById('alertDot'), body=document.getElementById('alertPanelBody');
  const banner=document.getElementById('alertBanner'), bt=document.getElementById('alertBannerText');
  if(!APP.alerts.length){ dot?.classList.add('hidden'); banner?.classList.add('hidden'); if(body)body.innerHTML='<p class="ap-empty">No alerts right now.</p>'; return; }
  dot?.classList.remove('hidden');
  if(bt)bt.textContent=APP.alerts[0].message;
  banner?.classList.remove('hidden');
  if(body)body.innerHTML=APP.alerts.map(a=>`<div class="ap-item"><i class="fa fa-info-circle"></i><span>${a.message}</span></div>`).join('');
}

function renderStoreInfoSec(s) {
  const g=document.getElementById('storeInfoGrid'); if(!g)return;
  g.innerHTML=`
    <div class="si-box">
      <div class="si-ico"><i class="fa fa-clock"></i></div><h3>Store Hours</h3>
      <table class="si-tbl">
        <tr><td>Mon – Fri</td><td>${s.hours?.weekday||'7:00 AM – 9:00 PM'}</td></tr>
        <tr><td>Saturday</td><td>${s.hours?.saturday||'7:00 AM – 9:00 PM'}</td></tr>
        <tr><td>Sunday</td><td>${s.hours?.sunday||'7:00 AM – 8:00 PM'}</td></tr>
        <tr><td>Public Holidays</td><td>${s.hours?.holiday||'7:00 AM – 8:00 PM'}</td></tr>
      </table>
      <div class="si-open-tag"><i class="fa fa-basket-shopping"></i> Open every day!</div>
    </div>
    <div class="si-box">
      <div class="si-ico loc"><i class="fa fa-location-dot"></i></div><h3>Our Location</h3>
      <p>${s.address||'No. 191, Negombo Road, Nittambuwa, Sri Lanka.'}</p>
      <div class="map-wrap"><iframe src="https://maps.google.com/maps?q=Nittambuwa,Sri+Lanka&output=embed" width="100%" height="150" frameborder="0" loading="lazy"></iframe></div>
      <a href="https://maps.google.com/?q=Nittambuwa+Sri+Lanka" target="_blank" class="btn-dir">Get Directions <i class="fa fa-arrow-right"></i></a>
    </div>
    <div class="si-box">
      <div class="si-ico con"><i class="fa fa-phone"></i></div><h3>Contact Us</h3>
      <ul class="si-ul">
        <li><i class="fa fa-phone" style="color:#25d366"></i>${s.phone||'077 123 4567'}</li>
        <li><i class="fa fa-envelope" style="color:#1565c0"></i>${s.email||'info@ranaweerafamilysuper.lk'}</li>
        <li><i class="fa-brands fa-facebook" style="color:#1877f2"></i>${s.facebook||'Ranaweera Family Super'}</li>
        <li><i class="fa-brands fa-instagram" style="color:#e1306c"></i>${s.instagram||'@ranaweerafamilysuper'}</li>
      </ul>
      <div class="del-pill"><i class="fa fa-truck"></i> Delivery near <strong>Nittambuwa Town</strong> only.</div>
    </div>`;
}

window.initStoreListeners=initStoreListeners;
window.DEFAULT_CATS=DEFAULT_CATS;
window.DEFAULT_PRODS=DEFAULT_PRODS;
