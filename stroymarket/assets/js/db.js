/* ==========================================================================
   DB LAYER — Firebase Firestore bilan ishlaydi, agar sozlanmagan bo'lsa
   SAMPLE_PRODUCTS (firebase-config.js) bilan DEMO rejimda ishlaydi.
   ========================================================================== */

let _fbApp = null, _fbDb = null, _fbAuth = null;

function initFirebase(){
  if(DEMO_MODE) return false;
  if(_fbApp) return true;
  try{
    _fbApp = firebase.initializeApp(firebaseConfig);
    _fbDb = firebase.firestore();
    _fbAuth = firebase.auth();
    return true;
  }catch(e){
    console.warn("Firebase init failed, falling back to demo data:", e);
    return false;
  }
}

const DB = {
  async getCategories(){
    if(initFirebase()){
      const snap = await _fbDb.collection("categories").get();
      if(!snap.empty) return snap.docs.map(d=>({id:d.id, ...d.data()}));
    }
    return CATEGORY_DEFS;
  },

  async getProducts(){
    if(initFirebase()){
      const snap = await _fbDb.collection("products").get();
      if(!snap.empty) return snap.docs.map(d=>({id:d.id, ...d.data()}));
    }
    return SAMPLE_PRODUCTS;
  },

  async getProduct(id){
    if(initFirebase()){
      const doc = await _fbDb.collection("products").doc(id).get();
      if(doc.exists) return {id:doc.id, ...doc.data()};
    }
    return SAMPLE_PRODUCTS.find(p=>p.id===id);
  },

  async addProduct(data){
    if(initFirebase()){
      const ref = await _fbDb.collection("products").add(data);
      return ref.id;
    }
    const id = "local_"+Date.now();
    SAMPLE_PRODUCTS.push({id, ...data});
    return id;
  },

  async updateProduct(id, data){
    if(initFirebase()){
      await _fbDb.collection("products").doc(id).update(data);
      return;
    }
    const idx = SAMPLE_PRODUCTS.findIndex(p=>p.id===id);
    if(idx>-1) SAMPLE_PRODUCTS[idx] = {...SAMPLE_PRODUCTS[idx], ...data};
  },

  async deleteProduct(id){
    if(initFirebase()){
      await _fbDb.collection("products").doc(id).delete();
      return;
    }
    const idx = SAMPLE_PRODUCTS.findIndex(p=>p.id===id);
    if(idx>-1) SAMPLE_PRODUCTS.splice(idx,1);
  },

  async createOrder(order){
    order.createdAt = new Date().toISOString();
    order.status = "new";
    if(initFirebase()){
      const ref = await _fbDb.collection("orders").add(order);
      return ref.id;
    }
    const orders = JSON.parse(localStorage.getItem("sm_orders")||"[]");
    order.id = "local_"+Date.now();
    orders.push(order);
    localStorage.setItem("sm_orders", JSON.stringify(orders));
    return order.id;
  },

  async getOrders(){
    if(initFirebase()){
      const snap = await _fbDb.collection("orders").orderBy("createdAt","desc").get();
      return snap.docs.map(d=>({id:d.id, ...d.data()}));
    }
    return JSON.parse(localStorage.getItem("sm_orders")||"[]").reverse();
  },

  async updateOrderStatus(id, status){
    if(initFirebase()){
      await _fbDb.collection("orders").doc(id).update({status});
      return;
    }
    const orders = JSON.parse(localStorage.getItem("sm_orders")||"[]");
    const idx = orders.findIndex(o=>o.id===id);
    if(idx>-1){ orders[idx].status = status; localStorage.setItem("sm_orders", JSON.stringify(orders)); }
  },

  isDemo(){ return DEMO_MODE; },

  auth(){
    initFirebase();
    return _fbAuth;
  }
};
