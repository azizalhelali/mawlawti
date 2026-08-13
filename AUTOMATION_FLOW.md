# تدفق الأتمتة والجدولة - لوحتي

## 📋 دورة حياة المحتوى الأسبوعي

### **السبت 10 ص:**
```
وكيل النمو الذكي يولّد محتوى الأسبوع القادم:
├── 3-4 منشورات إنستقرام
├── 5-7 تغريدات إكس
└── 1 نيوزلتر بريد
```

**→ كل منشور** يظهر بـ **صندوق المراجعة** بشكل منفصل

---

## 🔄 دورة الموافقة (Review Box Flow)

```
وكيل النمو يولّد محتوى
        ↓
صندوق المراجعة يعرضه
        ↓
┌───────────────────────────────────────────┐
│ كل منشور يعرض:                             │
│ ✏️ النص المقترح                            │
│ 💡 ليش كتبته بالطريقة دي (تفسير AI)        │
│ 📅 يوم + ساعة الجدولة المقترح              │
│ [✅ موافقة] [✏️ تعديل] [❌ رفض]            │
└───────────────────────────────────────────┘
        ↓
المستخدم يقرر:
├─ ✅ موافقة → محتوى ينتقل لـ "مجدول"
├─ ✏️ تعديل → يعدّل النص + يترك ملاحظة
│           → يُحفظ كـ "تعديل معتمد"
└─ ❌ رفض → يُحذف من صندوق المراجعة
```

---

## ⏰ آلية الجدولة التلقائية

### **البيانات المحفوظة:**

```
review_box_item {
  id: "uuid"
  status: "approved" // ✅ بعد موافقة المستخدم
  content: "نص المنشور"
  scheduled_for: "2025-08-18T09:15:00Z" // التاريخ والوقت المحدد
  platform: "instagram" // أو "x", "email"
  user_edits: "null" // أو النص المعدّل لو عدّل
  ai_reasoning: "شرح لماذا اختار الوكيل هذا" // مسجّل للتعلم
}
```

### **الخطوة الثانية: النشر التلقائي**

**كل ساعة، Cloudflare Cron يشتغل:**

```
1. البحث عن محتوى مجدول:
   SELECT * FROM review_box_items
   WHERE status = 'approved'
   AND scheduled_for <= NOW()
   AND NOT published_at
   
2. لكل منشور بالنتيجة:
   ├─ إرسال البيانات للـ API الخاص بالمنصة
   │  └─ Instagram: استخدم INSTAGRAM_ACCESS_TOKEN
   │  └─ X: استخدم X_BEARER_TOKEN
   │  └─ Email: استخدم Cloudflare Email service
   │
   ├─ سجّل في published_content:
   │  ├─ platform_post_id (الـ ID من المنصة)
   │  ├─ published_at (الوقت الفعلي)
   │  └─ content_text (النص كما نُشر)
   │
   ├─ حدّث review_box_item:
   │  └─ status = 'published'
   │
   ├─ سجّل بـ audit_log:
   │  └─ action: "CONTENT_PUBLISHED"
   │
   └─ أرسل تنبيه للمستخدم:
      └─ "تم النشر ✓ على الساعة 09:15 AM بنجاح"
```

---

## 📊 مثال عملي: أسبوع كامل

### **السبت 10 ص: التوليد**
```
الوكيل يولّد:
- Instagram post #1: الاثنين 8:47 ص
- Instagram post #2: الأربعاء 12:23 م
- X tweet #1: الاثنين 9:15 ص
- X tweet #2: الأربعاء 1:15 م
- X tweet #3: الجمعة 7:33 م
- Newsletter: الثلاثاء 8:08 ص
```

### **الأحد - الاثنين: المراجعة**
```
المستخدم يراجع كل منشور:

📱 Instagram post #1
├─ النص: "كيف تدير فريق مختلط الثقافات؟..."
├─ التاريخ/الوقت: الاثنين 8:47 ص
├─ ليش: "ركّزت على احترام الفروقات لأن هذا كان أكثر تفاعل الأسبوع الماضي"
└─ [✅ موافقة] ← ينتقل لـ "مجدول"

🐦 X tweet #1
├─ النص: "Quick tip: الأسبوع الكسول = أفضل وقت للـ 1-on-1 meetings"
├─ التاريخ/الوقت: الاثنين 9:15 ص
├─ ليش: "تغريدات قصيرة بالصباح = أعلى engagement"
└─ [✏️ تعديل] ← يعدّل: "أفضل وقت للـ 1-on-1" (كلمات أقل)
  └─ يكتب: "أقصر وأوضح" ← يُحفظ كـ معتمد
```

### **الاثنين 8:47 ص: النشر الأول**
```
Cron يشتغل:
✅ Instagram post #1 ننشر تلقائياً
   - platform_post_id: 18123456789
   - published_at: 2025-08-18T08:47:03Z
   - status: published
   - audit_log: "CONTENT_PUBLISHED"
   - إشعار للمستخدم: "✅ تم النشر على Instagram الساعة 8:47 ص"

✅ X tweet #1 ننشر تلقائياً
   - platform_post_id: 1694876543210
   - published_at: 2025-08-18T09:15:02Z
   - status: published
   - audit_log: "CONTENT_PUBLISHED"
   - إشعار: "✅ تم النشر على X الساعة 9:15 ص"
```

### **الثلاثاء 8:08 ص: النيوزلتر**
```
Cron يشتغل:
✅ Newsletter ننشر تلقائياً
   - استخدم email template
   - send_list: المشتركين
   - published_at: 2025-08-19T08:08:01Z
   - إشعار: "✅ تم إرسال النيوزلتر ل 145 مشترك"
```

---

## 🤖 حلقة التعلم المستمرة

### **عندما توافق على منشور:**
```
learning_log {
  profile_id: "user-profile-1"
  review_item_id: "item-uuid"
  original_output: "نص الوكيل الأصلي"
  user_decision: "approved"
  user_edits: null // لم يعدّل
  user_feedback: null
  learned_at: "2025-08-18T10:00:00Z"
}

→ الوكيل يتعلم: هذا النمط يعجبك
```

### **عندما تعدّل:**
```
learning_log {
  profile_id: "user-profile-1"
  review_item_id: "item-uuid"
  original_output: "كيف تدير فريق مختلط الثقافات؟..."
  user_decision: "edited"
  user_edits: "كيف تدير فريق متنوع البيئات؟..."
  user_feedback: "الكلمات الأخيرة أقوى"
  learned_at: "2025-08-18T10:00:00Z"
}

→ الوكيل يتعلم: الأسلوب الأقوى يعجبك أكثر
```

### **عندما ترفض:**
```
learning_log {
  profile_id: "user-profile-1"
  review_item_id: "item-uuid"
  original_output: "منشور طويل جداً..."
  user_decision: "rejected"
  user_feedback: "طويل جداً، اختصر"
  feedback_category: "length"
  learned_at: "2025-08-18T10:00:00Z"
}

→ الوكيل يتعلم: اختصر المنشورات المرات القادمة
→ المرة الثانية يكتب نسخة أقصر
→ المرة الثالثة يكتب نسخة أقصر أكثر
```

---

## 🔔 نظام الإشعارات

### **Types of Notifications:**

```
notification {
  type: "content_ready" // محتوى جاهز بصندوق المراجعة
  message: "محتوى جديد انتظر الموافقة: 7 منشورات"
  priority: "high"
}

notification {
  type: "content_published" // تم النشر
  message: "✅ تم النشر على Instagram الساعة 9:15 ص"
  priority: "info"
}

notification {
  type: "engagement_reply" // رد على تعليق بانتظار الموافقة
  message: "رد على تعليق من @user_123 بانتظار الموافقة"
  priority: "high"
}

notification {
  type: "customer_followup" // عميل بحاجة متابعة
  message: "عميل 'Acme Corp' لم يتواصل معك منذ 7 أيام"
  priority: "high"
}
```

---

## ⚙️ Cron Jobs (في Cloudflare Workers)

```typescript
// Every hour
export async function scheduled(event: ScheduledEvent, env: Env) {
  // 1. Publish scheduled content
  await publishScheduledContent(env.DB, env.KV_SESSIONS)
  
  // 2. Fetch engagement comments
  await fetchEngagementComments(env.DB, env.INSTAGRAM_ACCESS_TOKEN, env.X_BEARER_TOKEN)
  
  // 3. Generate engagement reply suggestions
  await generateEngagementReplies(env.DB, env.CLAUDE_API_KEY)
}

// Every Saturday 10 AM
export async function generateWeeklyContent(event: ScheduledEvent, env: Env) {
  // Call growth agent
  await generateWeeklyContentPlan(env.DB, env.CLAUDE_API_KEY)
}

// Every 30 minutes (update growth metrics)
export async function updateGrowthMetrics(event: ScheduledEvent, env: Env) {
  // Fetch follower counts from platforms
  // Store in growth_metrics table
}
```

---

## 📊 Dashboard Statistics

الشاشة الرئيسية تعرض:

```
📦 محتوى بانتظار الموافقة: 7 منشورات
📅 محتوى مجدول للنشر: 12 منشور
✅ محتوى منشور هذا الأسبوع: 28 منشور
💬 تعليقات بانتظار الرد: 3
👥 عملاء يحتاجون متابعة: 2
```

---

## 🛡️ Safety Guarantees

✅ **لا يوجد نشر عشوائي** — كل شيء بموافقتك
✅ **لا يوجد رد تلقائي** على التعليقات بدون موافقة
✅ **تتبع كامل** — audit log لكل عملية
✅ **حلقة تعلم شفافة** — ترى ليش الوكيل فعل كذا
✅ **إمكانية الإلغاء** — حتى بعد الموافقة، قبل النشر

---

## 🚀 Implementation Checklist

- [x] review_box_items table
- [x] published_content table
- [x] audit_log table
- [ ] Cron job scheduling
- [ ] Platform API integrations (Instagram, X)
- [ ] Email sending service
- [ ] Notification system
- [ ] Growth metrics tracking
- [ ] Learning log processing
