// ══ CART.JS ══
let _cart = JSON.parse(localStorage.getItem('rfs_cart')||'[]');
function getCart(){return _cart;}
function saveCart(){localStorage.setItem('rfs_cart',JSON.stringify(_cart));updateBadge();}
function updateBadge(){
  const n=_cart.reduce((s,i)=>s+i.count,0);
  ['cartBadge','cartNavBadge'].forEach(id=>{const e=document.getElementById(id);if(e)e.textContent=n;});
}
function addToCart(pid){const p=APP.products.find(x=>x.id===pid);if(!p)return;const{val,label}=getSelQty(pid,'card');addToCartQty(pid,val,label);}
function addToCartQty(pid,val,label){
  const p=APP.products.find(x=>x.id===pid);if(!p)return;
  const price=calcPrice(p.price,p.unit,val,p.discount);
  const key=`${pid}_${val}`;
  const ex=_cart.find(i=>i.key===key);
  if(ex){ex.count++;ex.lineTotal=ex.price*ex.count;}
  else _cart.push({key,pid,name:p.name,image:p.image,unit:p.unit,qv:val,ql:label,price,count:1,lineTotal:price});
  saveCart();showToast();highlightCard(pid);
}
window.addToCart=addToCart;window.addToCartQty=addToCartQty;window.getCart=getCart;
function highlightCard(pid){
  const card=document.getElementById(`pc-${pid}`),btn=document.getElementById(`atc-${pid}`);
  if(card){card.classList.add('in-cart');setTimeout(()=>card.classList.remove('in-cart'),2000);}
  if(btn){btn.innerHTML='<i class="fa fa-check"></i> Added!';btn.classList.add('added');setTimeout(()=>{btn.innerHTML='<i class="fa fa-plus"></i> Add to Cart';btn.classList.remove('added');},1800);}
}
function showToast(){
  const t=document.getElementById('cartToast');if(!t)return;
  t.classList.remove('hidden');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.add('hidden'),2200);
}
function renderCart(){
  const list=document.getElementById('cartList'),sumBox=document.getElementById('cartSumBox'),empty=document.getElementById('cartEmpty');
  if(!list)return;
  if(!_cart.length){list.innerHTML='';sumBox?.classList.add('hidden');empty?.classList.remove('hidden');return;}
  empty?.classList.add('hidden');sumBox?.classList.remove('hidden');
  list.innerHTML=_cart.map((item,i)=>`
    <div class="ci-card reveal">
      <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/70'"/>
      <div class="ci-info">
        <div class="ci-name">${item.name}</div>
        <div class="ci-meta">${item.ql} · Rs. ${item.price.toLocaleString()} each</div>
        <div class="ci-qty">
          <button class="cq-btn" onclick="chgCart(${i},-1)"><i class="fa fa-minus"></i></button>
          <span>${item.count}</span>
          <button class="cq-btn" onclick="chgCart(${i},1)"><i class="fa fa-plus"></i></button>
          <span class="ci-total">Rs. ${item.lineTotal.toLocaleString()}</span>
        </div>
      </div>
      <button class="ci-del" onclick="rmCart(${i})"><i class="fa fa-trash"></i></button>
    </div>`).join('');
  const sub=_cart.reduce((s,i)=>s+i.lineTotal,0);
  const del=APP.settings?.deliveryFee||200;
  document.getElementById('csSub').textContent=`Rs. ${sub.toLocaleString()}`;
  document.getElementById('csDel').textContent=`Rs. ${del.toLocaleString()}`;
  document.getElementById('csTotal').textContent=`Rs. ${(sub+del).toLocaleString()}`;
  initReveal();
}
window.renderCart=renderCart;
function chgCart(i,d){_cart[i].count+=d;_cart[i].lineTotal=_cart[i].price*_cart[i].count;if(_cart[i].count<=0)_cart.splice(i,1);saveCart();renderCart();}
function rmCart(i){_cart.splice(i,1);saveCart();renderCart();}
function clearCart(){_cart=[];saveCart();}
window.chgCart=chgCart;window.rmCart=rmCart;window.clearCart=clearCart;
updateBadge();
