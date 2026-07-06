/* ==========================================================================
   ADMIN — login, dashboard, mahsulotlar CRUD, buyurtmalar boshqaruvi
   ========================================================================== */

const DEMO_ADMIN = { email: "admin@stroymarket.uz", password: "admin123" };
const SESSION_KEY = "sm_admin_session";

let CATS_ADMIN = [];
let PRODS_ADMIN = [];

function isLoggedIn(){
  if(DB.isDemo()) return sessionStorage.getItem(SESSION_KEY) === "1";
  return !!(DB.auth() && DB.auth().currentUser);
}

function showAdminShell(show){
  document.getElementById("loginScreen").classList.toggle("hidden-modal", show);
  document.getElementById("adminShell").classList.toggle("hidden-modal", !show);
}

async function handleLogin(e){
  e.preventDefault();
  const fd = new FormData(e.target);
  const email = fd.get("email"), password = fd.get("password");
  const errEl = document.getElementById("loginError");
  errEl.textContent = "";

  if(DB.isDemo()){
    if(email === DEMO_ADMIN.email && password === DEMO_ADMIN.password){
      sessionStorage.setItem(SESSION_KEY, "1");
      showAdminShell(true);
      loadDashboard();
    }else{
      errEl.textContent = "Email yoki parol noto'g'ri (demo: admin@stroymarket.uz / admin123)";
    }
    return;
  }

  try{
    await DB.auth().signInWithEmailAndPassword(email, password);
    showAdminShell(true);
    loadDashboard();
  }catch(err){
    errEl.textContent = "Email yoki parol noto'g'ri.";
  }
}

function handleLogout(e){
  e.preventDefault();
  if(DB.isDemo()){
    sessionStorage.removeItem(SESSION_KEY);
  }else{
    DB.auth().signOut();
  }
  showAdminShell(false);
}

/* ---- Navigation between admin views ---- */
function switchView(view){
  document.querySelectorAll(".admin-view").forEach(v=> v.classList.add("hidden-modal"));
  document.getElementById("view-"+view)?.classList.remove("hidden-modal");
  document.querySelectorAll(".admin-side .nav-link").forEach(a=> a.classList.toggle("active", a.dataset.view===view));
  if(view==="products") loadProductsTable();
  if(view==="orders") loadOrdersTable();
  if(view==="dashboard") loadDashboard();
}

/* ---- Dashboard ---- */
let chartInstance = null;
async function loadDashboard(){
  PRODS_ADMIN = await DB.getProducts();
  const orders = await DB.getOrders();
  const newOrders = orders.filter(o=>o.status==="new");
  const lowStock = PRODS_ADMIN.filter(p=>p.stock==="low"||p.stock==="out");
  const todayStr = new Date().toDateString();
  const todayRevenue = orders
    .filter(o=> new Date(o.createdAt).toDateString() === todayStr)
    .reduce((sum,o)=> sum + (o.total||0), 0);

  document.getElementById("statProducts").textContent = PRODS_ADMIN.length;
  document.getElementById("statOrders").textContent = newOrders.length;
  document.getElementById("statRevenue").textContent = formatPrice(todayRevenue);
  document.getElementById("statLowstock").textContent = lowStock.length;

  const byCat = {};
  PRODS_ADMIN.forEach(p=>{ byCat[p.category] = (byCat[p.category]||0)+1; });
  const ctx = document.getElementById("salesChart");
  if(chartInstance) chartInstance.destroy();
  if(ctx && window.Chart){
    chartInstance = new Chart(ctx, {
      type: "bar",
      data: {
        labels: Object.keys(byCat).map(id=> tField(CATS_ADMIN.find(c=>c.id===id)?.name) || id),
        datasets: [{ label: "Mahsulotlar soni", data: Object.values(byCat), backgroundColor: "#C2501E" }]
      },
      options: { responsive:true, plugins:{legend:{display:false}} }
    });
  }
}

/* ---- Products table ---- */
async function loadProductsTable(){
  PRODS_ADMIN = await DB.getProducts();
  const tbody = document.getElementById("productsTbody");
  tbody.innerHTML = PRODS_ADMIN.map(p=>{
    const cat = CATS_ADMIN.find(c=>c.id===p.category);
    return `<tr>
      <td style="font-family:var(--font-mono);">${p.sku}</td>
      <td>${tField(p.name)}</td>
      <td>${tField(cat?.name)||p.category}</td>
      <td>${formatPrice(p.price)}</td>
      <td><span class="stock-badge ${p.stock}">${p.stock}</span></td>
      <td style="display:flex;gap:8px;">
        <button class="btn btn--sm btn--dark edit-prod-btn" data-id="${p.id}">Tahrirlash</button>
        <button class="btn btn--sm btn--ghost del-prod-btn" data-id="${p.id}" style="color:var(--brick);border-color:var(--brick);">O'chirish</button>
      </td>
    </tr>`;
  }).join("");

  tbody.querySelectorAll(".edit-prod-btn").forEach(btn=>{
    btn.addEventListener("click", ()=> openProductModal(PRODS_ADMIN.find(p=>p.id===btn.dataset.id)));
  });
  tbody.querySelectorAll(".del-prod-btn").forEach(btn=>{
    btn.addEventListener("click", async ()=>{
      if(confirm("Mahsulotni o'chirishni tasdiqlaysizmi?")){
        await DB.deleteProduct(btn.dataset.id);
        loadProductsTable();
      }
    });
  });
}

function openProductModal(product){
  const form = document.getElementById("productForm");
  form.reset();
  document.getElementById("productModalTitle").textContent = product ? "Mahsulotni tahrirlash" : "Mahsulot qo'shish";
  form.id.value = product?.id || "";
  if(product){
    form.sku.value = product.sku || "";
    form.category.value = product.category || "";
    form.name_uz.value = product.name?.uz || "";
    form.name_ru.value = product.name?.ru || "";
    form.name_tr.value = product.name?.tr || "";
    form.desc_uz.value = product.desc?.uz || "";
    form.desc_ru.value = product.desc?.ru || "";
    form.desc_tr.value = product.desc?.tr || "";
    form.price.value = product.price || 0;
    form.unit.value = product.unit || "unit_piece";
    form.stock.value = product.stock || "in";
    form.img.value = product.img || "";
    form.featured.checked = !!product.featured;
  }
  document.getElementById("productModal").classList.remove("hidden-modal");
}

async function handleProductSubmit(e){
  e.preventDefault();
  const fd = new FormData(e.target);
  const id = fd.get("id");
  const data = {
    sku: fd.get("sku"),
    category: fd.get("category"),
    name: { uz: fd.get("name_uz"), ru: fd.get("name_ru")||fd.get("name_uz"), tr: fd.get("name_tr")||fd.get("name_uz") },
    desc: { uz: fd.get("desc_uz"), ru: fd.get("desc_ru")||fd.get("desc_uz"), tr: fd.get("desc_tr")||fd.get("desc_uz") },
    price: Number(fd.get("price")),
    unit: fd.get("unit"),
    stock: fd.get("stock"),
    img: fd.get("img"),
    featured: fd.get("featured") === "on",
    specs: []
  };
  if(id){
    await DB.updateProduct(id, data);
  }else{
    await DB.addProduct(data);
  }
  document.getElementById("productModal").classList.add("hidden-modal");
  loadProductsTable();
  loadDashboard();
}

/* ---- Orders table ---- */
async function loadOrdersTable(){
  const orders = await DB.getOrders();
  const tbody = document.getElementById("ordersTbody");
  if(orders.length === 0){
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-mute);padding:30px;">Hozircha buyurtmalar yo'q</td></tr>`;
    return;
  }
  tbody.innerHTML = orders.map((o,idx)=>`
    <tr>
      <td>${orders.length-idx}</td>
      <td>${o.customer?.name||"-"}</td>
      <td>${o.customer?.phone||"-"}</td>
      <td>${formatPrice(o.total||0)}</td>
      <td style="text-transform:capitalize;">${o.channel||"-"}</td>
      <td><span class="pill ${o.status==='done'?'done':'new'}">${o.status||'new'}</span></td>
      <td>
        <button class="btn btn--sm btn--dark toggle-status-btn" data-id="${o.id}" data-status="${o.status}">
          ${o.status==='done' ? "Qaytarish" : "Bajarildi"}
        </button>
      </td>
    </tr>
  `).join("");

  tbody.querySelectorAll(".toggle-status-btn").forEach(btn=>{
    btn.addEventListener("click", async ()=>{
      const newStatus = btn.dataset.status === "done" ? "new" : "done";
      await DB.updateOrderStatus(btn.dataset.id, newStatus);
      loadOrdersTable();
    });
  });
}

/* ---- Init ---- */
document.addEventListener("DOMContentLoaded", async ()=>{
  applyI18n();
  document.getElementById("demoNotice").classList.toggle("hidden-modal", !DB.isDemo());

  CATS_ADMIN = await DB.getCategories();
  document.getElementById("categorySelect").innerHTML = CATS_ADMIN.map(c=>`<option value="${c.id}">${tField(c.name)}</option>`).join("");

  document.getElementById("loginForm").addEventListener("submit", handleLogin);
  document.getElementById("logoutBtn").addEventListener("click", handleLogout);
  document.querySelectorAll(".admin-side .nav-link").forEach(a=>{
    a.addEventListener("click", (e)=>{
      if(!a.dataset.view) return;
      e.preventDefault();
      switchView(a.dataset.view);
    });
  });
  document.getElementById("addProductBtn").addEventListener("click", ()=> openProductModal(null));
  document.getElementById("productCancelBtn").addEventListener("click", ()=> document.getElementById("productModal").classList.add("hidden-modal"));
  document.getElementById("productForm").addEventListener("submit", handleProductSubmit);

  if(isLoggedIn()){
    showAdminShell(true);
    loadDashboard();
  }else{
    showAdminShell(false);
  }
});
