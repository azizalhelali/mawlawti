# 🎯 لوحتي - Mawlawti

**تطبيق إدارة أعمال شخسي ذكي مع وكيل النمو AI**

## ✨ المميزات

### 🔐 الأمان
- ✅ WebAuthn + Biometric Authentication
- ✅ Two-Factor Authentication (2FA)
- ✅ Device UUID System (لا يتغير مع تغيير IP)
- ✅ Bearer Token Validation
- ✅ Audit Logging الشامل
- ✅ Device Fingerprinting

### 🤖 وكيل النمو الذكي
- 👥 **CRM Module** - إدارة العملاء والعلاقات
- 📝 **Task Management** - إدارة المهام والمشاريع
- 📢 **Marketing Intelligence** - تحليل وتسويق ذكي
- ⚙️ **Operations Dashboard** - لوحة العمليات
- 📈 **Growth Analytics** - تحليلات النمو

### 📱 توليد المحتوى
- ✨ توليد محتوى ذكي AI-powered
- 🎯 دعم منصات متعددة (Instagram, Twitter, LinkedIn, Facebook, TikTok)
- ✅ نظام الموافقة (Approval Workflow)
- 🔑 إدارة مفاتيح API آمنة

### 📊 المزامنة
- 🔄 تزامن متعدد الأجهزة
- 📱 يعمل Offline
- 💾 localStorage آمن
- 🌐 Backend Sync

### 🎨 التصميم
- 🌙 Dark Mode افتراضي
- 🔀 RTL Arabic Layout
- 📱 Responsive Design
- ⚡ Progressive Web App (PWA)

## 🚀 التثبيت والتشغيل

### المتطلبات
- Node.js 18+
- npm أو yarn

### التثبيت المحلي
```bash
npm install
npm run dev
```

يفتح على: `http://localhost:5173`

### البناء للإنتاج
```bash
npm run build
```

## 📱 التحميل على الأجهزة

### على الجوال (iOS/Android)
1. ادخل الرابط في Safari/Chrome
2. اضغط "شارك" → "Add to Home Screen"
3. التطبيق سينزل تلقائياً ✅

### على الكمبيوتر
1. ادخل الرابط في Chrome
2. اضغط رمز التحميل في الـ address bar
3. التطبيق سينزل ✅

## 🔧 التقنيات المستخدمة

- **Frontend**: React + TypeScript + Vite
- **Styling**: Inline CSS (Dark Mode)
- **Storage**: localStorage + IndexedDB
- **Backend**: Cloudflare Workers
- **Database**: Cloudflare D1
- **KV Storage**: Cloudflare KV
- **AI**: Local Ollama (llama2)
- **Authentication**: WebAuthn + TOTP

## 📊 البنية

```
src/
├── App.tsx              # تطبيق رئيسي
├── ContentGenerator.tsx  # توليد المحتوى
├── APIKeysManagement.tsx # إدارة المفاتيح
├── GrowthAgent.tsx      # وكيل النمو
└── workers/
    └── index.ts         # Cloudflare Workers API
```

## 🔒 الأمان والخصوصية

- ✅ بيانات محلية فقط (localStorage)
- ✅ تشفير Bearer Tokens
- ✅ Timestamp Validation
- ✅ Audit Logging شامل
- ✅ لا توجد cookies للتتبع
- ✅ CORS Protection

## 📝 الترخيص

جميع الحقوق محفوظة © 2026 Aziz Alhelali

---

**تم بناء هذا التطبيق بواسطة Claude AI**
Designed by Aziz Alhelali
