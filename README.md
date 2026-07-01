# LSPD Duty Tracker

نظام تتبع دوام لضباط LSPD مبني بـ Next.js + Supabase (قاعدة بيانات + تسجيل دخول عبر Discord)، ومستضاف مجاناً على Vercel.

## المزايا

- تسجيل دخول عبر Discord
- تسجيل دخول/خروج الدوام (Clock in/out) مع عداد وقت حي
- نظام رتب — الجدول يرتب الضباط تلقائياً من الأعلى رتبة للأقل
- لوحة إدارة: إضافة ضابط بيوزر الديسكورد فقط (يأخذ رتبته تلقائياً أول ما يسجل دخول)، تعديل الرتب، صلاحيات الإدارة، حذف ضابط
- تقرير ساعات الدوام (أسبوعي/شهري) لكل ضابط

---

## 1) إنشاء مشروع Supabase (مجاني)

1. روح إلى https://supabase.com وسوي حساب (تقدر تدخل بحساب GitHub).
2. أنشئ **New Project**. اختر باسورد لقاعدة البيانات واحفظه.
3. بعد ما يجهز المشروع، روح لـ **SQL Editor** من القائمة الجانبية.
4. افتح ملف [supabase/schema.sql](supabase/schema.sql) من هذا المشروع، انسخ محتواه كامل، الصقه في SQL Editor، واضغط **Run**.
   - هذا ينشئ الجداول (ranks, officers, duty_logs)، الصلاحيات (RLS)، ويزرع رتب افتراضية لـ LSPD.

## 2) إنشاء تطبيق Discord (لتسجيل الدخول)

1. روح إلى https://discord.com/developers/applications واضغط **New Application**.
2. من تبويب **OAuth2 → General**، انسخ **Client ID** و **Client Secret**.
3. لسه لا تحط Redirect URL — بترجع لها بعد الخطوة الجاية.

## 3) تفعيل Discord Login داخل Supabase

1. في مشروع Supabase، روح لـ **Authentication → Sign In / Providers → Discord**.
2. فعّل Discord والصق فيه الـ **Client ID** و **Client Secret**.
3. Supabase بيعطيك **Callback URL** (شكله `https://xxxx.supabase.co/auth/v1/callback`) — انسخه.
4. ارجع لتطبيق Discord (OAuth2 → General → Redirects) وأضف نفس الرابط.

## 4) جيب بيانات الاتصال

من **Project Settings → API** في Supabase انسخ:
- `Project URL`
- `anon public` key

---

## التشغيل محلياً (اختياري، للتجربة قبل الرفع)

```bash
npm install
cp .env.local.example .env.local
# افتح .env.local وحط فيه القيم اللي جبتها فوق
npm run dev
```

افتح http://localhost:3000

---

## 5) الرفع على Vercel (مجاني)

1. سوّي حساب على https://vercel.com (سهل تدخل بحساب GitHub).
2. ارفع هذا المجلد كمشروع على GitHub (لو ما عندك مستودع، سوّي واحد جديد وادفع الكود له).
3. في Vercel اضغط **Add New → Project** واختر المستودع.
4. في خطوة الإعداد أضف Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` = رابط موقعك النهائي على Vercel (مثلاً `https://lspd-duty-tracker.vercel.app`) — تقدر تعرفه قبل أول Deploy من اسم المشروع اللي تختاره.
5. اضغط **Deploy**.
6. بعد ما يخلص، روح لتطبيق Discord (OAuth2 → Redirects) وتأكد الـ Supabase callback URL موجود (نفس خطوة 3)، ولا تحتاج تضيف رابط Vercel هناك لأن تسجيل الدخول يمر عبر Supabase مباشرة.
7. في Supabase، روح لـ **Authentication → URL Configuration** وحط رابط موقعك على Vercel في **Site URL** وأضفه لـ **Redirect URLs** (مع `/auth/callback` في الآخر، مثلاً `https://lspd-duty-tracker.vercel.app/auth/callback`).

## 6) تفعيل أول مشرف (Admin)

1. سجل دخول مرة وحدة بحساب الديسكورد اللي تبيه "أدمن/تشيف" على الموقع المنشور.
2. ارجع لـ Supabase → **SQL Editor** ونفذ (بدّل اليوزر):

```sql
update public.officers
set is_admin = true, rank_id = (select id from public.ranks where level = 100)
where lower(discord_username) = lower('your-discord-username');
```

3. رجّع تسجيل الدخول بنفس الحساب، بتلقى **لوحة الإدارة** ظاهرة فوق.

من هنا صاعد كل شي يتم من لوحة الإدارة داخل الموقع: إضافة ضباط بيوزر الديسكورد، تعديل الرتب، منح/سحب صلاحية الإدارة.

---

## بنية المشروع

- `supabase/schema.sql` — كل قاعدة البيانات، الصلاحيات، والدوال.
- `src/app/dashboard` — صفحة الضابط: دخول/خروج الدوام.
- `src/app/admin` — لوحة الإدارة: الجدول، الرتب، الإضافة.
- `src/lib/supabase` — عملاء Supabase (متصفح/سيرفر) وتحديث الجلسة.
