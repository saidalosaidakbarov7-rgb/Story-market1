# STROYMARKET — Qurilish materiallari internet-do'koni

Vanilla HTML/CSS/JS + Firebase (Firestore + Auth) asosida qurilgan to'liq internet-do'kon.
3 tilli (O'zbek / Rus / Turk). Buyurtmalar WhatsApp yoki Telegram orqali tasdiqlanadi.

## Fayl tuzilishi

```
stroymarket/
├── index.html          # Bosh sahifa
├── catalog.html        # Katalog (filtr, qidiruv, saralash)
├── product.html        # Mahsulot sahifasi
├── admin.html          # Admin panel
├── assets/
│   ├── css/style.css
│   └── js/
│       ├── firebase-config.js   # ← BU YERDA O'Z MA'LUMOTLARINGIZNI KIRITING
│       ├── i18n.js               # UZ/RU/TR tarjimalar
│       ├── db.js                 # Firestore <-> demo data qatlami
│       ├── cart.js                # Savat logikasi
│       ├── partials.js            # Header/footer/savat drawer
│       ├── main.js                # Umumiy sahifa logikasi + checkout
│       └── admin.js               # Admin panel logikasi
```

## 1. Hoziroq ko'rish (demo rejim)

Firebase sozlanmagan bo'lsa ham sayt ishlaydi — `firebase-config.js` ichidagi
`SAMPLE_PRODUCTS` namunaviy 12 ta mahsulot bilan. Shunchaki `index.html` ni
brauzerda oching (yoki papkani istalgan static-hosting'ga yuklang).

Admin panel demo kirish: **admin@stroymarket.uz** / **admin123**
(login sahifasida ham ko'rsatilgan).

## 2. Haqiqiy ma'lumotlar bilan ishga tushirish (Firebase)

1. https://console.firebase.google.com → **Add project**
2. **Build → Firestore Database** → Create database (production mode)
3. **Build → Authentication → Sign-in method** → Email/Password'ni yoqing
4. **Authentication → Users** → admin uchun email/parol yarating
5. **Project settings → General → Your apps** → Web (`</>`) qo'shing,
   chiqqan konfiguratsiyani `assets/js/firebase-config.js` ichidagi
   `firebaseConfig` obyektiga qo'ying.
6. Firestore **Rules** bo'limiga:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /products/{doc}   { allow read: if true; allow write: if request.auth != null; }
    match /categories/{doc} { allow read: if true; allow write: if request.auth != null; }
    match /orders/{doc}     { allow read: if request.auth != null; allow create: if true; allow update, delete: if request.auth != null; }
  }
}
```

7. Admin panel orqali (yoki Firestore Console'dan qo'lda) `products` va
   `categories` kolleksiyalarini to'ldiring. `categories` bo'sh bo'lsa,
   sayt `CATEGORY_DEFS` (firebase-config.js) dagi standart 8 kategoriyani ishlatadi.

## 3. WhatsApp / Telegram raqamlarini sozlash

`assets/js/firebase-config.js` faylida `SITE_CONTACTS` obyektini toping:

```js
const SITE_CONTACTS = {
  whatsapp: "998901234567",     // + belgisiz, kod bilan
  telegram: "stroymarket_uz",   // @ belgisisiz username
  phone: "+998 55 500 10 02",
  ...
};
```

Mijoz "Buyurtmani jo'natish" tugmasini bosganda, buyurtma tafsilotlari
avtomatik matn sifatida tayyorlanadi va WhatsApp yoki Telegram ochiladi —
mijoz shunchaki "Yuborish" tugmasini bosishi kifoya.

## 4. Qanday joylashtirish (deploy)

Bu statik sayt — quyidagilarning istalganiga yuklash mumkin:
- **Firebase Hosting** (bepul, Firebase bilan bir joyda): `firebase deploy`
- **Netlify** yoki **Vercel**: papkani drag-and-drop qiling
- Har qanday oddiy hosting (Hostinger, Beget va h.k.)

## 5. Muhim eslatmalar

- Bu yechimda **onlayn karta to'lovi yo'q** — buyurtmalar WhatsApp/Telegram
  orqali qo'lda tasdiqlanadi (siz tanlagan variant). Kelajakda Click/Payme
  qo'shish uchun backend (Cloud Functions) kerak bo'ladi.
- Admin panelda mahsulot qo'shish/tahrirlash/o'chirish, buyurtmalarni
  "bajarildi" deb belgilash mumkin.
- Rasm URL maydoni — hozircha tashqi rasm havolasi (masalan, imgbb.com yoki
  Firebase Storage'ga yuklab, havolasini qo'yasiz).
