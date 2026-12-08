# Doctor at Home Delhi — Node.js website + admin

Zero dependencies: sirf Node.js 18+ chahiye. `npm install` ki zaroorat nahi.

## Chalane ke steps
```bash
cp .env.example .env      # phir .env me SITE_URL, ADMIN_EMAIL, SMTP details bharo
npm start                 # http://localhost:3000   |   admin: http://localhost:3000/admin
npm test                  # automatic tests
```
Pehli baar start par agar `ADMIN_PASSWORD` khali hai to server **ek random password console me ek baar print** karta hai.
Login karke **Account → Change password** karo.

## Live karna: Frontend Vercel par, Backend Render par

**Kaise judta hai:** Render par poora Node server chalta hai (pages, admin, API, data). Vercel par `public/` folder (CSS, JS, images) static serve hota hai aur baaki sab kuch (`/`, `/admin`, `/api/*`, photos) `vercel.json` ke rewrite se Render ko jaata hai. Isse admin me kiya hua change turant site par dikhta hai, aur browser ko ek hi domain dikhta hai (cookies/login seedhe chalte hain).

### Step 1: GitHub
Folder ko **Private** repo me push karo. `.env` aur `data/` git me nahi jaate.

### Step 2: Backend, Render
1. Render > New > **Blueprint** > apna repo chuno (`render.yaml` apne aap padh leta hai). Ya manually: New Web Service, Runtime Node, Build `echo ok`, Start `npm start`.
2. **Plan: Starter (paid) + 1 GB Disk** (`/var/data`). Free plan me disk nahi hoti, to har restart/deploy par requests, doctors, photos, admin password mit jaate hain.
3. Environment variables (Render dashboard):

| Key | Value |
|---|---|
| `NODE_ENV` | `production` |
| `DATA_DIR` | `/var/data` |
| `TRUST_PROXY` | `2` (Vercel + Render dono proxy hain) |
| `SITE_URL` | aapka public domain, jaise `https://doctorathomedelhi.in` (Vercel wala) |
| `ALLOWED_ORIGINS` | optional: `https://yourproject.vercel.app` |
| `ADMIN_EMAIL` | admin ka email (forgot password isi par aata hai) |
| `ADMIN_PASSWORD` | strong password (10+ characters, letters + numbers) |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` | `smtp.gmail.com` / `465` / `1` |
| `SMTP_USER` / `SMTP_PASS` / `MAIL_FROM` | Gmail + App Password |

4. Deploy ke baad `https://<service>.onrender.com/healthz` kholo: `{"ok":true}` aana chahiye. Yeh URL copy karo.

### Step 3: Frontend, Vercel
1. `vercel.json` me `REPLACE-WITH-YOUR-RENDER-SERVICE.onrender.com` ko apne Render hostname se badlo, commit karo.
2. Vercel > Add New > Project > wahi repo. **Framework Preset: Other**, Build Command khali, Output Directory `public` (vercel.json me pehle se hai). Deploy.
3. Domain: Vercel > Settings > Domains me apna domain jodo. Wahi domain Render me `SITE_URL` me daalo, phir Render redeploy.
4. Check: `https://yourdomain.com/` site, `/admin` login, `/sitemap.xml`.

### Dhyan rakhne wali baatein
- Render Starter par service sleep nahi karti. Free plan par 15 min baad sleep hoti hai (pehla visit 30-60 sec le sakta hai) aur data nahi rukta, isliye production ke liye Starter lo.
- Frontend ya backend me kuch badla to dono redeploy hote hain (same repo, auto-deploy on).
- `SITE_URL` galat hua to forgot-password link galat domain ka banega.
- Backend ka seedha `onrender.com` address bhi chalta hai, par logon ko Vercel wala domain do.
- Local chalane ke liye `TRUST_PROXY=0`.

## Request form ab WhatsApp par jaata hai
Patient slip bharke **Send on WhatsApp** dabata hai: WhatsApp kholta hai jisme sabhi details bharke aati hain, aur patient wahan **Send** dabata hai (message tabhi jaata hai). Email nahi jaata. Admin panel me bhi ek copy aati hai (Requests tab), taaki kuch miss na ho. Number badalna ho to Admin > Website > Phone, fee & colors.

## Forgot password
Login page par **Forgot password?** → admin email daalo → email me 30 minute ka single-use link aata hai.
- Email sirf isi ke liye chahiye. `.env` / Render me `SMTP_*` bharo. Gmail: myaccount.google.com/apppasswords se App Password banao, `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_SECURE=1`.
- Email set nahi hai to link server log me print hota hai, ya console se: `npm run reset-password` (ya `npm run reset-password -- NayaPass123`).

## Purane PHP site ka data lana
Purane server ka `data/` folder copy karo (jaise `./old-data`) aur: `npm run migrate-php -- ./old-data`
Requests, doctors + photos, texts, FAQs, reviews, banner, settings aur **purana admin password** import ho jaate hain.

## Admin panel
- **Dashboard**: naye requests, stats.
- **Requests**: search, status filter, Call / WhatsApp, delete, CSV export.
- **Doctors**: add / edit / photo / show-hide / up-down / **remove**. Turant website par live.
- **Website**: page text (live preview me text par click karo), banner, FAQs, reviews, phone/fee/colors, Google SEO.
- **Account**: password change, test email, logout.

## Folder structure
```
server.js              entry point
src/config.js          .env + settings
src/app.js             request handler
src/middleware.js      security headers, client IP, origin check (Vercel domain allowed)
src/routes/            public.js (pages, request slip) · admin.js (admin API)
src/services/          auth · content · doctors · requests · site (page builder) · textmap
src/lib/               template · store (JSON files) · mailer (SMTP) · password · rateLimit · static ...
src/data/              pages.js (SEO per page) · defaults.js (default FAQs etc.)
views/                 layout.html · pages/*.html · partials/*.html · admin.html
public/                css · js · images · admin/ (admin panel UI)
scripts/               reset-password.js · migrate-php-data.js
test/                  app.test.js
vercel.json            Vercel: static public/ + rewrite to Render
render.yaml            Render blueprint (disk + env vars)
data/                  runtime data (git me nahi)
```

## Jo bugs theek kiye
- **Page neeche se khulta tha**: browser ka scroll-restore band, har page top se start (sirf `#section` links apni jagah jaate hain), smooth-scroll sirf load ke baad.
- **Screenshot wale sections toote dikhte the** (bullets, unstyled doctor list): purani cached `style.css` ki wajah se. Ab CSS/JS URL me file-hash (`?v=…`) hai, to browser kabhi purani file nahi pakadta. Care cards 3/2/1 column, doctors grid aur empty-state bhi pakke kiye.
- **Popup**: ab 6 sec baad ek baar (12 ghante me dobara nahi), phone par bottom-sheet, Esc / bahar click / X se band, keyboard focus andar rehta hai, background scroll lock, menu khula ho ya form bhar rahe ho to nahi aata.
- "Ready when you are" section hata diya.
- About us page naye sire se banaya (stats, cards, steps, promise band, contact cards).
- Hover/tilt effects sirf mouse wale devices par; phone/tablet par smooth.
