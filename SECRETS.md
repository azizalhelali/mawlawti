# Cloudflare Secrets Management - لوحتي

كل المفاتيح والبيانات الحساسة تُخزَّن بـ **Cloudflare Secrets** (مشفّرة)، وليس في الكود أو ملفات .env.

## 🔐 الأسرار المطلوبة

### 1️⃣ المصادقة والأمان (إلزامي)

```bash
# JWT Secret (مفتاح توقيع الـ tokens) — مفتاح عشوائي قوي، أقل 32 حرف
wrangler secret put JWT_SECRET
# مثال: your_super_secret_jwt_key_min_32_chars_example

# Encryption Key — لتشفير الـ tokens الحساسة
wrangler secret put ENCRYPTION_KEY
# مثال: your_encryption_key_min_32_chars_example_value
```

### 2️⃣ Google Integration (لإدارة العملاء بـ Google Sheets)

```bash
# Google Service Account JSON
# من: https://console.cloud.google.com → Service Accounts
# دوّن الـ private key والـ project_id
wrangler secret put GOOGLE_SERVICE_ACCOUNT_JSON
# مثال: {"type":"service_account","project_id":"mawlawti-project",...}

# Google Sheets API Key (اختياري إضافي، معظم الحالات Service Account يكفي)
wrangler secret put GOOGLE_SHEETS_API_KEY
```

### 3️⃣ Claude AI (للوكيل الذكي)

```bash
# من: https://console.anthropic.com/
wrangler secret put CLAUDE_API_KEY
# مثال: sk-ant-abcdefg123456...
```

### 4️⃣ Instagram/Meta Integration

```bash
# Access Token (طويل الأجل)
# من: Meta Developers → Apps → Your App → Permissions
wrangler secret put INSTAGRAM_ACCESS_TOKEN
# مثال: EAA...

# Business Account ID
# من: Instagram Settings → Accounts
wrangler secret put INSTAGRAM_BUSINESS_ACCOUNT_ID
# مثال: 123456789123456
```

### 5️⃣ X/Twitter Integration

```bash
# من: https://developer.twitter.com/
wrangler secret put X_API_KEY
wrangler secret put X_API_SECRET
wrangler secret put X_ACCESS_TOKEN
wrangler secret put X_ACCESS_TOKEN_SECRET
wrangler secret put X_BEARER_TOKEN
```

---

## 🛠️ كيفية إعدادها

### الخطوة 1: التحقق من Cloudflare login

```bash
wrangler login
```

### الخطوة 2: إضافة كل سر (سيطلب منك إدخال القيمة)

```bash
wrangler secret put JWT_SECRET
# → يفتح محرر نص، أدخل المفتاح واضغط Ctrl+D (أو Cmd+D على Mac)
```

### الخطوة 3: التحقق (في development)

```bash
wrangler dev  # سيحمل كل الأسرار من Cloudflare
```

---

## 🔄 تحديث أو حذف سر

```bash
# حذف سر قديم
wrangler secret delete JWT_SECRET

# تحديث (فقط أعد إنشاؤه)
wrangler secret put JWT_SECRET
```

---

## ⚠️ نقاط أمان حرجة

1. **لا توضع الأسرار في:** .env, .env.local, .gitignore, أو أي ملف كود
2. **لا تُطبع الأسرار:** بأي console.log أو error messages
3. **هي محدودة على Cloudflare Secrets:** كل سر يُطلب فقط عند الحاجة بالـ Worker
4. **التبديل بين Production و Development:**
   ```bash
   # Development (local)
   wrangler dev

   # Production (بعد الدفع)
   wrangler publish --env production
   ```

---

## 🔍 التحقق من السرار المخزّنة

```bash
# قائمة بأسماء الأسرار (بدون القيم)
wrangler secret list
```

---

## 🚀 الخطوة التالية

بعد إضافة كل الأسرار:
1. جرّب الـ API endpoints المحلية
2. اختبر المصادقة (Register + Login)
3. تأكد من عدم ظهور الأسرار في أي log

أي استفسار حول الأسرار، عدل هذا الملف أو تواصل مباشرة!
