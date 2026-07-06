/* ==========================================================================
   FIREBASE CONFIG
   ------------------------------------------------------------------------
   1. https://console.firebase.google.com -> Create project (bepul/tekin)
   2. Project settings -> General -> "Your apps" -> Web app (</>) qo'shing
   3. Quyidagi firebaseConfig obyektini o'zingiznikiga almashtiring
   4. Firestore Database -> Create database (production mode) yoqing
   5. Authentication -> Sign-in method -> Email/Password -> yoqing
      Authentication -> Users -> admin uchun email/parol yarating
   6. Firestore -> Rules bo'limiga quyidagini qo'ying (misol, keyin qattiqlashtiring):

      rules_version = '2';
      service cloud.firestore {
        match /databases/{database}/documents {
          match /products/{doc} { allow read: if true; allow write: if request.auth != null; }
          match /categories/{doc} { allow read: if true; allow write: if request.auth != null; }
          match /orders/{doc} { allow read: if request.auth != null; allow create: if true; allow update, delete: if request.auth != null; }
        }
      }

   Konfiguratsiya qilmagan bo'lsangiz ham sayt DEMO_MODE bilan ishlayveradi
   (pastdagi SAMPLE_PRODUCTS namunaviy ma'lumotlar bilan).
   ========================================================================== */

const firebaseConfig = {
  apiKey: "AIzaSyBZ5N3xN8cn3tSxp82jDPMJz_TR0eXmLeU",
  authDomain: "stroy-market-865b1.firebaseapp.com",
  projectId: "stroy-market-865b1",
  storageBucket: "stroy-market-865b1.firebasestorage.app",
  messagingSenderId: "801414887413",
  appId: "1:801414887413:web:235f0cec9b1397380792bc"
};

// Sayt ishlashi uchun kerakli kontaktlar — o'zingiznikiga o'zgartiring:
const SITE_CONTACTS = {
  whatsapp: "998901234567",     // +belgisiz, kod bilan
  telegram: "stroymarket_uz",   // @ belgisisiz username
  phone: "+998 90 123 45 67",
  address_uz: "Toshkent sh., Chilonzor tumani, Bunyodkor ko'chasi 12",
  address_ru: "г. Ташкент, Чиланзарский район, ул. Бунёдкор 12",
  address_tr: "Taşkent, Chilonzor bölgesi, Bunyodkor caddesi 12",
  instagram: "stroymarket.uz"
};

// DEMO_MODE = true bo'lsa, Firebase ulanmagan bo'lsa ham namuna mahsulotlar ko'rsatiladi.
const DEMO_MODE = firebaseConfig.apiKey === "YOUR_API_KEY";

const CATEGORY_DEFS = [
  { id:"cement",   tab:"tab-concrete", name:{uz:"Sement va aralashmalar", ru:"Цемент и смеси", tr:"Çimento ve karışımlar"} },
  { id:"brick",    tab:"tab-concrete", name:{uz:"G'isht va blok", ru:"Кирпич и блоки", tr:"Tuğla ve blok"} },
  { id:"rebar",    tab:"tab-tools",    name:{uz:"Armatura va metall", ru:"Арматура и металл", tr:"İnşaat demiri ve metal"} },
  { id:"electric", tab:"tab-electric", name:{uz:"Elektrika", ru:"Электрика", tr:"Elektrik"} },
  { id:"plumb",    tab:"tab-plumb",    name:{uz:"Santexnika", ru:"Сантехника", tr:"Tesisat"} },
  { id:"paint",    tab:"tab-paint",    name:{uz:"Bo'yoq va lak", ru:"Краска и лак", tr:"Boya ve vernik"} },
  { id:"wood",     tab:"tab-wood",     name:{uz:"Yog'och va taxta", ru:"Дерево и доски", tr:"Ahşap ve tahta"} },
  { id:"tools",    tab:"tab-tools",    name:{uz:"Asboblar", ru:"Инструменты", tr:"Aletler"} },
];

const SAMPLE_PRODUCTS = [
  {id:"p1", sku:"CEM-M400-50", category:"cement", featured:true, stock:"in",
   name:{uz:"Portlandsement M400 (50kg)", ru:"Портландцемент М400 (50кг)", tr:"Portland Çimentosu M400 (50kg)"},
   desc:{uz:"Yuqori mustahkamlikdagi qurilish sementi, fundament va devor ishlari uchun mos.",
         ru:"Строительный цемент высокой прочности, подходит для фундамента и кладки.",
         tr:"Yüksek dayanımlı inşaat çimentosu, temel ve duvar işleri için uygundur."},
   price:38000, unit:"unit_bag", img:"", specs:[
     {label:{uz:"Marka",ru:"Марка",tr:"Sınıf"}, value:"M400"},
     {label:{uz:"Og'irligi",ru:"Вес",tr:"Ağırlık"}, value:"50 kg"},
     {label:{uz:"Ishlab chiqaruvchi",ru:"Производитель",tr:"Üretici"}, value:"Qizilqum Cement"},
   ]},
  {id:"p2", sku:"BRK-RED-STD", category:"brick", featured:true, stock:"in",
   name:{uz:"Qizil g'isht (standart)", ru:"Красный кирпич (стандарт)", tr:"Kırmızı tuğla (standart)"},
   desc:{uz:"To'liq pishirilgan qizil g'isht, tashqi va ichki devor uchun.",
         ru:"Полностью обожжённый красный кирпич для наружных и внутренних стен.",
         tr:"Tam pişmiş kırmızı tuğla, dış ve iç duvarlar için."},
   price:1400, unit:"unit_piece", img:"", specs:[
     {label:{uz:"O'lcham",ru:"Размер",tr:"Boyut"}, value:"250x120x65 mm"},
     {label:{uz:"Sinf",ru:"Класс",tr:"Sınıf"}, value:"M125"},
   ]},
  {id:"p3", sku:"REB-12-A500", category:"rebar", featured:true, stock:"low",
   name:{uz:"Armatura A500 (12mm)", ru:"Арматура А500 (12мм)", tr:"İnşaat demiri A500 (12mm)"},
   desc:{uz:"Relyefli armatura, temir-beton konstruksiyalar uchun.",
         ru:"Рифлёная арматура для железобетонных конструкций.",
         tr:"Nervürlü inşaat demiri, betonarme yapılar için."},
   price:14500, unit:"unit_meter", img:"", specs:[
     {label:{uz:"Diametri",ru:"Диаметр",tr:"Çap"}, value:"12 mm"},
     {label:{uz:"Sinf",ru:"Класс",tr:"Sınıf"}, value:"A500"},
   ]},
  {id:"p4", sku:"PNT-WHT-INT", category:"paint", featured:true, stock:"in",
   name:{uz:"Ichki bo'yoq, oq (10L)", ru:"Краска для стен, белая (10Л)", tr:"İç cephe boyası, beyaz (10L)"},
   desc:{uz:"Suv asosidagi ichki devor bo'yog'i, hidsiz, tez quriydigan.",
         ru:"Водоэмульсионная краска для внутренних стен, без запаха, быстросохнущая.",
         tr:"Su bazlı iç duvar boyası, kokusuz, hızlı kuruyan."},
   price:185000, unit:"unit_piece", img:"", specs:[
     {label:{uz:"Hajmi",ru:"Объём",tr:"Hacim"}, value:"10 L"},
     {label:{uz:"Sarfi",ru:"Расход",tr:"Sarfiyat"}, value:"~10 m²/L"},
   ]},
  {id:"p5", sku:"ELC-CBL-2.5", category:"electric", featured:false, stock:"in",
   name:{uz:"Elektr kabeli 2.5mm² (100m)", ru:"Электрокабель 2.5мм² (100м)", tr:"Elektrik kablosu 2.5mm² (100m)"},
   desc:{uz:"Mis o'tkazgichli kabel, uy va ofis elektr tarmoqlari uchun.",
         ru:"Медный кабель для домашней и офисной электропроводки.",
         tr:"Bakır iletkenli kablo, ev ve ofis elektrik tesisatı için."},
   price:620000, unit:"unit_piece", img:"", specs:[
     {label:{uz:"Kesim",ru:"Сечение",tr:"Kesit"}, value:"2.5 mm²"},
     {label:{uz:"Uzunligi",ru:"Длина",tr:"Uzunluk"}, value:"100 m"},
   ]},
  {id:"p6", sku:"PLM-PVC-110", category:"plumb", featured:false, stock:"in",
   name:{uz:"PVX quvur 110mm (2m)", ru:"ПВХ труба 110мм (2м)", tr:"PVC boru 110mm (2m)"},
   desc:{uz:"Kanalizatsiya tizimlari uchun PVX quvur.",
         ru:"ПВХ труба для канализационных систем.",
         tr:"Kanalizasyon sistemleri için PVC boru."},
   price:95000, unit:"unit_piece", img:"", specs:[
     {label:{uz:"Diametri",ru:"Диаметр",tr:"Çap"}, value:"110 mm"},
     {label:{uz:"Uzunligi",ru:"Длина",tr:"Uzunluk"}, value:"2 m"},
   ]},
  {id:"p7", sku:"WOD-PLY-18", category:"wood", featured:false, stock:"in",
   name:{uz:"Faner taxta 18mm (1.52x1.52m)", ru:"Фанера 18мм (1.52x1.52м)", tr:"Kontrplak 18mm (1.52x1.52m)"},
   desc:{uz:"Qurilish va mebel ishlari uchun laminatsiyalangan faner.",
         ru:"Ламинированная фанера для строительных и мебельных работ.",
         tr:"İnşaat ve mobilya işleri için lamine kontrplak."},
   price:340000, unit:"unit_piece", img:"", specs:[
     {label:{uz:"Qalinligi",ru:"Толщина",tr:"Kalınlık"}, value:"18 mm"},
   ]},
  {id:"p8", sku:"TL-DRL-750", category:"tools", featured:false, stock:"out",
   name:{uz:"Elektr drel 750W", ru:"Электродрель 750Вт", tr:"Elektrikli matkap 750W"},
   desc:{uz:"Ko'p vazifali elektr drel, teshish va vintlash uchun.",
         ru:"Многофункциональная электродрель для сверления и завинчивания.",
         tr:"Delme ve vidalama için çok amaçlı elektrikli matkap."},
   price:410000, unit:"unit_piece", img:"", specs:[
     {label:{uz:"Quvvat",ru:"Мощность",tr:"Güç"}, value:"750 W"},
   ]},
  {id:"p9", sku:"CEM-M500-50", category:"cement", featured:false, stock:"in",
   name:{uz:"Portlandsement M500 (50kg)", ru:"Портландцемент М500 (50кг)", tr:"Portland Çimentosu M500 (50kg)"},
   desc:{uz:"Yuqori sifatli sement, mas'uliyatli konstruksiyalar uchun.",
         ru:"Высококачественный цемент для ответственных конструкций.",
         tr:"Kritik yapılar için yüksek kaliteli çimento."},
   price:42000, unit:"unit_bag", img:"", specs:[{label:{uz:"Marka",ru:"Марка",tr:"Sınıf"}, value:"M500"}]},
  {id:"p10", sku:"BRK-BLK-GAS", category:"brick", featured:false, stock:"in",
   name:{uz:"Gazoblok 600x300x200mm", ru:"Газоблок 600x300x200мм", tr:"Gaz beton blok 600x300x200mm"},
   desc:{uz:"Yengil va issiqlik saqlovchi gazoblok, tezkor qurilish uchun.",
         ru:"Лёгкий теплосберегающий газоблок для быстрого строительства.",
         tr:"Hafif ve ısı yalıtımlı gaz beton blok, hızlı inşaat için."},
   price:32000, unit:"unit_piece", img:"", specs:[{label:{uz:"O'lcham",ru:"Размер",tr:"Boyut"}, value:"600x300x200mm"}]},
  {id:"p11", sku:"PNT-FAC-EXT", category:"paint", featured:false, stock:"low",
   name:{uz:"Fasad bo'yog'i (15L)", ru:"Фасадная краска (15Л)", tr:"Cephe boyası (15L)"},
   desc:{uz:"Ob-havoga chidamli tashqi fasad bo'yog'i.",
         ru:"Атмосферостойкая фасадная краска для наружных работ.",
         tr:"Hava koşullarına dayanıklı dış cephe boyası."},
   price:290000, unit:"unit_piece", img:"", specs:[{label:{uz:"Hajmi",ru:"Объём",tr:"Hacim"}, value:"15 L"}]},
  {id:"p12", sku:"TL-HAM-STD", category:"tools", featured:false, stock:"in",
   name:{uz:"Bolg'a (standart)", ru:"Молоток (стандарт)", tr:"Çekiç (standart)"},
   desc:{uz:"Qattiq po'latdan yasalgan ko'p maqsadli bolg'a.",
         ru:"Многофункциональный молоток из прочной стали.",
         tr:"Sert çelikten çok amaçlı çekiç."},
   price:65000, unit:"unit_piece", img:"", specs:[]},
];
