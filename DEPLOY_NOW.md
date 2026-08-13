# نشر فوري على Cloudflare Pages

## ⚡ طريقة سريعة (10 دقايق)

### الخطوة 1: تسجيل الدخول لـ Cloudflare

```bash
wrangler login
```

- يفتح صفحة browser
- اضغط "Allow"
- تعود للـ Terminal

---

### الخطوة 2: بناء التطبيق

```bash
npm run build
```

✅ يجب تشوف:
```
dist/
├── index.html
├── assets/
└── ...
```

---

### الخطوة 3: نشر على Cloudflare Pages

```bash
wrangler pages deploy dist
```

⏳ **الانتظار 1-2 دقيقة**

✅ بعد ما ينتهي، يعطيك رابط مثل:
```
✨ Deployment complete! 
  URL: https://xxxxx.pages.dev
  Status: success ✅
```

---

## 🎯 بعد النشر

1. **انسخ الـ URL** من الـ Terminal
2. **افتحه بأي براوزر**
3. **جرّب التطبيق!**

---

## ⚠️ ملاحظة مهمة

**الـ Backend ما يشتغل إلا محلياً**

لو جربت الـ Login/Register بالـ Production URL:
- ❌ يطلع خطأ "Cannot reach API"

**الحل المؤقت:**
```
بدل VITE_API_URL في .env من:
VITE_API_URL=http://localhost:3000

لـ:
VITE_API_URL=http://localhost:3000
```

ثم build و deploy من جديد:
```bash
npm run build
wrangler pages deploy dist
```

---

## 🔧 لو ما شتغل

### خطأ: "wrangler not found"
```bash
npm install -g wrangler
```

### خطأ: "Not authenticated"
```bash
wrangler logout
wrangler login
```

### خطأ: "dist folder not found"
```bash
npm run build
```

---

**Status:** 🚀 جاهز للنشر!
