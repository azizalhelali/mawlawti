# شروع سريع - لوحتي

## 🚨 المشاكل الشائعة وحلولها

### المشكلة: شاشة فارغة / معلقة

**الحل:**

### 1️⃣ تثبيت المكتبات (أول مرة فقط)

```bash
cd /Users/aziz/Desktop/ملفاتي/تطبيقاتي/لوحتي
npm install
```

⏳ **قد يأخذ 2-3 دقايق** — اصبر ✋

---

### 2️⃣ تشغيل في Terminal منفصلة

**Terminal 1: Frontend**
```bash
npm run dev
```

**يجب ترى:**
```
  VITE v5.0.10  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

👉 **افتح الرابط:** http://localhost:5173

---

**Terminal 2: Backend (في نفس المشروع)**
```bash
wrangler dev
```

**يجب ترى:**
```
 ⛅ wrangler 3.26.0
 ✨ Compiled Worker successfully
 ▲ [Server] listening at http://localhost:3000
```

---

### 3️⃣ تحقق من:

- ✅ كل Terminal يشتغل بدون errors
- ✅ Frontend على `http://localhost:5173`
- ✅ Backend على `http://localhost:3000`
- ✅ تفتح البراوزر على الـ Frontend URL

---

## 🔍 لو ما شغّل Frontend

### خطأ: "npm: command not found"
```bash
# تحقق من تثبيت Node.js
node --version
npm --version

# لو ما عندك Node.js: https://nodejs.org/
```

### خطأ: "Cannot find module"
```bash
# احذف node_modules وثبت من جديد
rm -rf node_modules package-lock.json
npm install
```

### خطأ: "Port 5173 in use"
```bash
# غيّر الـ port بـ vite.config.ts
# أو أوقف البرنامج على الـ port

# ابحث عن العملية:
lsof -i :5173

# أوقفها (استبدل PID):
kill -9 <PID>
```

---

## 🛠️ Troubleshooting

### الشاشة بيضاء / فارغة؟
1. افتح **Developer Tools** (F12 أو Cmd+Option+I)
2. اذهب لـ **Console** tab
3. شوف الـ errors اللي تطلع
4. شارك الـ error معي

### "Failed to fetch" عند الدخول؟
- Backend مو running على `http://localhost:3000`
- شغّل `wrangler dev` بـ Terminal ثانية

### Dark mode ما يشتغل؟
- افتح Console وتحقق: `localStorage.getItem('dark_mode')`
- يجب يرجع `"true"` أو `"false"`

### Profile sheet ما تطلع؟
- اضغط على الصورة الدائرية بأعلى يسار الشاشة (كل مرة)

---

## ✅ الخطوات الأساسية (نسخ-الصق)

```bash
# 1. افتح Terminal
cd /Users/aziz/Desktop/ملفاتي/تطبيقاتي/لوحتي

# 2. ثبت المكتبات (أول مرة فقط)
npm install

# 3. شغّل Frontend
npm run dev

# 4. في Terminal ثانية
wrangler dev

# 5. افتح البراوزر:
# http://localhost:5173
```

---

## 🧪 الاختبار بعد التشغيل

### جرّب دي:

1. **روح الرابط:** http://localhost:5173
   - يجب ترى صفحة تسجيل الدخول بوضع داكن

2. **ادخل بيانات:**
   - البريد: `test@example.com`
   - كلمة المرور: `TestPass123!@#`

3. **اضغط Register:**
   - يجب ترى رسالة نجاح أو error

4. **لو نجح التسجيل:**
   - روح على Login
   - ادخل نفس البيانات
   - يجب يدخلك للـ Dashboard

5. **بـ Dashboard:**
   - شوف 4 icons بـ الأسفل (أيقونات التنقل)
   - اضغط على أيقونة الملف الشخصي (يسار الـ header)
   - يجب تطلع قائمة الملفات

---

## 🆘 لو ما اتحل المشكلة:

1. **خذ screenshot من:**
   - شاشة الـ Terminal (كل الـ errors)
   - شاشة Browser console (F12)

2. **شارك معي:**
   - الـ error messages الدقيقة
   - والخطوات اللي اتبعتها

---

## 💡 Tips

- **Keep terminals open** — لا تغلق أي terminal أثناء الـ development
- **Ctrl+C** — لتوقيف server (بعدين ممكن تشغّله تاني)
- **Hard refresh:** Ctrl+Shift+R (أو Cmd+Shift+R على Mac)
- **Clear cache:** اضغط Cmd+Shift+Delete في البراوزر

---

**Status:** 🔧 Ready to test!
