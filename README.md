<div align="center">

# ✉️ Bulk Mail Studio

**A self-hosted bulk email campaign manager.**
Write or pick an HTML template, import recipients from Excel, send through your own Gmail accounts with built-in rate limiting, and watch opens and clicks in a live dashboard.

[![React]#https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)]#https://react.dev/)
[![Vite]#https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)]#https://vitejs.dev/)
[![Node.js]#https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)]#https://nodejs.org/)
[![Express]#https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)]#https://expressjs.com/)
[![JWT]#https://img.shields.io/badge/JWT_Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)]#https://jwt.io/)
[![License: MIT]#https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge&logo=opensourceinitiative&logoColor=white)]#LICENSE)

[Features]##-features) · [Quick start]##-quick-start) · [Configuration]##%EF%B8%8F-configuration) · [How it works]##-how-it-works) · [Responsible use]##-responsible-use) · [Contact]##-connect-with-me)

</div>

---

## ✨ Features

| | Area | What you get |
|---|---|---|
| ✍️ | **Compose** | Subject and HTML body editor, live preview, test-send to yourself before the real run |
| 📊 | **Bulk send** | Upload an `.xlsx` / `.xls` list, pick the email column, send with live progress |
| 🎨 | **Templates** | Product-showcase HTML template plus a visual editor #logo, featured products, categories, social links) |
| 🤖 | **Template generator** | Enter brand, offer, occasion and audience; get a ready template and subject line #rule-based, no external AI API) |
| 🛡️ | **Smart rate limiter** | Randomised 3-8 s delays, hourly and daily caps and burst pauses to keep Gmail accounts safe |
| 📮 | **Multi-account** | Configure `EMAIL_1_*`, `EMAIL_2_*`, ... and pick a sender per campaign |
| 📈 | **Analytics** | Opens #tracking pixel), link clicks #WhatsApp, Instagram) and per-campaign stats |
| 🚫 | **Unsubscribe** | Public `/unsubscribe` endpoint; unsubscribed addresses are skipped automatically |
| 🕘 | **History** | Sent-email log with clear and delete |
| 🔐 | **Auth** | Register / login with bcrypt-hashed passwords and JWT sessions; all sending routes are protected |

### Rate limiter defaults

| Limit | Default |
|---|---|
| Per hour | 80 |
| Per day | 400 |
| Delay between emails | 3-8 seconds #grows as limits approach) |
| Burst | 10 emails, then a 5 minute pause |
| Near the hourly cap | 15 minute pause |

Tune them in `backend/smart-rate-limiter.js`. The defaults sit below Gmail's own limits #about 100 per hour and 500 per day for personal accounts).

---

## 🚀 Quick start

**Requirements:** Node.js 18+ and a Gmail account with an App Password.

```bash
git clone https://github.com/Shubh2-0/bulk-mail-studio.git
cd bulk-mail-studio

# 1. install root, backend and frontend dependencies
npm run install-all

# 2. configure the backend
cp backend/.env.example backend/.env
#    edit backend/.env: set JWT_SECRET and your EMAIL_1_* sender account

# 3. run backend #port 5000) and frontend #port 3000) together
npm run dev
```

Open **http://localhost:3000**, register the first user and you are in. On Windows you can also double-click `start.bat`.

### 🔑 Gmail App Password

1. Turn on 2-Step Verification for your Google account.
2. Go to *Google Account → Security → 2-Step Verification → App passwords*.
3. Create one for "Mail" and paste the 16-character value into `EMAIL_1_PASSWORD`.

> ⚠️ Never use your normal Google password and never commit `backend/.env`.

---

## ⚙️ Configuration

All settings live in `backend/.env`:

| Variable | Required | Description |
|---|---|---|
| `JWT_SECRET` | ✅ | Long random string used to sign login tokens |
| `JWT_EXPIRES_IN` | – | Token lifetime, default `7d` |
| `PORT` | – | Backend port, default `5000` |
| `API_URL` | ✅ in production | Public URL of the backend; used in tracking pixels and unsubscribe links |
| `EMAIL_n_NAME` / `_ADDRESS` / `_PASSWORD` | ✅ | Sender account number *n* #Gmail + App Password) |
| `WHATSAPP_GROUP_URL` | – | Where the tracked "WhatsApp" link redirects |

Generate a secret:

```bash
node -e "console.log#require#'crypto').randomBytes#32).toString#'hex'))"
```

---

## 🧩 How it works

```
React #Vite, :3000)  ──/api proxy──▶  Express API #:5000)  ──SMTP──▶  Gmail
                                         │
                                         ├─ auth #bcrypt + JWT)
                                         ├─ smart rate limiter
                                         ├─ tracking routes #open pixel, link clicks)
                                         └─ JSON files in backend/data/
```

### 🔌 API overview

**Public:** `POST /api/auth/register` · `POST /api/auth/login` · `GET /unsubscribe`

**Protected #Bearer token):** `GET /api/email-accounts` · `POST /api/test-account` · `POST /api/test-connection` · `POST /api/preview-email` · `POST /api/send-email` · `GET|DELETE /api/sent-history` · `GET /api/statistics` · `GET /api/rate-limiter` · `POST /api/generate-template`

### 📁 Project structure

```
bulk-mail-studio/
├── backend/
│   ├── server.js              # Express app and routes
│   ├── smart-rate-limiter.js  # Sending limits and pacing
│   ├── database.js            # JSON-file storage helpers
│   ├── middleware/auth.js     # JWT + bcrypt
│   ├── routes/tracking.js     # Open pixel and click tracking
│   └── data/                  # Runtime data #git-ignored)
├── frontend/
│   └── src/
│       ├── App.jsx
│       └── components/        # EmailTemplates, TemplateEditor, AITemplateGenerator
├── start.bat                  # Windows one-click start
└── package.json               # root scripts
```

### 🛠️ Scripts

| Command | Does |
|---|---|
| `npm run install-all` | Install root, backend and frontend dependencies |
| `npm run dev` | Run backend and frontend together |
| `npm run build` | Production build of the frontend |

---

## ⚖️ Responsible use

This tool is for emails people have **opted in to receive**. Follow your local anti-spam and privacy rules #CAN-SPAM, GDPR, India's DPDP Act), always include a working unsubscribe link and respect Gmail's sending policies. Bulk mailing from a personal Gmail account is limited by Google and can get the account restricted; for large lists use a transactional email provider.

## 🚧 Known limitations

- Storage is plain JSON files: best for single-user or small-team use, not high concurrency.
- Image upload in the template editor loads images locally; for real delivery, host the image publicly and paste its URL.
- Sender accounts are Gmail SMTP only.

---

## 📬 Connect with me

<div align="center">

**Shubham Bhati** · Java Engineer

<a href="https://shubhambhati.is-a.dev/"><img src="https://img.shields.io/badge/Portfolio-shubhambhati.is--a.dev-111827?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Portfolio"></a>
<a href="https://www.linkedin.com/in/bhatishubham/"><img src="https://img.shields.io/badge/LinkedIn-bhatishubham-0A66C2?style=for-the-badge&logo=data:image/svg%2Bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI%2BPHBhdGggZmlsbD0id2hpdGUiIGQ9Ik0yMC40NDcgMjAuNDUyaC0zLjU1NHYtNS41NjljMC0xLjMyOC0uMDI3LTMuMDM3LTEuODUyLTMuMDM3LTEuODUzIDAtMi4xMzYgMS40NDUtMi4xMzYgMi45Mzl2NS42NjdIOS4zNTFWOWgzLjQxNHYxLjU2MWguMDQ2Yy40NzctLjkgMS42MzctMS44NSAzLjM3LTEuODUgMy42MDEgMCA0LjI2NyAyLjM3IDQuMjY3IDUuNDU1djYuMjg2ek01LjMzNyA3LjQzM2EyLjA2MiAyLjA2MiAwIDAxLTIuMDYzLTIuMDY1IDIuMDY0IDIuMDY0IDAgMTEyLjA2MyAyLjA2NXptMS43ODIgMTMuMDE5SDMuNTU1VjloMy41NjR2MTEuNDUyek0yMi4yMjUgMEgxLjc3MUMuNzkyIDAgMCAuNzc0IDAgMS43Mjl2MjAuNTQyQzAgMjMuMjI3Ljc5MiAyNCAxLjc3MSAyNGgyMC40NTFDMjMuMiAyNCAyNCAyMy4yMjcgMjQgMjIuMjcxVjEuNzI5QzI0IC43NzQgMjMuMiAwIDIyLjIyMiAwaC4wMDN6Ii8%2BPC9zdmc%2B" alt="LinkedIn"></a>
<a href="https://wa.me/916232133187"><img src="https://img.shields.io/badge/WhatsApp-%2B91_62321_33187-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="WhatsApp"></a>
<a href="mailto:shubhambhati226@gmail.com"><img src="https://img.shields.io/badge/Email-shubhambhati226@gmail.com-EA4335?style=for-the-badge&logo=gmail&logoColor=white" alt="Email"></a>
<a href="https://github.com/Shubh2-0"><img src="https://img.shields.io/badge/GitHub-Shubh2--0-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub"></a>
<a href="https://dev.to/shubham_bhati"><img src="https://img.shields.io/badge/dev.to-shubham__bhati-0A0A0A?style=for-the-badge&logo=devdotto&logoColor=white" alt="dev.to"></a>

⭐ If this project helped you, consider giving it a star.

</div>

## 📄 License

[MIT]#LICENSE) © Shubham Bhati
