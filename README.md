# Riggilha — منصة بيع المنتجات الرقمية للوطن العربي

واجهة عربية RTL لبيع المنتجات الرقمية، مع لوحة بائع ولوحة إدارة، ونظام تحقق من الهوية والبريد والهاتف والوجه، ودفع عبر بطاقة/بريدي موب/تحويل، وإصدار فواتير وإيصالات.

- المالك: مناد العربي — [واتساب](https://wa.me/213673859426) — menadlarbi10@gmail.com
- التقنيات: Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS
- التخزين: ملف `.data/db.json` على القرص (بدون قاعدة بيانات خارجية)

## التشغيل محليًا

```bash
npm install
npm run dev
```

افتح http://localhost:3000

## البناء للإنتاج

```bash
npm run build
npm start
```

## النشر

المنصة تحتاج خادم Node مع قرص دائم، لأن الطلبات والصور تُحفظ في `.data/`.
الخطوات الكاملة (Fly.io أو أي خادم Docker، ثم صفحة GitHub Pages) في [deploy/README.md](deploy/README.md).

## الحسابات التجريبية

| الدور | البريد | كلمة المرور |
| --- | --- | --- |
| أدمن | menadlarbi10@gmail.com | menad2026 |
| بائع | demo@riggilha.example | demo1234 |
| مسوّقة | yasmin@riggilha.example | riggilha1234 |

غيّر كلمات المرور قبل الاستخدام الحقيقي.
