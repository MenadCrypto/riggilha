# نشر Riggilha

المنصة تحتاج خادم Node مع قرص دائم، لأنها تحفظ الطلبات في `.data/db.json` والصور في `.data/uploads`.

## ١) نشر المنصة على Fly.io

```bash
# ثبّت الأداة مرة واحدة
curl -sL https://fly.io/install.sh | sh
export PATH="$HOME/.fly/bin:$PATH"

fly auth login
```

افتح `fly.toml` وغيّر `app = "riggilha"` إلى اسم متاح (مثلًا `riggilha-menad`)، ثم:

```bash
# أنشئ التطبيق والقرص
fly launch --no-deploy
fly volumes create riggilha_data --size 1 --region cdg

# المفاتيح (اختيارية: بدونها يظهر الرمز التجريبي على الشاشة)
fly secrets set TAP_SECRET_KEY=... RESEND_API_KEY=... EMAIL_FROM=... SENT_API_KEY=... SENT_PROJECT_ID=...

# انشر
fly deploy
fly open
```

الرابط سيكون مثل `https://riggilha-menad.fly.dev`. تبقى البيانات بعد إعادة التشغيل لأن القرص مربوط بـ `/app/.data`.

أي خادم آخر يعمل بنفس الطريقة: `docker build -t riggilha .` ثم شغّل الحاوية واربط قرصًا بمجلد `/app/.data`.

## ٢) صفحة menadcrypto.github.io

GitHub Pages يعرض ملفات ثابتة فقط، فلا يشغّل المنصة. نضع فيه صفحة صغيرة تفتح المنصة:

1. افتح `deploy/github-pages/index.html`.
2. بدّل `https://riggilha.fly.dev` برابط منصتك الحقيقي (في `meta refresh` وفي `href`).
3. أنشئ مستودعًا باسم `menadcrypto.github.io` على GitHub.
4. ارفع `index.html` إلى جذر المستودع.
5. من المستودع: Settings → Pages → Source = `Deploy from a branch`، الفرع `main` والمجلد `/ (root)`، ثم Save.
6. افتح `https://menadcrypto.github.io` بعد دقيقة.

يمكنني أن أفعل الخطوات ٣ و٤ و٥ بدلًا منك إذا أضفت `GITHUB_TOKEN` في Settings → Project settings → Secrets.
