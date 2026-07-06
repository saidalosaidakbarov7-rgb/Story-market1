/* ==========================================================================
   MAIN — sahifalar orasida umumiy: navbar, til almashtirish, savat drawer,
   checkout (WhatsApp/Telegram orqali buyurtma jo'natish)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", ()=>{
  // Mobile nav toggle
  const burger = document.getElementById("burgerBtn");
  const nav = document.getElementById("mainNav");
  if(burger && nav){
    burger.addEventListener("click", ()=> nav.classList.toggle("open"));
    nav.querySelectorAll("a").forEach(a=> a.addEventListener("click", ()=> nav.classList.remove("open")));
  }

  // Language switch buttons
  document.querySelectorAll(".lang-switch button").forEach(btn=>{
    btn.addEventListener("click", ()=> setLang(btn.dataset.lang));
  });

  // Cart drawer open/close
  const cartBtn = document.getElementById("cartOpenBtn");
  const drawer = document.getElementById("cartDrawer");
  const overlay = document.getElementById("overlay");
  function openCart(){ drawer?.classList.add("open"); overlay?.classList.add("show"); }
  function closeCart(){ drawer?.classList.remove("open"); overlay?.classList.remove("show"); }
  cartBtn?.addEventListener("click", openCart);
  document.getElementById("cartCloseBtn")?.addEventListener("click", closeCart);
  overlay?.addEventListener("click", closeCart);

  // Checkout flow
  const checkoutBtn = document.getElementById("checkoutBtn");
  checkoutBtn?.addEventListener("click", ()=>{
    if(Cart.get().length === 0) return;
    closeCart();
    document.getElementById("checkoutModal")?.classList.remove("hidden-modal");
  });
  document.getElementById("checkoutCancelBtn")?.addEventListener("click", ()=>{
    document.getElementById("checkoutModal")?.classList.add("hidden-modal");
  });

  const checkoutForm = document.getElementById("checkoutForm");
  checkoutForm?.addEventListener("submit", async (e)=>{
    e.preventDefault();
    const fd = new FormData(checkoutForm);
    const name = fd.get("name");
    const phone = fd.get("phone");
    const address = fd.get("address");
    const comment = fd.get("comment");
    const channel = fd.get("channel");
    const items = Cart.get();
    const total = Cart.total();

    const order = {
      customer:{name, phone, address, comment},
      items: items.map(i=>({id:i.id, sku:i.sku, name:tField(i.name), qty:i.qty, price:i.price})),
      total, channel
    };

    try{
      await DB.createOrder(order);
    }catch(err){
      console.warn("Order save failed (continuing to messaging app):", err);
    }

    const lines = items.map(i=> `• ${tField(i.name)} (${i.sku}) — ${i.qty} x ${formatPrice(i.price)} = ${formatPrice(i.price*i.qty)}`);
    const msgText =
`🧱 YANGI BUYURTMA — STROYMARKET
Ism: ${name}
Tel: ${phone}
Manzil: ${address || "-"}
Izoh: ${comment || "-"}

Mahsulotlar:
${lines.join("\n")}

JAMI: ${formatPrice(total)}`;

    const encoded = encodeURIComponent(msgText);
    let url = "";
    if(channel === "telegram"){
      url = `https://t.me/${SITE_CONTACTS.telegram}?text=${encoded}`;
    }else{
      url = `https://wa.me/${SITE_CONTACTS.whatsapp}?text=${encoded}`;
    }

    showToast(t("toast_order_sent"));
    Cart.clear();
    document.getElementById("checkoutModal")?.classList.add("hidden-modal");
    checkoutForm.reset();
    window.open(url, "_blank");
  });
});

/* ---- Price ticker content ---- */
function renderTicker(){
  const track = document.getElementById("tickerTrack");
  if(!track) return;
  const items = [
    {k:"spec_cement", v:"38 000 so'm"},
    {k:"spec_brick", v:"1 400 so'm"},
    {k:"spec_rebar", v:"14 500 so'm"},
    {k:"spec_sand", v:"320 000 so'm"},
  ];
  const html = items.map(i=>`<span class="ticker__item"><strong>${t(i.k)}:</strong>${i.v}</span>`).join("");
  track.innerHTML = html + html; // duplicate for seamless loop
}
document.addEventListener("DOMContentLoaded", renderTicker);
document.addEventListener("langchange", renderTicker);
