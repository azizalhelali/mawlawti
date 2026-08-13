# دليل الإعداد - لوحتي (Mawlawti)

## ✅ تم إنجازه حتى الآن

### المرحلة 1: البنية الأساسية ✓
- [x] بنية المشروع الكاملة (folders + config files)
- [x] `package.json` مع كل المكتبات المطلوبة
- [x] `wrangler.toml` للتكوين مع Cloudflare
- [x] TypeScript configuration (`tsconfig.json`)
- [x] Vite config للـ Frontend build

### المرحلة 2: قاعدة البيانات D1 ✓
- [x] Migration 1: جداول المصادقة والـ Users
  - `users` - حسابات المستخدمين
  - `passkey_credentials` - WebAuthn credentials
  - `totp_secrets` - 2FA (TOTP) backup
  - `sessions` - JWT sessions
  - `login_attempts` - لـ rate limiting

- [x] Migration 2: الملفات الشخصية (Profiles)
  - `profiles` - ملفات المشروع والشخصي المنفصلة
  - `api_keys` - مفاتيح منفصلة لكل ملف
  - `profile_settings` - إعدادات كل ملف (مظهر، إشعارات)

- [x] Migration 3: المحتوى وصندوق المراجعة
  - `review_box_items` - محتوى بانتظار الموافقة
  - `published_content` - محتوى منشور
  - `engagement_comments` - تعليقات من المتابعين
  - `engagement_replies` - ردود الوكيل المقترحة
  - `tasks` - المهام اليومية

- [x] Migration 4: إدارة العملاء (CRM)
  - `customers` - بيانات العملاء
  - `customer_interactions` - سجل التواصل

- [x] Migration 5: الوكيل الذكي والتدقيق
  - `agent_knowledge` - مستندات وتعليمات الوكيل
  - `agent_learning_log` - حلقة التعلم من قراراتك
  - `audit_log` - سجل كل العمليات
  - `growth_metrics` - إحصائيات النمو

---

## 🔧 المرحلة الحالية: نظام المصادقة

### تم إنجازه:
- [x] JWT Manager - إنشاء والتحقق من JWT tokens
- [x] Password utilities - hash، verify، وفحص القوة
- [x] Auth middleware - للتحقق من الـ Authorization header
- [x] AuthService - الخدمة الرئيسية للمصادقة:
  - `registerUser()` - تسجيل حساب جديد + إنشاء profiles افتراضية
  - `loginWithPassword()` - دخول بكلمة مرور + rate limiting
  - `refreshAccessToken()` - تحديث access token
  - Rate limiting protection (5 محاولات فاشلة = قفل مؤقت)

### المتبقي:
- [ ] WebAuthn/Passkey registration و verification (simplewebauthn)
- [ ] TOTP 2FA generation و verification (speakeasy)
- [ ] API endpoints للمصادقة (register, login, refresh, logout)
- [ ] Session management (KV storage)
- [ ] Device detection وتنبيهات

---

## 🚀 الخطوات التالية

### 1. إعداد البيئة المحلية

```bash
# تثبيت المكتبات
npm install

# إنشاء قاعدة البيانات المحلية
wrangler d1 create mawlawti-db --local

# تطبيق ال migrations
npm run db:migrate
```

### 2. إعداد Cloudflare Secrets
```bash
# ستحتاج لتعيين هذي في wrangler.toml بعد الإنشاء
wrangler secret put JWT_SECRET        # مفتاح عشوائي قوي
wrangler secret put ENCRYPTION_KEY    # لتشفير الـ tokens
# غيرها ستُضاف لاحقاً (Google, Claude, Instagram, etc)
```

### 3. أكمل نظام المصادقة
- [ ] تنفيذ WebAuthn (الخطوة الحرجة للأمان)
- [ ] تنفيذ TOTP 2FA
- [ ] API endpoints للـ registration و login
- [ ] Bottom Sheet لاختيار الملف الشخصي

### 4. نظام الملفات الشخصية
- [ ] منطق التبديل بين الملفات
- [ ] عزل البيانات بكل استعلام
- [ ] صور شخصية لكل ملف

### 5. الواجهة الأمامية
- [ ] تصميم صفحات الدخول والتسجيل
- [ ] الشاشات الرئيسية (4 tabs + تعمّق)
- [ ] RTL + وضع داكن
- [ ] PWA manifest + service worker

---

## 📋 ملاحظات مهمة

### الأمان:
✅ **لا تُخزِّن مفاتيح API في الكود** — كل شيء بـ Cloudflare Secrets
✅ **لا مفاتيح في Frontend** — كل API calls تمر عبر Cloudflare Workers
✅ **Rate limiting** — محمي ضد brute force attacks
✅ **Session tokens قصيرة العمر** — 15 دقيقة للـ access token

### البيانات:
- Google Sheets = مصدر الحقيقة الوحيد للعملاء (لا نسخة مكررة)
- D1 = بيانات التطبيق الأخرى (مهام، محتوى، سجل)
- KV = cache + sessions (سريع جداً)
- R2 = مستندات الوكيل الكبيرة

---

## 📞 التواصل

عند الحاجة لتوضيح أي نقطة أو قرار تقني، تواصل مباشرة!
