/* ==========================================================================
   PARTIALS — header, footer, cart-drawer, checkout modal
   Har bir HTML sahifada shu elementlar bo'lishi kerak:
   <div id="headerMount"></div> ... <div id="footerMount"></div>
   ========================================================================== */

function activePage(){
  return document.body.getAttribute("data-page") || "";
}

function renderHeader(){
  const mount = document.getElementById("headerMount");
  if(!mount) return;
  const p = activePage();
  mount.innerHTML = `
    <div class="ticker">
      <div class="wrap"><div class="ticker__track" id="tickerTrack"></div></div>
    </div>
    <header class="site">
      <div class="header__row wrap">
        <a href="index.html" class="logo">STROY<span>MARKET</span><span class="tag">UZ</span></a>
        <nav class="mainnav" id="mainNav">
          <a href="index.html" class="${p==='home'?'active':''}" data-i18n="nav_home">Bosh sahifa</a>
          <a href="catalog.html" class="${p==='catalog'?'active':''}" data-i18n="nav_catalog">Katalog</a>
          <a href="index.html#about" data-i18n="nav_about">Biz haqimizda</a>
          <a href="index.html#delivery" data-i18n="nav_delivery">Yetkazib berish</a>
          <a href="index.html#contact" data-i18n="nav_contact">Aloqa</a>
        </nav>
        <div class="header__actions">
          <div class="lang-switch">
            <button data-lang="uz">UZ</button>
            <button data-lang="ru">RU</button>
            <button data-lang="tr">TR</button>
          </div>
          <button class="cart-btn" id="cartOpenBtn">
            🛒 <span data-i18n="cart">Savat</span> <span class="cart-count">0</span>
          </button>
          <button class="burger" id="burgerBtn">☰</button>
        </div>
      </div>
    </header>
  `;
}

function renderFooter(){
  const mount = document.getElementById("footerMount");
  if(!mount) return;
  mount.innerHTML = `
    <footer class="site">
      <div class="wrap">
        <div class="footer-grid">
          <div>
            <h5 data-i18n="footer_about_title">STROYMARKET</h5>
            <p data-i18n="footer_about_text">Toshkentdagi ishonchli qurilish materiallari ombori.</p>
          </div>
          <div>
            <h5 data-i18n="footer_links">Havolalar</h5>
            <a href="index.html" data-i18n="nav_home">Bosh sahifa</a><br>
            <a href="catalog.html" data-i18n="nav_catalog">Katalog</a><br>
            <a href="index.html#contact" data-i18n="nav_contact">Aloqa</a>
          </div>
          <div>
            <h5 data-i18n="footer_categories">Kategoriyalar</h5>
            <a href="catalog.html?cat=cement">Sement</a><br>
            <a href="catalog.html?cat=brick">G'isht</a><br>
            <a href="catalog.html?cat=tools">Asboblar</a>
          </div>
          <div>
            <h5 data-i18n="footer_contact">Aloqa</h5>
            <p>${SITE_CONTACTS.phone}</p>
            <p id="footerAddress">${SITE_CONTACTS.address_uz}</p>
            <a href="https://wa.me/${SITE_CONTACTS.whatsapp}" target="_blank">WhatsApp</a><br>
            <a href="https://t.me/${SITE_CONTACTS.telegram}" target="_blank">Telegram</a>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${new Date().getFullYear()} STROYMARKET. <span data-i18n="footer_rights">Barcha huquqlar himoyalangan.</span></span>
          <span>Made in Tashkent 🇺🇿</span>
        </div>
      </div>
    </footer>
  `;
}

function renderCartDrawerShell(){
  const mount = document.getElementById("cartDrawerMount");
  if(!mount) return;
  mount.innerHTML = `
    <div class="overlay" id="overlay"></div>
    <div class="cart-drawer" id="cartDrawer">
      <div class="cart-drawer__head">
        <h3 data-i18n="cart_title">Savat</h3>
        <button class="cart-drawer__close" id="cartCloseBtn">✕</button>
      </div>
      <div class="cart-drawer__items" id="cartItems"></div>
      <div class="cart-drawer__foot" id="cartFoot">
        <div class="cart-total-row"><span data-i18n="cart_total">Jami:</span><span id="cartTotal">0</span></div>
        <button class="btn btn--primary btn--full" id="checkoutBtn" data-i18n="cart_checkout">Buyurtma berish</button>
      </div>
    </div>

    <div class="modal-backdrop hidden-modal" id="checkoutModal">
      <div class="modal">
        <h3 data-i18n="checkout_title">Buyurtmani rasmiylashtirish</h3>
        <form id="checkoutForm">
          <div class="form-field">
            <label data-i18n="checkout_name">Ismingiz</label>
            <input type="text" name="name" required>
          </div>
          <div class="form-field">
            <label data-i18n="checkout_phone">Telefon raqamingiz</label>
            <input type="tel" name="phone" required placeholder="+998 90 123 45 67">
          </div>
          <div class="form-field">
            <label data-i18n="checkout_address">Manzil (yetkazib berish uchun)</label>
            <input type="text" name="address">
          </div>
          <div class="form-field">
            <label data-i18n="checkout_comment">Izoh (ixtiyoriy)</label>
            <textarea name="comment"></textarea>
          </div>
          <div class="form-field">
            <label data-i18n="checkout_channel">Buyurtmani qayerga yuborish?</label>
            <select name="channel">
              <option value="whatsapp">WhatsApp</option>
              <option value="telegram">Telegram</option>
            </select>
          </div>
          <p style="font-size:12.5px;color:var(--text-mute);margin-bottom:16px;" data-i18n="checkout_note"></p>
          <div style="display:flex;gap:10px;">
            <button type="button" class="btn btn--ghost" style="color:var(--charcoal);border-color:var(--charcoal);" id="checkoutCancelBtn">✕</button>
            <button type="submit" class="btn btn--primary btn--full" data-i18n="checkout_submit">Buyurtmani jo'natish</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

document.addEventListener("DOMContentLoaded", ()=>{
  renderHeader();
  renderFooter();
  renderCartDrawerShell();
  applyI18n();
  Cart.updateBadge();
  renderCartDrawer();
  renderTicker();
  // re-attach listeners that depend on injected partials
  document.dispatchEvent(new Event("partialsready"));
});
