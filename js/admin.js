// ══ ADMIN.JS — Complete Admin Panel ══
let ADMINS=[{username:'Ranaweera@2026',password:'Ranaweera@2026',role:'superadmin'}];
let _settings={},_products=[],_categories=[],_currentAdmin=null;
let _dragSrc=null,_dragType='';

// ─── LOGIN ───
function doLogin(){
  const u=document.getElementById('aUser').value.trim(),p=document.getElementById('aPass').value;
  const err=document.getElementById('loginErr');
  db.collection('adminAccounts').get().then(snap=>{
    if(!snap.empty) ADMINS=snap.docs.map(d=>d.data());
    tryLogin(u,p,err);
  }).catch(()=>tryLogin(u,p,err));
}
function tryLogin(u,p,err){
  const m=ADMINS.find(a=>a.username===u&&a.password===p);
  if(m){_currentAdmin=m;window._isAdmin=true;document.getElementById('loginScreen').classList.add('hidden');document.getElementById('adminDash').classList.remove('hidden');initAdmin();}
  else{err.classList.remove('hidden');}
}
function doLogout(){_currentAdmin=null;window._isAdmin=false;document.getElementById('adminDash').classList.add('hidden');document.getElementById('loginScreen').classList.remove('hidden');document.getElementById('aUser').value='';document.getElementById('aPass').value='';}
function togglePass(){const i=document.getElementById('aPass'),ic=document.getElementById('eyeIco');if(i.type==='password'){i.type='text';ic.className='fa fa-eye-slash';}else{i.type='password';ic.className='fa fa-eye';}}
document.getElementById('aPass')?.addEventListener('keydown',e=>{if(e.key==='Enter')doLogin();});
document.getElementById('aUser')?.addEventListener('keydown',e=>{if(e.key==='Enter')doLogin();});

// ─── SIDEBAR ───
function showTab(name,el){
  document.querySelectorAll('.at').forEach(t=>{t.classList.remove('active');t.classList.add('hidden');});
  const t=document.getElementById('at-'+name);if(t){t.classList.remove('hidden');t.classList.add('active');}
  document.querySelectorAll('.sn').forEach(b=>b.classList.remove('active'));
  if(el)el.classList.add('active');
  const titles={dashboard:'Dashboard',orders:'Orders',products:'Products',categories:'Categories',banners:'Hero Banners',alerts:'Alerts',storeinf:'Store Info',themes:'Themes',settings:'Settings'};
  document.getElementById('pageTitle').textContent=titles[name]||name;
  if(name==='dashboard')loadDash();
  if(name==='orders')loadOrders();
  if(name==='products')loadProds();
  if(name==='categories')loadCats();
  if(name==='banners')loadBans();
  if(name==='alerts')loadAlerts();
  if(name==='storeinf')loadStoreInfFields();
  if(name==='themes')renderThemes();
  if(name==='settings')loadSettingsFields();
}
window.showTab=showTab;
document.addEventListener('click',e=>{
  const sb=document.getElementById('sidebar');
  if(sb?.classList.contains('open')&&!e.target.closest('.sidebar')&&!e.target.closest('.sb-tog'))sb.classList.remove('open');
});

// ─── INIT ───
function initAdmin(){
  db.collection('settings').doc('site').onSnapshot(snap=>{
    _settings=snap.exists?snap.data():{};
    loadDash();
  });
  db.collection('products').orderBy('order','asc').onSnapshot(snap=>{
    _products=snap.empty?window.DEFAULT_PRODS||[]:snap.docs.map(d=>({id:d.id,...d.data()}));
    document.getElementById('stProds').textContent=_products.length;
    if(document.getElementById('at-products')?.classList.contains('active'))renderProdGrid();
  },()=>{_products=window.DEFAULT_PRODS||[];});
  db.collection('categories').orderBy('order','asc').onSnapshot(snap=>{
    _categories=snap.empty?window.DEFAULT_CATS||[]:snap.docs.map(d=>({id:d.id,...d.data()}));
    if(document.getElementById('at-categories')?.classList.contains('active'))renderCatList();
  },()=>{_categories=window.DEFAULT_CATS||[];});
  db.collection('orders').orderBy('timestamp','desc').onSnapshot(snap=>{
    const ords=snap.docs.map(d=>({id:d.id,...d.data()}));
    const pend=ords.filter(o=>o.status==='pending').length;
    document.getElementById('stTotal').textContent=ords.length;
    document.getElementById('stPend').textContent=pend;
    const dot=document.getElementById('pendDot');if(dot)dot.classList.toggle('hidden',pend===0);
    const today=new Date().toDateString();
    const rev=ords.filter(o=>new Date(o.createdAt).toDateString()===today&&!['rejected','cancelled'].includes(o.status)).reduce((s,o)=>s+(o.total||0),0);
    document.getElementById('stRev').textContent=`Rs. ${rev.toLocaleString()}`;
    if(document.getElementById('at-orders')?.classList.contains('active'))renderOrdsTable(ords);
  });
  loadDash();
}

// ─── DASHBOARD ───
function loadDash(){
  db.collection('orders').orderBy('timestamp','desc').limit(6).get().then(snap=>{
    const el=document.getElementById('dashRecentOrders');if(!el)return;
    if(snap.empty){el.innerHTML='<p class="no-data">No orders yet.</p>';return;}
    el.innerHTML=`<table class="ro-tbl"><thead><tr><th>Order ID</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
      <tbody>${snap.docs.map(d=>{const o=d.data();return`<tr><td style="font-family:monospace;font-size:.72rem">${o.orderId}</td><td>${o.userName||'-'}</td><td>Rs. ${(o.total||0).toLocaleString()}</td><td><span class="o-st st-${o.status}">${o.status}</span></td></tr>`;}).join('')}</tbody></table>`;
  }).catch(()=>{document.getElementById('dashRecentOrders').innerHTML='<p class="no-data">Connect Firebase to view orders.</p>';});
}

// ─── ORDERS ───
function loadOrders(){renderOrdsTable();}
function renderOrdsTable(data){
  const el=document.getElementById('ordList');if(!el)return;
  const q=document.getElementById('ordSrch')?.value.toLowerCase()||'';
  const sf=document.getElementById('ordStF')?.value||'';
  const doRender=(ords)=>{
    let list=ords;
    if(q)list=list.filter(o=>o.orderId?.toLowerCase().includes(q)||o.userName?.toLowerCase().includes(q)||o.phone?.includes(q));
    if(sf)list=list.filter(o=>o.status===sf);
    if(!list.length){el.innerHTML='<p class="no-data">No matching orders.</p>';return;}
    el.innerHTML=list.map(o=>`
      <div class="ord-card">
        <div class="ord-hd">
          <div><div class="ord-id">${o.orderId}</div><div class="ord-cu"><i class="fa fa-user" style="color:#999;font-size:.75rem"></i> ${o.userName||'-'} · ${o.phone||'-'}</div></div>
          <span class="o-st st-${o.status}">${o.status}</span>
        </div>
        <div class="ord-items">${(o.items||[]).map(i=>`${i.name} (${i.ql||i.qtyLabel||''} ×${i.count})`).join(' · ')}</div>
        <div style="font-size:.75rem;color:#666;margin-bottom:.5rem"><i class="fa fa-${o.orderType==='cod'?'money-bill-wave':'store'}" style="color:var(--p)"></i> ${o.orderType==='cod'?'Cash on Delivery':'Self Pickup'} · ${o.address||''}</div>
        <div class="ord-ft">
          <span class="ord-tot">Rs. ${(o.total||0).toLocaleString()}</span>
          <span class="ord-meta">${o.createdAt?new Date(o.createdAt).toLocaleString('en-LK',{dateStyle:'medium',timeStyle:'short'}):''}</span>
          <div class="ord-acts">
            ${o.status==='pending'?`<button class="sb sb-acc" onclick="updOrd('${o.id||o.orderId}','accepted')">Accept</button><button class="sb sb-rej" onclick="updOrd('${o.id||o.orderId}','rejected')">Reject</button>`:''}
            ${o.status==='accepted'?`<button class="sb sb-pro" onclick="updOrd('${o.id||o.orderId}','processing')">Processing</button>`:''}
            ${o.status==='processing'?`<button class="sb sb-del" onclick="updOrd('${o.id||o.orderId}','delivered')">Delivered</button>`:''}
          </div>
        </div>
      </div>`).join('');
  };
  if(data){doRender(data);return;}
  db.collection('orders').orderBy('timestamp','desc').get().then(snap=>doRender(snap.docs.map(d=>({id:d.id,...d.data()})))).catch(()=>{el.innerHTML='<p class="no-data">Could not load orders.</p>';});
}
function filterOrders(){renderOrdsTable();}
window.filterOrders=filterOrders;
function updOrd(id,status){db.collection('orders').doc(id).update({status}).then(()=>toast('Order updated!')).catch(e=>toast('Error: '+e.message));}
window.updOrd=updOrd;

// ─── PRODUCTS ───
function loadProds(){
  // Populate cat filter
  const cf=document.getElementById('prodCatF');
  if(cf&&cf.options.length<=1)_categories.forEach(c=>{const o=document.createElement('option');o.value=c.id;o.textContent=c.name;cf.appendChild(o);});
  renderProdGrid();
}
function filterProds(){renderProdGrid();}
window.filterProds=filterProds;

function renderProdGrid(){
  const el=document.getElementById('prodGrid');if(!el)return;
  const q=document.getElementById('prodSrch')?.value.toLowerCase()||'';
  const cat=document.getElementById('prodCatF')?.value||'';
  let prods=[..._products];
  if(q)prods=prods.filter(p=>p.name.toLowerCase().includes(q));
  if(cat)prods=prods.filter(p=>p.category===cat);
  if(!prods.length){el.innerHTML='<p class="no-data" style="grid-column:1/-1">No products. Click "Add Product" to start.</p>';return;}
  el.innerHTML=prods.map(p=>{
    const c=_categories.find(x=>x.id===p.category);
    const dp=p.discount>0?Math.round(p.price*(1-p.discount/100)):p.price;
    return `<div class="pc" id="pcd-${p.id}" draggable="true" ondragstart="dragStart(event,'${p.id}','prod')" ondragover="dragOver(event)" ondrop="dropOn(event,'${p.id}','prod')" ondragend="dragEnd(event)">
      <div class="drag-handle"><i class="fa fa-grip-dots-vertical"></i></div>
      <img src="${p.image||'https://via.placeholder.com/210x135?text=Product'}" class="pc-img2" alt="${p.name}" onerror="this.src='https://via.placeholder.com/210x135?text=No+Image'"/>
      <div class="pc-bd">
        <div class="pc-nm">${p.name}</div>
        <div class="pc-row"><span class="pc-pr">Rs. ${dp.toLocaleString()}/${p.unit}</span><span class="pc-cat">${c?.name||p.category}</span></div>
        <div class="pc-tags">
          ${p.showInDeals?'<span class="tg tg-deal">DEAL</span>':''}
          <span class="tg ${p.inStock?'tg-in':'tg-out'}">${p.inStock?'In Stock':'Out'}</span>
          ${p.discount>0?`<span class="tg tg-disc">${p.discount}% OFF</span>`:''}
        </div>
        <div class="pc-acts">
          <button class="btn-ed" onclick="openProdForm('${p.id}')"><i class="fa fa-pen"></i> Edit</button>
          <button class="btn-dl" onclick="delProd('${p.id}')"><i class="fa fa-trash"></i> Del</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

// ─── DRAG & DROP PRODUCTS ───
function dragStart(e,id,type){_dragSrc=id;_dragType=type;e.currentTarget.classList.add('dragging');}
function dragOver(e){e.preventDefault();e.currentTarget.classList.add('drag-over');}
function dragEnd(e){e.currentTarget.classList.remove('dragging');document.querySelectorAll('.drag-over').forEach(el=>el.classList.remove('drag-over'));}
function dropOn(e,targetId,type){
  e.preventDefault();e.currentTarget.classList.remove('drag-over');
  if(_dragSrc===targetId)return;
  if(type==='prod'){
    const arr=[..._products];
    const si=arr.findIndex(p=>p.id===_dragSrc),ti=arr.findIndex(p=>p.id===targetId);
    if(si<0||ti<0)return;
    const [moved]=arr.splice(si,1);arr.splice(ti,0,moved);
    arr.forEach((p,i)=>{p.order=i+1;db.collection('products').doc(p.id).update({order:i+1}).catch(()=>{});});
    _products=arr;renderProdGrid();toast('Products reordered!');
  }else if(type==='cat'){
    const arr=[..._categories];
    const si=arr.findIndex(c=>c.id===_dragSrc),ti=arr.findIndex(c=>c.id===targetId);
    if(si<0||ti<0)return;
    const [moved]=arr.splice(si,1);arr.splice(ti,0,moved);
    arr.forEach((c,i)=>{c.order=i+1;db.collection('categories').doc(c.id).update({order:i+1}).catch(()=>{});});
    _categories=arr;renderCatList();toast('Categories reordered!');
  }
}
window.dragStart=dragStart;window.dragOver=dragOver;window.dragEnd=dragEnd;window.dropOn=dropOn;

// ─── PRODUCT FORM ───
function openProdForm(pid){
  document.getElementById('pf-c').innerHTML=_categories.map(c=>`<option value="${c.id}">${c.name}</option>`).join('');
  document.getElementById('prodMTitle').innerHTML=pid?'<i class="fa fa-pen"></i> Edit Product':'<i class="fa fa-box"></i> Add Product';
  document.getElementById('pf-id').value=pid||'';
  if(pid){
    const p=_products.find(x=>x.id===pid);
    if(p){document.getElementById('pf-n').value=p.name||'';document.getElementById('pf-c').value=p.category||'';document.getElementById('pf-pr').value=p.price||'';document.getElementById('pf-u').value=p.unit||'Kg';document.getElementById('pf-d').value=p.discount||0;document.getElementById('pf-img').value=p.image||'';document.getElementById('pf-s').checked=p.inStock!==false;document.getElementById('pf-deals').checked=!!p.showInDeals;}
  }else{['pf-n','pf-pr','pf-img'].forEach(id=>document.getElementById(id).value='');document.getElementById('pf-d').value='0';document.getElementById('pf-s').checked=true;document.getElementById('pf-deals').checked=false;}
  document.getElementById('prodModal').classList.remove('hidden');
}
function closeProdForm(){document.getElementById('prodModal').classList.add('hidden');}
window.openProdForm=openProdForm;window.closeProdForm=closeProdForm;
async function saveProd(){
  const id=document.getElementById('pf-id').value;
  const name=document.getElementById('pf-n').value.trim();
  const category=document.getElementById('pf-c').value;
  const price=parseFloat(document.getElementById('pf-pr').value);
  const unit=document.getElementById('pf-u').value;
  const discount=parseFloat(document.getElementById('pf-d').value)||0;
  const image=document.getElementById('pf-img').value.trim();
  const inStock=document.getElementById('pf-s').checked;
  const showInDeals=document.getElementById('pf-deals').checked;
  if(!name)return alert('Enter product name');if(!price||isNaN(price))return alert('Enter valid price');
  const maxOrd=_products.length?Math.max(..._products.map(p=>p.order||0)):0;
  const prod={name,category,price,unit,discount,image:image||`https://via.placeholder.com/300x200?text=${encodeURIComponent(name)}`,inStock,showInDeals,updatedAt:new Date().toISOString()};
  try{
    if(id){await db.collection('products').doc(id).set(prod,{merge:true});}
    else{await db.collection('products').add({...prod,order:maxOrd+1,createdAt:new Date().toISOString()});}
    closeProdForm();toast(id?'Product updated!':'Product added!');
  }catch(e){toast('Error: '+e.message);}
}
window.saveProd=saveProd;
function delProd(pid){
  if(!confirm('Delete this product?'))return;
  db.collection('products').doc(pid).delete().then(()=>toast('Product deleted!')).catch(e=>toast('Error: '+e.message));
}
window.delProd=delProd;
async function uploadProdMedia(input){
  const file=input.files[0];if(!file)return;
  toast('Uploading to Cloudinary...');
  try{const url=await cloudinaryUpload(file);document.getElementById('pf-img').value=url;toast('Media uploaded!');}
  catch(e){toast('Upload failed: '+e.message);}
}
window.uploadProdMedia=uploadProdMedia;

// ─── CATEGORIES ───
function loadCats(){renderCatList();}
const PRESET_ICONS=['fa-carrot','fa-apple-whole','fa-drumstick-bite','fa-fish','fa-bread-slice','fa-bottle-droplet','fa-mug-hot','fa-snowflake','fa-house','fa-pump-soap','fa-baby','fa-cookie-bite','fa-bag-shopping','fa-wheat-awn','fa-pepper-hot','fa-fire-burner','fa-soap','fa-paw','fa-ice-cream','fa-cheese','fa-egg','fa-lemon','fa-jar','fa-boxes-stacked','fa-tag','fa-star','fa-heart','fa-leaf','fa-seedling','fa-bowl-food'];
function renderCatList(){
  const el=document.getElementById('catList');if(!el)return;
  if(!_categories.length){el.innerHTML='<p class="no-data">No categories. Add one!</p>';return;}
  el.innerHTML=_categories.map(c=>`
    <div class="cat-row" id="ccd-${c.id}" draggable="true" ondragstart="dragStart(event,'${c.id}','cat')" ondragover="dragOver(event)" ondrop="dropOn(event,'${c.id}','cat')" ondragend="dragEnd(event)">
      <i class="fa fa-grip-dots-vertical drag-h"></i>
      <div class="cat-ico2"><i class="fa ${c.icon||'fa-tag'}"></i></div>
      <div class="cat-info"><div class="cat-nm">${c.name}</div><div class="cat-id">ID: ${c.id} · Order: ${c.order||'-'}</div></div>
      <div class="cat-acts">
        <button class="btn-ed" onclick="openCatForm('${c.id}')"><i class="fa fa-pen"></i> Edit</button>
        <button class="btn-dl" onclick="delCat('${c.id}')"><i class="fa fa-trash"></i></button>
      </div>
    </div>`).join('');
}
function openCatForm(cid){
  document.getElementById('catMTitle').innerHTML=cid?'<i class="fa fa-pen"></i> Edit Category':'<i class="fa fa-plus"></i> Add Category';
  document.getElementById('cf-id').value=cid||'';
  if(cid){const c=_categories.find(x=>x.id===cid);if(c){document.getElementById('cf-n').value=c.name;document.getElementById('cf-ico').value=c.icon||'';document.getElementById('cf-ord').value=c.order||'';previewIcon();}}
  else{['cf-n','cf-ico','cf-ord'].forEach(id=>document.getElementById(id).value='');document.getElementById('icoPrev').innerHTML='<i class="fa fa-tag fa-2x" style="color:var(--p)"></i>';}
  // Build icon picker
  const picker=document.getElementById('iconPicker');
  picker.innerHTML=PRESET_ICONS.map(ico=>`<button class="ico-btn" title="${ico}" onclick="pickIcon('${ico}')"><i class="fa ${ico}"></i></button>`).join('');
  document.getElementById('catModal').classList.remove('hidden');
}
function closeCatForm(){document.getElementById('catModal').classList.add('hidden');}
function previewIcon(){const ico=document.getElementById('cf-ico')?.value.trim();const p=document.getElementById('icoPrev');if(p&&ico)p.innerHTML=`<i class="fa ${ico} fa-2x" style="color:var(--p)"></i>`;}
function pickIcon(ico){document.getElementById('cf-ico').value=ico;previewIcon();document.querySelectorAll('.ico-btn').forEach(b=>{b.classList.toggle('sel',b.title===ico);});}
window.openCatForm=openCatForm;window.closeCatForm=closeCatForm;window.previewIcon=previewIcon;window.pickIcon=pickIcon;
async function saveCat(){
  const id=document.getElementById('cf-id').value;
  const name=document.getElementById('cf-n').value.trim();
  const icon=document.getElementById('cf-ico').value.trim();
  const order=parseInt(document.getElementById('cf-ord').value)||(_categories.length+1);
  if(!name)return alert('Enter category name');if(!icon)return alert('Select or enter an icon');
  const catId=id||(name.toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,''));
  const data={name,icon,order,updatedAt:new Date().toISOString()};
  try{await db.collection('categories').doc(catId).set(data,{merge:true});closeCatForm();toast(id?'Category updated!':'Category added!');}
  catch(e){toast('Error: '+e.message);}
}
window.saveCat=saveCat;
function delCat(cid){if(!confirm('Delete this category?'))return;db.collection('categories').doc(cid).delete().then(()=>toast('Category deleted!')).catch(e=>toast('Error: '+e.message));}
window.delCat=delCat;

// ─── BANNERS ───
function loadBans(){
  const el=document.getElementById('banList');if(!el)return;
  db.collection('slides').orderBy('order','asc').get().then(snap=>{
    if(snap.empty){el.innerHTML='<p class="no-data">No banners yet. Add one!</p>';return;}
    el.innerHTML=snap.docs.map(doc=>{const s=doc.data();return`
      <div class="al-item" style="flex-direction:column;gap:.6rem">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;width:100%;flex-wrap:wrap;gap:.5rem">
          <div><div style="font-weight:700;font-size:.9rem;color:var(--te)">${s.headline||'No headline'}</div><div style="font-size:.75rem;color:var(--mu);margin-top:.2rem">${s.subtitle||''} · Order: ${s.order||'-'}</div></div>
          <div class="al-acts"><button class="btn-ed" onclick="openBanForm('${doc.id}')"><i class="fa fa-pen"></i></button><button class="btn-dl" onclick="delBan('${doc.id}')"><i class="fa fa-trash"></i></button></div>
        </div>
        <div style="height:32px;border-radius:6px;background:${s.bg||'#1b5e20'}"></div>
      </div>`;}).join('');
  }).catch(()=>{el.innerHTML='<p class="no-data">Connect Firebase to manage banners.</p>';});
}
function openBanForm(bid){
  document.getElementById('banMTitle').innerHTML=bid?'<i class="fa fa-pen"></i> Edit Banner':'<i class="fa fa-image"></i> Add Banner';
  document.getElementById('bf-id').value=bid||'';
  if(bid){db.collection('slides').doc(bid).get().then(doc=>{if(!doc.exists)return;const s=doc.data();document.getElementById('bf-ey').value=s.eyebrow||'';document.getElementById('bf-hl').value=s.headline||'';document.getElementById('bf-sub').value=s.subtitle||'';document.getElementById('bf-b1t').value=s.btn1Text||'';document.getElementById('bf-b1l').value=s.btn1Link||'items';document.getElementById('bf-b2t').value=s.btn2Text||'';document.getElementById('bf-b2l').value=s.btn2Link||'deals';document.getElementById('bf-bg').value=s.bg||'';document.getElementById('bf-ord').value=s.order||'';updateBgPrev();});}
  else{['bf-ey','bf-hl','bf-sub','bf-b1t','bf-b2t','bf-bg','bf-ord'].forEach(id=>document.getElementById(id).value='');}
  document.getElementById('banModal').classList.remove('hidden');
}
function closeBanForm(){document.getElementById('banModal').classList.add('hidden');}
function updateBgPrev(){const v=document.getElementById('bf-bg').value;const p=document.getElementById('bf-bgPrev');if(p&&v)p.style.background=v;}
document.getElementById('bf-bg')?.addEventListener('input',updateBgPrev);
window.openBanForm=openBanForm;window.closeBanForm=closeBanForm;
async function saveBan(){
  const id=document.getElementById('bf-id').value;
  const data={eyebrow:document.getElementById('bf-ey').value.trim(),headline:document.getElementById('bf-hl').value.trim(),subtitle:document.getElementById('bf-sub').value.trim(),btn1Text:document.getElementById('bf-b1t').value.trim(),btn1Link:document.getElementById('bf-b1l').value,btn2Text:document.getElementById('bf-b2t').value.trim(),btn2Link:document.getElementById('bf-b2l').value,bg:document.getElementById('bf-bg').value.trim()||'linear-gradient(135deg,#1b5e20,#43a047)',order:parseInt(document.getElementById('bf-ord').value)||99};
  if(!data.headline)return alert('Enter headline');
  try{if(id)await db.collection('slides').doc(id).set(data,{merge:true});else await db.collection('slides').add(data);closeBanForm();loadBans();toast('Banner saved!');}
  catch(e){toast('Error: '+e.message);}
}
window.saveBan=saveBan;
function delBan(bid){if(!confirm('Delete?'))return;db.collection('slides').doc(bid).delete().then(()=>{loadBans();toast('Banner deleted!');}).catch(e=>toast('Error'));}
window.delBan=delBan;

// ─── ALERTS ───
function loadAlerts(){
  const el=document.getElementById('alertList');if(!el)return;
  db.collection('alerts').orderBy('createdAt','desc').get().then(snap=>{
    if(snap.empty){el.innerHTML='<p class="no-data">No alerts yet.</p>';return;}
    el.innerHTML=snap.docs.map(doc=>{const a=doc.data();return`
      <div class="al-item">
        <div><span class="al-active ${a.active?'al-on':'al-off'}">${a.active?'● Active':'○ Inactive'}</span><p>${a.message}</p></div>
        <div class="al-acts">
          <button class="btn-sm" onclick="togAlert('${doc.id}',${!a.active})">${a.active?'Deactivate':'Activate'}</button>
          <button class="btn-ed" onclick="openAlertForm('${doc.id}',\`${a.message.replace(/`/g,"'")}\`,${a.active})"><i class="fa fa-pen"></i></button>
          <button class="btn-dl" onclick="delAlert('${doc.id}')"><i class="fa fa-trash"></i></button>
        </div>
      </div>`;}).join('');
  }).catch(()=>{el.innerHTML='<p class="no-data">Connect Firebase to manage alerts.</p>';});
}
function openAlertForm(aid,msg,active){document.getElementById('alf-id').value=aid||'';document.getElementById('alf-msg').value=msg||'';document.getElementById('alf-act').value=active===undefined?'true':String(active);document.getElementById('alertModal').classList.remove('hidden');}
function closeAlertForm(){document.getElementById('alertModal').classList.add('hidden');}
window.openAlertForm=openAlertForm;window.closeAlertForm=closeAlertForm;
async function saveAlert(){
  const id=document.getElementById('alf-id').value;
  const msg=document.getElementById('alf-msg').value.trim();
  const active=document.getElementById('alf-act').value==='true';
  if(!msg)return alert('Enter message');
  const data={message:msg,active,createdAt:new Date().toISOString()};
  try{if(id)await db.collection('alerts').doc(id).set(data,{merge:true});else await db.collection('alerts').add(data);closeAlertForm();loadAlerts();toast('Alert saved!');}
  catch(e){toast('Error: '+e.message);}
}
window.saveAlert=saveAlert;
function togAlert(id,val){db.collection('alerts').doc(id).update({active:val}).then(()=>{loadAlerts();toast(val?'Alert activated!':'Deactivated!');});}
window.togAlert=togAlert;
function delAlert(id){if(!confirm('Delete?'))return;db.collection('alerts').doc(id).delete().then(()=>{loadAlerts();toast('Alert deleted!');});}
window.delAlert=delAlert;

// ─── STORE INFO ───
function loadStoreInfFields(){
  const s=_settings;
  const map={'si-wd':s.hours?.weekday,'si-sat':s.hours?.saturday,'si-sun':s.hours?.sunday,'si-hol':s.hours?.holiday,'si-addr':s.address,'si-ph':s.phone,'si-em':s.email,'si-fb':s.facebook,'si-ig':s.instagram,'si-sit':s.storeInfoTitle,'si-dst':s.dsTitle,'si-dss':s.dsSub,'si-dsb':s.dsBtn,'si-df':s.deliveryFee};
  Object.entries(map).forEach(([id,val])=>{const el=document.getElementById(id);if(el&&val!==undefined)el.value=val;});
}

// ─── SETTINGS ───
function loadSettingsFields(){
  const s=_settings;
  const map={'set-sn':s.storeName,'set-st':s.storeTag,'set-lu':s.logoUrl,'set-wa':s.whatsapp,'set-mt':s.maintTitle,'set-ms':s.maintMsg};
  Object.entries(map).forEach(([id,val])=>{const el=document.getElementById(id);if(el&&val!==undefined)el.value=val;});
  const wae=document.getElementById('set-wae');if(wae)wae.checked=s.whatsappEnabled!==false;
  const mm=document.getElementById('set-mm');if(mm)mm.checked=!!s.maintenanceMode;
  renderAdminAccList();
}
function renderAdminAccList(){
  const el=document.getElementById('adminAccList');if(!el)return;
  el.innerHTML=ADMINS.map((a,i)=>`<div class="aa-row"><span><i class="fa fa-user" style="color:var(--mu);margin-right:.5rem"></i>${a.username}<span class="aa-role">${a.role}</span></span>${i>0?`<button class="btn-dl" style="padding:.3rem .6rem;border-radius:6px" onclick="rmAdmin(${i})"><i class="fa fa-trash"></i></button>`:'<span style="font-size:.72rem;color:var(--mu)">Default</span>'}</div>`).join('');
}
function rmAdmin(i){if(!confirm('Remove?'))return;ADMINS.splice(i,1);db.collection('adminAccounts').get().then(snap=>{snap.docs.forEach(d=>d.ref.delete());ADMINS.forEach(a=>db.collection('adminAccounts').add(a));}).catch(()=>{});renderAdminAccList();toast('Admin removed!');}
window.rmAdmin=rmAdmin;
function openAddAdmin(){document.getElementById('addAdminModal').classList.remove('hidden');}
function closeAddAdmin(){document.getElementById('addAdminModal').classList.add('hidden');}
window.openAddAdmin=openAddAdmin;window.closeAddAdmin=closeAddAdmin;
async function addAdmin(){
  const u=document.getElementById('na-u').value.trim(),p=document.getElementById('na-p').value,r=document.getElementById('na-r').value;
  if(!u||!p)return alert('Enter username and password');
  if(ADMINS.find(a=>a.username===u))return alert('Username already exists');
  const acc={username:u,password:p,role:r,createdAt:new Date().toISOString()};
  ADMINS.push(acc);try{await db.collection('adminAccounts').add(acc);}catch(e){}
  closeAddAdmin();renderAdminAccList();toast('Admin added!');
}
window.addAdmin=addAdmin;
async function uploadLogo(input){
  const file=input.files[0];if(!file)return;toast('Uploading logo...');
  try{const url=await cloudinaryUpload(file);document.getElementById('set-lu').value=url;toast('Logo uploaded!');}
  catch(e){toast('Upload failed: '+e.message);}
}
window.uploadLogo=uploadLogo;

// ─── THEMES ───
const THEMES=[{id:'default',name:'Forest Green',c:['#1b5e20','#43a047','#e44d26']},{id:'blue',name:'Blue Gradient',c:['#0d47a1','#1976d2','#ff6f00']},{id:'purple',name:'Purple',c:['#4a148c','#7b1fa2','#e91e63']},{id:'emerald',name:'Emerald',c:['#004d40','#00897b','#ff5722']},{id:'orange',name:'Orange',c:['#bf360c','#e64a19','#1565c0']},{id:'dark',name:'Dark Premium',c:['#0f172a','#1e293b','#90caf9']},{id:'luxury',name:'Luxury Black',c:['#0a0a0a','#111','#c9a84c']},{id:'minimal',name:'Minimal White',c:['#fff','#f5f5f5','#000']},{id:'glass',name:'Modern Glass',c:['#0ea5e9','#38bdf8','#f43f5e']},{id:'rosegold',name:'Rose Gold',c:['#b76e79','#c27d88','#e91e63']},{id:'midnight',name:'Midnight Blue',c:['#1a237e','#3949ab','#ff6d00']},{id:'forest',name:'Forest',c:['#1b4332','#40916c','#e9c46a']},{id:'ocean',name:'Ocean',c:['#006994','#00a3dc','#ff5252']},{id:'sunset',name:'Sunset',c:['#6d1b7b','#ab47bc','#ff6f00']},{id:'crimson',name:'Crimson',c:['#7b0d1e','#c21c35','#1565c0']},{id:'teal',name:'Teal',c:['#00695c','#009688','#ff6e40']},{id:'indigo',name:'Indigo',c:['#1a237e','#3f51b5','#ff4081']},{id:'amber',name:'Amber',c:['#e65100','#fb8c00','#1565c0']},{id:'slate',name:'Slate',c:['#37474f','#546e7a','#ef5350']},{id:'royal',name:'Royal Purple',c:['#4a148c','#5e35b1','#ff6f00']}];
function renderThemes(){
  const curT=_settings.theme||'default',isDark=!!_settings.darkMode;
  const g=document.getElementById('thmGrid');if(!g)return;
  g.innerHTML=THEMES.map(t=>`<div class="thm-card${curT===t.id?' cur':''}" onclick="applyTheme('${t.id}')"><div class="thm-sw" style="background:linear-gradient(135deg,${t.c[0]},${t.c[1]},${t.c[2]})"></div><div class="thm-lb">${t.name}${curT===t.id?' ✓':''}</div></div>`).join('');
  const cn=document.getElementById('curThmNm');if(cn)cn.textContent='Current: '+(THEMES.find(t=>t.id===curT)?.name||curT);
  const cm=document.getElementById('curMode');if(cm)cm.textContent=isDark?'Dark':'Light';
  const mi=document.getElementById('admModeIco');if(mi)mi.className=isDark?'fa fa-sun':'fa fa-moon';
}
function applyTheme(id){db.collection('settings').doc('site').set({theme:id},{merge:true}).then(()=>{_settings.theme=id;renderThemes();toast('Theme applied! Customers see changes instantly.');}).catch(e=>toast('Error: '+e.message));}
window.applyTheme=applyTheme;
function adminToggleMode(){const next=!_settings.darkMode;db.collection('settings').doc('site').set({darkMode:next},{merge:true}).then(()=>{_settings.darkMode=next;renderThemes();toast((next?'Dark':'Light')+' mode applied!');}).catch(e=>toast('Error'));}
window.adminToggleMode=adminToggleMode;

// ─── SAVE ALL ───
async function saveAll(){
  toast('Saving all changes...');
  const hours={weekday:document.getElementById('si-wd')?.value||'',saturday:document.getElementById('si-sat')?.value||'',sunday:document.getElementById('si-sun')?.value||'',holiday:document.getElementById('si-hol')?.value||''};
  const data={hours,address:document.getElementById('si-addr')?.value||'',phone:document.getElementById('si-ph')?.value||'',email:document.getElementById('si-em')?.value||'',facebook:document.getElementById('si-fb')?.value||'',instagram:document.getElementById('si-ig')?.value||'',storeInfoTitle:document.getElementById('si-sit')?.value||'',dsTitle:document.getElementById('si-dst')?.value||'',dsSub:document.getElementById('si-dss')?.value||'',dsBtn:document.getElementById('si-dsb')?.value||'',deliveryFee:parseFloat(document.getElementById('si-df')?.value)||200,storeName:document.getElementById('set-sn')?.value||'',storeTag:document.getElementById('set-st')?.value||'',logoUrl:document.getElementById('set-lu')?.value||'',whatsapp:document.getElementById('set-wa')?.value||'',whatsappEnabled:document.getElementById('set-wae')?.checked!==false,maintenanceMode:!!document.getElementById('set-mm')?.checked,maintTitle:document.getElementById('set-mt')?.value||'',maintMsg:document.getElementById('set-ms')?.value||''};
  // Remove empty strings to avoid overwriting with blank
  Object.keys(data).forEach(k=>{if(data[k]===''||data[k]===undefined)delete data[k];});
  try{await db.collection('settings').doc('site').set(data,{merge:true});toast('✓ All changes saved! Customer UI updates in real time.');}
  catch(e){toast('Error saving: '+e.message);}
}
window.saveAll=saveAll;

// ─── TOAST ───
function toast(msg,dur=3000){const t=document.getElementById('toast');if(!t)return;t.textContent=msg;t.classList.remove('hidden');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.add('hidden'),dur);}
window.toast=toast;
