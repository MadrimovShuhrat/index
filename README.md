# TVB Boshqarma sayti — Firebase + Netlify + Oflayn (PWA)

Bu papkada saytingiz ikkala usulda ham (Firebase Hosting va Netlify)
joylash uchun tayyor. Ma'lumotlar Firestore'da (bulutda) saqlanadi,
shu bilan birga localStorage orqali qurilmada zaxira nusxa ham
turadi va Service Worker orqali sayt oflayn holatda ham ochiladi.

## Papkadagi fayllar
- `index.html` — asosiy sayt
- `firebase-config.js` — Firebase ulanish ma'lumotlari (alohida fayl) — YANGI
- `manifest.json` — PWA (ilova sifatida o'rnatish) sozlamasi — YANGI
- `icon.svg` — sayt ikonkasi — YANGI
- `sw.js` — Service Worker: oflayn keshlash — YANGI
- `firebase.json`, `.firebaserc` — Firebase Hosting sozlamasi — YANGI
- `firestore.rules` — Firestore xavfsizlik qoidalari — YANGI
- `netlify.toml` — Netlify sozlamasi — YANGI

Firebase konfiguratsiyasi (`firebaseConfig`) endi `index.html` ichida
emas, alohida **`firebase-config.js`** faylida turadi — `project-89305b2b-3a51-44ac-99d`
loyihasiga ulangan holda. Boshqa Firebase loyihasiga ulamoqchi bo'lsangiz,
faqat shu faylni Firebase konsolidagi ("Project settings → Your apps")
o'z qiymatlaringiz bilan almashtiring — `index.html`ga tegishning
hojati yo'q. `index.html` uni `<script src="firebase-config.js"></script>`
orqali chaqiradi, shuning uchun ikkala fayl **bir xil papkada** turishi shart.

---

## 1-QISM: Firebase tomonini sozlash (bulutli saqlash uchun)

Bu qism **ikkala** deploy usuli (Firebase yoki Netlify) uchun ham kerak,
chunki ma'lumotlar bazasi (Firestore) baribir Firebase'da turadi.

1. https://console.firebase.google.com ga kiring, `project-89305b2b-3a51-44ac-99d`
   loyihasini oching (agar bo'lmasa, xuddi shu nom bilan yangi loyiha
   yarating va `index.html` dagi `firebaseConfig` qiymatlarini
   Firebase konsolidagi "Project settings → Your apps" bo'limidan
   olingan qiymatlar bilan almashtiring).
2. Chap menyudan **Build → Authentication** ga o'ting → **Get started**.
   "Sign-in method" bo'limida **Anonymous** provayderini yoqing (Enable).
   — Sayt `signInAnonymously()` orqali kiradi, shuning uchun bu shart.
3. Chap menyudan **Build → Firestore Database** ga o'ting → **Create database**.
   Istalgan hudud (masalan `eur3`) tanlang, "Start in production mode"
   ni tanlang (xavfsizlik qoidalarini o'zim tayyorladim, pastda).

### Xavfsizlik qoidalarini joylash
`firestore.rules` faylidagi qoidalarni Firestore konsolidagi
**Rules** bo'limiga qo'lda ko'chirib qo'ying (yoki pastdagi
Firebase CLI orqali `firebase deploy --only firestore:rules`
buyrug'i bilan avtomatik yuklang). Bu qoidalar faqat tizimga
kirgan (hatto anonim) foydalanuvchilarga o'qish/yozishga ruxsat
beradi — begona odam Firestore'ga to'g'ridan-to'g'ri kira olmaydi.

---

## 2-QISM A: Firebase Hosting'ga joylash

1. Kompyuteringizda Node.js o'rnatilgan bo'lishi kerak (https://nodejs.org).
2. Terminalda (buyruqlar qatorida) Firebase CLI'ni o'rnating:
   ```
   npm install -g firebase-tools
   ```
3. Hisobingizga kiring:
   ```
   firebase login
   ```
4. Shu `tvb-sayt` papkasiga o'ting va deploy qiling:
   ```
   cd tvb-sayt
   firebase deploy
   ```
5. Buyruq tugagach terminalda **Hosting URL** chiqadi
   (masalan `https://project-89305b2b-3a51-44ac-99d.web.app`) — sayt tayyor.

Keyingi safar `index.html`ni o'zgartirsangiz, shunchaki qayta
`firebase deploy` buyrug'ini bering.

---

## 2-QISM B: Netlify'ga joylash

Ikki usul bor — biri kod bilmasdan, sichqoncha bilan; ikkinchisi buyruq
qatori orqali.

### Oddiy usul (drag-and-drop, hisob kerak)
1. https://app.netlify.com saytiga kiring (bepul ro'yxatdan o'ting).
2. Bosh sahifada **"Add new site" → "Deploy manually"** ni tanlang.
3. Shu `tvb-sayt` papkasini (ichidagi barcha fayllar bilan) sichqoncha
   bilan sudrab, ko'rsatilgan joyga tashlang.
4. Bir necha soniyada sayt onlayn bo'ladi, Netlify sizga tasodifiy
   nom bilan havola beradi (masalan `random-name-123.netlify.app`) —
   uni **Site settings → Change site name** dan xohlagan nomga
   o'zgartirishingiz mumkin.

### CLI orqali (terminal)
```
npm install -g netlify-cli
cd tvb-sayt
netlify login
netlify deploy --prod
```

**Muhim:** Netlify faqat statik fayllarni joylaydi — ma'lumotlar bazasi
baribir 1-qismda sozlagan Firebase Firestore'da saqlanadi. Ya'ni sayt
Netlify'da tursa ham, Firebase'dagi "Anonymous" autentifikatsiya va
Firestore qoidalarini albatta sozlab qo'yish shart.

---

## 3-QISM: Oflayn (internet o'chganda ham ishlash) qanday amalga oshirilgan

`sw.js` (Service Worker) sayt birinchi marta onlayn ochilganda
`index.html`, `manifest.json`, `icon.svg` fayllarini brauzer keshiga
saqlab qo'yadi. Shundan keyin:

- Internet o'chsa ham, sayt havolasini ochsangiz — sahifa **keshdan**
  yuklanadi (oq/bo'sh ekran chiqmaydi).
- Ma'lumotlarni ko'rish/kiritish davom etadi, chunki ular
  `localStorage`da ham saqlanib boriladi.
- Internet qaytganda, kiritilgan o'zgarishlar avtomatik Firestore'ga
  (bulutga) yuboriladi — buni `index.html` ichidagi mavjud
  `queueCloudSave` / `doCloudSave` funksiyalari allaqachon bajaradi,
  men bunga tegmadim.

**Diqqat:** `index.html`ni keyinchalik yangilasangiz, `sw.js` faylidagi
`CACHE_VERSION` qiymatini albatta o'zgartiring (masalan `"v1"` dan
`"v2"`ga), aks holda foydalanuvchilar brauzerida eski nusxa
keshlangancha qolib ketishi mumkin.

---

## Tez-tez uchraydigan muammolar

- **Sayt ochiladi, lekin ma'lumotlar saqlanmaydi** → Firebase konsolida
  Anonymous autentifikatsiya yoqilmagan yoki Firestore qoidalari
  noto'g'ri joylangan bo'lishi mumkin (1-qismga qarang).
- **Netlify'da sayt ochiladi, lekin bulutga sinxronlanmaydi** → bu
  normal holat emas, chunki Firebase konfiguratsiyasi to'g'ridan-to'g'ri
  `index.html` ichida — domenlar cheklovi yo'q. Brauzer konsolida
  (F12 → Console) xatolikni tekshiring.
- **Ikonka/manifest ko'rinmayapti** → `manifest.json` va `icon.svg`
  fayllari `index.html` bilan **bir xil papkada** joylashganiga
  ishonch hosil qiling.
