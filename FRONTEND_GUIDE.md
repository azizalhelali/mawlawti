# Frontend Guide - لوحتي

## 📐 بنية المشروع

```
src/
├── main.tsx              # نقطة دخول + Service Worker registration
├── App.tsx               # المكون الرئيسي
│
├── pages/                # الصفحات الرئيسية
│   ├── LoginPage.tsx     # صفحة الدخول والتسجيل
│   ├── DashboardPage.tsx # الواجهة الرئيسية
│   └── dashboard/        # صفحات الـ Dashboard
│       ├── HomePage.tsx
│       ├── CustomersPage.tsx
│       ├── ReviewBoxPage.tsx
│       └── SettingsPage.tsx
│
├── components/           # مكونات قابلة لإعادة الاستخدام
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   └── RegisterForm.tsx
│   │
│   └── layout/
│       ├── BottomNavigation.tsx
│       └── ProfileSheet.tsx
│
├── context/              # Context API للحالة
│   ├── AuthContext.tsx   # إدارة المصادقة والملفات
│   └── ThemeContext.tsx  # إدارة الوضع الليلي
│
├── api/                  # التواصل مع Backend
│   └── client.ts         # API client مع JWT handling
│
└── styles/               # CSS global و صفحات معينة
    ├── global.css
    ├── auth.css
    ├── dashboard.css
    └── ...
```

---

## 🎨 الهوية البصرية

### CSS Variables
```css
/* الألوان */
--color-bg           /* خلفية الصفحة */
--color-bg-secondary /* خلفية ثانوية */
--color-text         /* النص الأساسي */
--color-text-secondary /* النص الثانوي */
--color-border       /* الحدود */
--color-primary      /* اللون الأساسي */
--color-accent       /* اللون الإضافي (ذهبي) */

/* المسافات */
--space-xs, --space-sm, --space-md, --space-lg, --space-xl, --space-2xl

/* الزوايا */
--radius-sm, --radius-md, --radius-lg

/* الظلال */
--shadow-sm, --shadow-md, --shadow-lg
```

### الوضع الليلي (Dark Mode)
- **الافتراضي:** وضع داكن
- **التبديل:** في الإعدادات
- **التخزين:** localStorage

### الاتجاه (RTL)
- **الافتراضي:** عربي (RTL)
- **في HTML:** `dir="rtl"`
- **في CSS:** استخدم `inset-inline` بدل `left/right`

---

## 🔐 المصادقة (Authentication)

### AuthContext
توفر:
- `isAuthenticated` — هل المستخدم مسجل دخول
- `loading` — جاري التحميل
- `user` — بيانات المستخدم
- `profile` — الملف الشخصي النشط
- `profiles` — قائمة كل الملفات
- `login()` — دخول بكلمة مرور
- `register()` — تسجيل حساب جديد
- `logout()` — تسجيل خروج
- `switchProfile()` — تبديل الملفات

### استخدام:
```tsx
import { useAuth } from '../context/AuthContext'

function MyComponent() {
  const { isAuthenticated, profile, login, logout } = useAuth()

  return (
    <div>
      {isAuthenticated && <p>مرحباً بك {profile?.name}</p>}
      <button onClick={() => logout()}>خروج</button>
    </div>
  )
}
```

---

## 🌙 الوضع الليلي (Theme)

### ThemeContext
توفر:
- `darkMode` — هل الوضع الليلي مفعل
- `toggleDarkMode()` — تبديل الوضع

### استخدام:
```tsx
import { useTheme } from '../context/ThemeContext'

function MyComponent() {
  const { darkMode, toggleDarkMode } = useTheme()

  return (
    <button onClick={toggleDarkMode}>
      {darkMode ? '☀️ فاتح' : '🌙 داكن'}
    </button>
  )
}
```

---

## 🔌 API Client

```tsx
import { api } from '../api/client'

// GET request
const { data } = await api.get('/profiles')

// POST request
const { data } = await api.post('/auth/login', {
  email: 'user@example.com',
  password: 'password'
})

// PUT request
const { data } = await api.put('/profiles/123/name', {
  name: 'new name'
})

// DELETE request
const { data } = await api.delete('/profiles/123')
```

**ملاحظة:** كل requests تضيف JWT token تلقائياً من localStorage

---

## 📱 المكونات الرئيسية

### LoginPage
- عرض شاشة الدخول والتسجيل
- استقبال email + password
- عرض قوة كلمة المرور (عند التسجيل)

### DashboardPage
- الشاشة الرئيسية بعد الدخول
- شريط التنقل السفلي (4 tabs)
- ProfileSheet لاختيار الملف

### BottomNavigation
- تنقل بين الصفحات الأربعة
- أيقونات + نصوص
- تحديد الصفحة النشطة

### ProfileSheet
- قائمة بالملفات الشخصية
- اختيار الملف النشط
- تبديل الملف (تلقائياً يعدل JWT)
- زر تسجيل الخروج

---

## 🚀 الخطوات التالية

### المرحلة 3.1: تكميل Dashboard
- [ ] صفحة الرئيسية (بطاقات الملخص)
- [ ] صفحة العملاء (قائمة + تفاصيل)
- [ ] صفحة صندوق المراجعة (عرض المحتوى مع الموافقة)
- [ ] صفحة الإعدادات الشاملة

### المرحلة 3.2: المكونات المتقدمة
- [ ] Bottom Sheet محسّن (drag to dismiss)
- [ ] Review Box item (مع تفسير AI)
- [ ] Modal للتعديل والموافقة
- [ ] Form component منفصل

### المرحلة 3.3: الحالات الخاصة
- [ ] Error boundaries
- [ ] Loading skeletons
- [ ] Empty states
- [ ] Offline mode

---

## 🧪 الاختبار المحلي

```bash
# بدء server
npm run dev

# يفتح على:
# http://localhost:5173 (Vite dev server)
# Backend: http://localhost:3000 (Cloudflare Workers)
```

**جرّب:**
1. التسجيل بـ البريد وكلمة مرور قوية
2. الدخول
3. اختيار ملف مختلف
4. تعديل الإعدادات
5. تسجيل الخروج

---

## 🎯 Accessibility (إمكانية الوصول)

### ما تم تطبيقه:
✅ صيغة semantic HTML
✅ Labels لكل input
✅ ARIA attributes حيث لزم
✅ Keyboard navigation (Tab, Enter)
✅ Color contrast (WCAG AA)

### ما يتبقى:
- [ ] Screen reader testing
- [ ] Focus management
- [ ] Error announcements

---

## 📊 الإحصائيات

| المقياس | العدد |
|--------|-------|
| صفحات | 5 |
| مكونات | 6 |
| Contexts | 2 |
| CSS files | 5 |
| Lines of TypeScript | ~1,500 |

---

## 🔗 الملفات المرجعية

- `index.html` — الـ HTML الأساسي
- `public/manifest.json` — PWA manifest
- `public/sw.js` — Service Worker
- `.env.development.local` — متغيرات التطوير
- `vite.config.ts` — إعدادات Vite

---

**الحالة:** 3/5 مراحل مكتملة (60%)
**المرحلة الحالية:** Frontend الأساسي جاهز للاختبار
