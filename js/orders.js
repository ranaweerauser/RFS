// ══ ORDERS.JS ══
function genOID(){const L=()=>'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random()*26)];const N=()=>Math.floor(Math.random()*10);return `RFS-ID-${Array(8).fill(0).map(L).join('')}-${Array(9).fill(0).map(N).join('')}`;}
async function placeOrder(){
  const name=document.getElementById('coName')?.value.trim();
  const phone=document.getElementById('coPhone')?.value.trim();
  const addr=document.getElementById('coAddr')?.value.trim();
  if(!name)return alert('Please enter your name');
  if(!phone)return alert('Please enter phone number');
  if(_oType==='cod'&&!addr)return alert('Please enter delivery address');
  if(!window._currentUser)return alert('Please sign in first');
  const cart=getCart();if(!cart.length)return alert('Cart is empty');
  const sub=cart.reduce((s,i)=>s+i.lineTotal,0);
  const del=(_oType==='cod')?(APP.settings?.deliveryFee||200):0;
  const total=sub+del;
  const oid=genOID();
  const now=new Date();
  const order={orderId:oid,userId:window._currentUser.uid,userEmail:window._currentUser.email,userName:name,phone,address:_oType==='pickup'?'Self Pickup':addr,orderType:_oType,items:[...cart],subtotal:sub,delivery:del,total,status:'pending',createdAt:now.toISOString(),timestamp:now.getTime(),expiresAt:new Date(now.getTime()+7*24*60*60*1000).toISOString()};
  const btn=document.getElementById('placeOrderBtn');
  if(btn){btn.disabled=true;btn.innerHTML='<i class="fa fa-spinner fa-spin"></i> Placing...';}
  try{await db.collection('orders').doc(oid).set(order);}
  catch(e){const lo=JSON.parse(localStorage.getItem('rfs_orders')||'[]');lo.unshift(order);localStorage.setItem('rfs_orders',JSON.stringify(lo));}
  sendWA(order);clearCart();
  document.getElementById('checkoutModal').classList.add('hidden');
  document.getElementById('sucOid').textContent=oid;
  document.getElementById('successModal').classList.remove('hidden');
  playSuccessSound();
  if(btn){btn.disabled=false;btn.innerHTML='<i class="fa fa-check"></i> Place Order';}
}
window.placeOrder=placeOrder;
function sendWA(o){
  const s=APP.settings||{};if(s.whatsappEnabled===false)return;
  const num=s.whatsapp||'94771234567';
  const msg=encodeURIComponent(`🛒 *Ranaweera Family Super – New Order!*\n\n👤 *Customer:* ${o.userName}\n📞 *Phone:* ${o.phone}\n🆔 *Order ID:* ${o.orderId}\n\n📦 *Items:*\n${o.items.map(i=>`  • ${i.name} (${i.ql} ×${i.count}) – Rs. ${i.lineTotal.toLocaleString()}`).join('\n')}\n\n💰 *Total:* Rs. ${o.total.toLocaleString()}\n🚚 *Method:* ${o.orderType==='cod'?'Cash on Delivery':'Self Pickup'}\n📍 *Address:* ${o.address}\n🕒 *Time:* ${new Date(o.createdAt).toLocaleString('en-LK')}`);
  window.open(`https://wa.me/${num}?text=${msg}`,'_blank');
}
function renderOrders(){
  const user=window._currentUser;
  const wall=document.getElementById('ordersWall'),list=document.getElementById('ordersList'),empty=document.getElementById('ordersEmpty');
  if(!user){wall?.classList.remove('hidden');if(list)list.innerHTML='';empty?.classList.add('hidden');return;}
  wall?.classList.add('hidden');
  db.collection('orders').where('userId','==',user.uid).orderBy('timestamp','desc').get()
    .then(snap=>{
      let orders=snap.docs.map(d=>({id:d.id,...d.data()}));
      if(!orders.length){const lo=JSON.parse(localStorage.getItem('rfs_orders')||'[]');orders=lo.filter(o=>o.userId===user.uid);}
      orders=orders.filter(o=>(Date.now()-o.timestamp)<7*24*60*60*1000);
      if(!orders.length){if(list)list.innerHTML='';empty?.classList.remove('hidden');return;}
      empty?.classList.add('hidden');
      list.innerHTML=orders.map(o=>{
        const canCnl=o.status==='pending'&&(Date.now()-o.timestamp)<15*60*1000;
        const rem=Math.max(0,15*60-Math.floor((Date.now()-o.timestamp)/1000));
        const mm=Math.floor(rem/60),ss=rem%60;
        const dt=new Date(o.createdAt).toLocaleString('en-LK',{dateStyle:'medium',timeStyle:'short'});
        return `<div class="oc-card">
          <div class="oc-hd">
            <div><div class="oc-id">${o.orderId}</div><div class="oc-dt">${dt}</div></div>
            <span class="o-st st-${o.status}">${o.status.charAt(0).toUpperCase()+o.status.slice(1)}</span>
          </div>
          <div class="oc-items">${(o.items||[]).map(i=>`${i.name} (${i.ql}×${i.count})`).join(' · ')}</div>
          <div class="oc-ft">
            <span class="oc-total">Rs. ${o.total.toLocaleString()}</span>
            <span class="oc-type"><i class="fa fa-${o.orderType==='cod'?'money-bill-wave':'store'}"></i> ${o.orderType==='cod'?'Cash on Delivery':'Self Pickup'}</span>
            ${canCnl?`<div class="cnl-wrap"><button class="btn-cnl" onclick="cancelOrder('${o.orderId}')"><i class="fa fa-xmark"></i> Cancel</button><span class="cnl-timer">${mm}:${String(ss).padStart(2,'0')}</span></div>`:''}
          </div>
        </div>`;
      }).join('');
      if(list.querySelector('.cnl-timer')) setTimeout(renderOrders,1000);
    })
    .catch(()=>{
      const lo=JSON.parse(localStorage.getItem('rfs_orders')||'[]');
      const mine=lo.filter(o=>o.userId===user.uid&&(Date.now()-o.timestamp)<7*24*60*60*1000);
      if(!mine.length){if(list)list.innerHTML='';empty?.classList.remove('hidden');return;}
      empty?.classList.add('hidden');
      list.innerHTML=mine.map(o=>`<div class="oc-card"><div class="oc-hd"><div class="oc-id">${o.orderId}</div><span class="o-st st-${o.status}">${o.status}</span></div><div class="oc-items">${(o.items||[]).map(i=>i.name).join(', ')}</div><div class="oc-ft"><span class="oc-total">Rs. ${o.total.toLocaleString()}</span></div></div>`).join('');
    });
}
window.renderOrders=renderOrders;
function cancelOrder(oid){
  if(!confirm('Cancel this order?'))return;
  db.collection('orders').doc(oid).update({status:'cancelled'}).then(()=>renderOrders()).catch(()=>{
    const lo=JSON.parse(localStorage.getItem('rfs_orders')||'[]');
    const idx=lo.findIndex(o=>o.orderId===oid);if(idx>-1){lo[idx].status='cancelled';localStorage.setItem('rfs_orders',JSON.stringify(lo));}
    renderOrders();
  });
  const s=APP.settings||{};if(s.whatsappEnabled!==false){const num=s.whatsapp||'94771234567';window.open(`https://wa.me/${num}?text=${encodeURIComponent(`❌ Order Cancelled: ${oid}`)}`,'_blank');}
}
window.cancelOrder=cancelOrder;
function playSuccessSound(){
  try{const ac=new AudioContext();[[523,.0],[659,.15],[784,.3],[1047,.5]].forEach(([f,t])=>{const o=ac.createOscillator(),g=ac.createGain();o.connect(g);g.connect(ac.destination);o.frequency.value=f;g.gain.setValueAtTime(.25,ac.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t+.3);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+.4);});}catch(e){}}
