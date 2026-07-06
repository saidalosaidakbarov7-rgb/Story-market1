/* ==========================================================================
   CART — localStorage asosida, backend to'lovsiz (buyurtma WhatsApp/Telegram
   orqali tasdiqlanadi).
   ========================================================================== */

const CART_KEY = "sm_cart";

const Cart = {
  get(){
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  },
  save(items){
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    Cart.updateBadge();
    document.dispatchEvent(new CustomEvent("cartchange"));
  },
  add(product, qty=1){
    const items = Cart.get();
    const existing = items.find(i=>i.id===product.id);
    if(existing){
      existing.qty += qty;
    }else{
      items.push({
        id: product.id, sku: product.sku,
        name: product.name, price: product.price,
        unit: product.unit, img: product.img || "",
        qty: qty
      });
    }
    Cart.save(items);
  },
  setQty(id, qty){
    let items = Cart.get();
    if(qty <= 0){
      items = items.filter(i=>i.id!==id);
    }else{
      const it = items.find(i=>i.id===id);
      if(it) it.qty = qty;
    }
    Cart.save(items);
  },
  remove(id){
    const items = Cart.get().filter(i=>i.id!==id);
    Cart.save(items);
  },
  clear(){
    Cart.save([]);
  },
  total(){
    return Cart.get().reduce((sum,i)=>sum + i.price*i.qty, 0);
  },
  count(){
    return Cart.get().reduce((sum,i)=>sum + i.qty, 0);
  },
  updateBadge(){
    document.querySelectorAll(".cart-count").forEach(el=>{
      el.textContent = Cart.count();
    });
  }
};

function formatPrice(n){
  return new Intl.NumberFormat("ru-RU").format(Math.round(n)) + " so'm";
}

function showToast(msg){
  document.querySelectorAll(".toast").forEach(t=>t.remove());
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(()=>el.remove(), 2600);
}

/* ---- Cart drawer rendering (shared across pages) ---- */
function renderCartDrawer(){
  const wrap = document.getElementById("cartItems");
  const footWrap = document.getElementById("cartFoot");
  if(!wrap) return;
  const items = Cart.get();
  if(items.length === 0){
    wrap.innerHTML = `<div class="cart-empty">
        <p style="font-family:var(--font-display);font-size:20px;text-transform:uppercase;color:var(--charcoal);">${t('cart_empty_title')}</p>
        <p>${t('cart_empty_text')}</p>
      </div>`;
    if(footWrap) footWrap.style.display = "none";
    return;
  }
  if(footWrap) footWrap.style.display = "block";
  wrap.innerHTML = items.map(i=>`
    <div class="cart-line" data-id="${i.id}">
      <div class="cart-line__img">${i.img ? `<img src="${i.img}" alt="">` : ""}</div>
      <div>
        <div class="cart-line__name">${tField(i.name)}</div>
        <div class="cart-line__sku">${i.sku}</div>
        <div class="qty-ctrl">
          <button class="qty-dec" aria-label="-">–</button>
          <span>${i.qty}</span>
          <button class="qty-inc" aria-label="+">+</button>
        </div>
      </div>
      <div>
        <div class="cart-line__price">${formatPrice(i.price*i.qty)}</div>
        <button class="cart-line__remove">✕</button>
      </div>
    </div>
  `).join("");

  wrap.querySelectorAll(".qty-inc").forEach(btn=>{
    btn.addEventListener("click", e=>{
      const id = e.target.closest(".cart-line").dataset.id;
      const item = Cart.get().find(i=>i.id===id);
      Cart.setQty(id, item.qty+1);
      renderCartDrawer();
    });
  });
  wrap.querySelectorAll(".qty-dec").forEach(btn=>{
    btn.addEventListener("click", e=>{
      const id = e.target.closest(".cart-line").dataset.id;
      const item = Cart.get().find(i=>i.id===id);
      Cart.setQty(id, item.qty-1);
      renderCartDrawer();
    });
  });
  wrap.querySelectorAll(".cart-line__remove").forEach(btn=>{
    btn.addEventListener("click", e=>{
      const id = e.target.closest(".cart-line").dataset.id;
      Cart.remove(id);
      renderCartDrawer();
      showToast(t("toast_removed"));
    });
  });

  const totalEl = document.getElementById("cartTotal");
  if(totalEl) totalEl.textContent = formatPrice(Cart.total());
}

document.addEventListener("cartchange", renderCartDrawer);
document.addEventListener("langchange", renderCartDrawer);
document.addEventListener("DOMContentLoaded", ()=>{
  Cart.updateBadge();
  renderCartDrawer();
});
