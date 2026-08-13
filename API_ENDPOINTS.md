# API Endpoints Documentation - لوحتي

جميع الـ endpoints توضّح بالتفصيل مع أمثلة curl و الـ response.

---

## 🔐 Authentication Endpoints

### 1. POST `/api/auth/register` - تسجيل حساب جديد

**Description:** تسجيل حساب جديد مع كلمة مرور. ينشئ تلقائياً ملفي "المشروع" و"الشخصي".

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!@#"
}
```

**Requirements:**
- Email: صيغة بريد صحيحة
- Password: min 8 chars, uppercase + lowercase + numbers + special chars

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "user_id": "uuid-here",
    "message": "User registered successfully. Set up Passkey in next step."
  },
  "timestamp": "2025-08-12T10:00:00Z"
}
```

**Error Response (400):**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Email already registered"
  },
  "timestamp": "2025-08-12T10:00:00Z"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "aziz@example.com",
    "password": "SecurePass123!@#"
  }'
```

---

### 2. POST `/api/auth/login` - دخول بكلمة مرور

**Description:** دخول باستخدام البريد وكلمة المرور. نتيجتها access token و refresh token.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!@#"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "message": "Login successful"
  },
  "timestamp": "2025-08-12T10:00:00Z"
}
```

**Error Response (401):**
```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Invalid credentials"
  },
  "timestamp": "2025-08-12T10:00:00Z"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "aziz@example.com",
    "password": "SecurePass123!@#"
  }'
```

**Rate Limiting:** 5 failed attempts per 5 minutes → temporarily locked

---

### 3. POST `/api/auth/webauthn/register-options` - توليد Passkey challenge

**Description:** الخطوة الأولى لتسجيل Passkey. ترجع challenge للـ browser.

**Request:**
```json
{
  "user_id": "uuid-from-register",
  "email": "user@example.com"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "options": {
      "challenge": "base64-encoded-challenge",
      "rp": {
        "name": "Mawlawti",
        "id": "mawlawti.com"
      },
      "user": {
        "id": "base64-user-id",
        "name": "user@example.com",
        "displayName": "user@example.com"
      },
      "pubKeyCredParams": [...]
    },
    "message": "Registration options generated. Save this challenge temporarily."
  },
  "timestamp": "2025-08-12T10:00:00Z"
}
```

---

### 4. POST `/api/auth/webauthn/register-verify` - التحقق من Passkey

**Description:** الخطوة الثانية — التحقق من الـ credential من الـ browser.

**Request:**
```json
{
  "user_id": "uuid-from-register",
  "credential": {
    "id": "credential-id",
    "rawId": "base64-raw-id",
    "response": {
      "clientDataJSON": "base64-client-data",
      "attestationObject": "base64-attestation"
    },
    "type": "public-key"
  }
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "credential_id": "credential-id",
    "message": "Passkey registered successfully"
  },
  "timestamp": "2025-08-12T10:00:00Z"
}
```

---

### 5. POST `/api/auth/webauthn/auth-options` - توليد authentication challenge

**Description:** للدخول بـ Passkey — الخطوة الأولى.

**Request:**
```json
{
  "email": "user@example.com"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "options": {
      "challenge": "base64-challenge",
      "rpId": "mawlawti.com",
      "timeout": 60000,
      "userVerification": "preferred"
    },
    "message": "Authentication options generated"
  },
  "timestamp": "2025-08-12T10:00:00Z"
}
```

---

### 6. POST `/api/auth/totp/generate` - توليد TOTP secret

**Description:** توليد سر TOTP (2FA). الـ browser يعرض QR code لـ authenticator app.

**Request:**
```json
{
  "user_id": "uuid-from-register",
  "email": "user@example.com"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "secret": "JBSWY3DPEBLW64TMMQ======",
    "qr_code": "otpauth://totp/...",
    "backup_codes": ["ABCD1234", "EFGH5678", ...],
    "message": "TOTP secret generated. Scan QR code with authenticator app."
  },
  "timestamp": "2025-08-12T10:00:00Z"
}
```

---

### 7. POST `/api/auth/totp/verify` - التحقق من TOTP

**Description:** التحقق من TOTP token وحفظ السر.

**Request:**
```json
{
  "user_id": "uuid-from-register",
  "secret": "JBSWY3DPEBLW64TMMQ======",
  "token": "123456",
  "backup_codes": ["ABCD1234", "EFGH5678", ...]
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "message": "2FA enabled successfully. Save backup codes in safe place."
  },
  "timestamp": "2025-08-12T10:00:00Z"
}
```

---

### 8. POST `/api/auth/refresh` - تحديث access token

**Description:** باستخدام refresh token، احصل على access token جديد.

**Request:**
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "access_token": "new-access-token-here",
    "message": "Token refreshed successfully"
  },
  "timestamp": "2025-08-12T10:00:00Z"
}
```

---

### 9. POST `/api/auth/logout` - تسجيل الخروج

**Description:** إنهاء الجلسة الحالية.

**Headers Required:**
```
Authorization: Bearer <access_token>
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "message": "Logged out successfully"
  },
  "timestamp": "2025-08-12T10:00:00Z"
}
```

---

## 👤 Profile Endpoints

جميع Profile endpoints تحتاج:
```
Authorization: Bearer <access_token>
```

---

### 1. GET `/api/profiles` - الحصول على كل الملفات

**Description:** قائمة بجميع ملفات المستخدم (المشروع + الشخصي).

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "profiles": [
      {
        "id": "uuid-profile-1",
        "user_id": "uuid-user",
        "name": "المشروع",
        "type": "project",
        "is_active": true,
        "description": null,
        "profile_picture": null,
        "created_at": "2025-08-12T10:00:00Z",
        "updated_at": "2025-08-12T10:00:00Z"
      },
      {
        "id": "uuid-profile-2",
        "user_id": "uuid-user",
        "name": "الشخصي",
        "type": "personal",
        "is_active": false,
        "description": null,
        "profile_picture": null,
        "created_at": "2025-08-12T10:00:00Z",
        "updated_at": "2025-08-12T10:00:00Z"
      }
    ],
    "active_profile_id": "uuid-profile-1",
    "count": 2
  },
  "timestamp": "2025-08-12T10:00:00Z"
}
```

**cURL Example:**
```bash
curl -X GET http://localhost:3000/api/profiles \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

### 2. GET `/api/profiles/current` - الملف الفعال الحالي

**Description:** معلومات الملف الفعال الآن + إعداداته.

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "profile": {
      "id": "uuid-profile-1",
      "name": "المشروع",
      "type": "project",
      "is_active": true,
      ...
    },
    "settings": {
      "id": "uuid-settings",
      "profile_id": "uuid-profile-1",
      "dark_mode": true,
      "font_size": "normal",
      "notification_settings": "{}",
      "agent_voice_tone": "professional",
      "agent_enabled": true
    }
  },
  "timestamp": "2025-08-12T10:00:00Z"
}
```

---

### 3. POST `/api/profiles/switch` - التبديل لملف آخر

**Description:** تغيير الملف الفعال الحالي.

**Request:**
```json
{
  "profile_id": "uuid-profile-2"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "message": "Profile switched successfully",
    "profile_id": "uuid-profile-2"
  },
  "timestamp": "2025-08-12T10:00:00Z"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/profiles/switch \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"profile_id": "uuid-profile-2"}'
```

---

### 4. PUT `/api/profiles/:profile_id/name` - تعديل اسم الملف

**Request:**
```json
{
  "name": "المشروع الجديد"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "message": "Profile name updated successfully"
  },
  "timestamp": "2025-08-12T10:00:00Z"
}
```

---

### 5. PUT `/api/profiles/:profile_id/picture` - صورة شخصية

**Description:** رفع صورة شخصية (Base64).

**Request:**
```json
{
  "picture_base64": "data:image/png;base64,iVBORw0KGgo..."
}
```

**Limits:**
- Max 500KB

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "message": "Profile picture updated successfully"
  },
  "timestamp": "2025-08-12T10:00:00Z"
}
```

---

### 6. GET `/api/profiles/:profile_id/settings` - إعدادات الملف

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-settings",
    "profile_id": "uuid-profile-1",
    "dark_mode": true,
    "font_size": "normal",
    "notification_settings": "{}",
    "agent_voice_tone": "professional",
    "agent_update_frequency": "weekly",
    "agent_enabled": true,
    "created_at": "2025-08-12T10:00:00Z",
    "updated_at": "2025-08-12T10:00:00Z"
  },
  "timestamp": "2025-08-12T10:00:00Z"
}
```

---

### 7. PUT `/api/profiles/:profile_id/settings` - تحديث الإعدادات

**Request (جزئي - حدّث ما تبيه فقط):**
```json
{
  "dark_mode": false,
  "font_size": "large",
  "agent_voice_tone": "casual"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "message": "Settings updated successfully"
  },
  "timestamp": "2025-08-12T10:00:00Z"
}
```

---

### 8. POST `/api/profiles` - إنشاء ملف إضافي

**Description:** إنشاء ملف جديد (مستقبلاً قد تحتاج أكثر من ملفين).

**Request:**
```json
{
  "name": "الفرع الثاني",
  "type": "project"
}
```

**Requirements:**
- `type`: "project" أو "personal" فقط
- لا يمكن وجود نفس النوع مرتين

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "profile_id": "uuid-new-profile",
    "message": "Profile created successfully"
  },
  "timestamp": "2025-08-12T10:00:00Z"
}
```

---

## 📊 Status Codes

| Code | Meaning |
|------|---------|
| 200 | ✅ Success (GET, POST, PUT) |
| 201 | ✅ Created (new resource) |
| 400 | ❌ Bad Request (validation error) |
| 401 | ❌ Unauthorized (missing/invalid token) |
| 403 | ❌ Forbidden (access denied) |
| 404 | ❌ Not Found |
| 500 | ❌ Server Error |

---

## 🔑 Using Access Token

كل request يحتاج الـ token بـ header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Token Expiration:** 15 دقيقة
**Refresh Token:** 7 أيام

---

## ⚙️ Environment Variables

تأكد من تعيين كل الـ secrets بـ Cloudflare:

```bash
wrangler secret put JWT_SECRET
wrangler secret put ENCRYPTION_KEY
# ... إلخ (انظر SECRETS.md)
```

---

## 🧪 Local Testing

```bash
# بدء التطوير
npm run dev

# Base URL
http://localhost:3000

# جرب أي endpoint:
curl http://localhost:3000/api/health
```

---

**النسخة:** v1
**آخر تحديث:** 2025-08-12
