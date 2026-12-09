# دليل تشغيل CineReview على Cloudflare (مجاني)

انتقل الموقع من Vercel إلى **Cloudflare Workers** عبر `@opennextjs/cloudflare`،
وانتقلت بيانات الأفلام من الملف الضخم `lib/movies.ts` إلى جدول `public.movies`
في Supabase (مشروع `cinereview` — `myhshtzwdctyarmjkcwy`).

كل شيء في الكود جاهز. بقيت خطوات لا يمكن تنفيذها إلا من حسابك:

## 1) حساب Cloudflare (مجاني)

1. سجّل في https://dash.cloudflare.com (الخطة المجانية Workers Free).
2. انسخ **Account ID** من الصفحة الرئيسية لـ Workers & Pages.
3. أنشئ **API Token**: My Profile → API Tokens → Create Token → قالب
   **Edit Cloudflare Workers** → Create.

## 2) أسرار GitHub (Settings → Secrets and variables → Actions)

### Secrets

| الاسم | القيمة |
|---|---|
| `CLOUDFLARE_API_TOKEN` | التوكن من الخطوة 1 |
| `CLOUDFLARE_ACCOUNT_ID` | الـ Account ID |
| `MOVIES_DB_SERVICE_ROLE_KEY` | مفتاح `service_role` لمشروع Supabase `cinereview` (Project Settings → API). يُستخدم فقط في GitHub Actions لإضافة الأفلام يومياً — لا تضعه أبداً في الموقع |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | موجودة مسبقاً (للمراجعات/النشرة/الإشعارات) |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | موجودة مسبقاً |
| `GH_PAT` | جدّده إن كان منتهياً (سبب فشل بعض الـ workflows) |

### Variables (تبويب Variables)

| الاسم | القيمة |
|---|---|
| `SITE_URL` | رابط الموقع الجديد، مثل `https://cinereview.<اسمك>.workers.dev` أو نطاقك الخاص. **إلزامي** — النشر يتوقف بدونه |
| `AMAZON_TAG` | (اختياري) معرّف Amazon Associates بعد التسجيل، مثل `xxxx-20` |

## 3) النشر

أي push إلى `main` يشغّل `.github/workflows/deploy-cloudflare.yml` تلقائياً
(بناء + نشر). يمكن أيضاً تشغيله يدوياً من تبويب Actions.

محلياً:

```bash
npm ci
npm run build:cf     # opennextjs-cloudflare build
npm run preview:cf   # تجربة محلية
npm run deploy:cf    # نشر (يتطلب wrangler login)
```

## 4) النطاق و SEO (مهم)

- تغيير الدومين من `cinereview-mu.vercel.app` يعني أن Google سيعامله كموقع جديد.
  الأفضل ربط **نطاق خاص** (Workers → Settings → Domains & Routes) ووضعه في `SITE_URL`،
  ثم إضافته كـ property جديدة في Search Console وإرسال `/sitemap.xml`.
- Vercel متوقف (402)، فلا يمكن عمل تحويل 301 منه — لذلك لا بد من إرسال الـ sitemap الجديد.

## 5) Supabase

- مشروع `cinereview` أُعيد تشغيله (كان متوقفاً). المشاريع المجانية تتوقف بعد أسبوع
  بلا نشاط؛ الموقع يقرأ منه باستمرار فلن يتوقف غالباً.
- مشروع `aitools-ar` ما زال **متوقفاً**. إذا كانت أسرار `NEXT_PUBLIC_SUPABASE_URL`
  تشير إليه (المراجعات، النشرة، الإشعارات) فأعد تشغيله من لوحة Supabase.

## 6) الأفلام اليومية

`add-movies.yml` يكتب الآن مباشرة في Supabase (لا يعدّل الكود ولا يعيد النشر).
الصفحات تتحدث خلال ساعة تقريباً (ISR) دون نشر جديد.

## ملاحظات تقنية عن حدود الخطة المجانية

- Workers Free: 100 ألف طلب/يوم، 10ms CPU لكل طلب.
- الصفحات المولّدة مسبقاً تُخدَم من الـ static assets (بدون إعادة رسم) عبر
  `staticAssetsIncrementalCache` في `open-next.config.ts`.
- حد الملفات الثابتة 20,000 ملف لكل نسخة؛ البناء الحالي ≈15,400 ملف.
  لذلك تُولَّد صفحات الأفلام والممثلين والمخرجين مسبقاً بالعربية والإنجليزية فقط،
  وبقية اللغات (fr, es, tr, de, ja, pt) تُرسم عند الطلب.
- حجم الـ Worker الحالي ≈37 MiB (الحد 64 MiB).
- يُعاد البناء والنشر يومياً الساعة 05:40 UTC حتى تُولَّد صفحات الأفلام الجديدة مسبقاً.
- الصفحات التي تُرسم عند الطلب قد تتجاوز حد 10ms CPU في الخطة المجانية.
  إذا ظهر الخطأ 1102 (`Worker exceeded CPU time limit`) كثيراً في سجلات Workers
  فالحل خطة Workers Paid (5$/شهر) وحدها كافية دون أي تعديل في الكود.
