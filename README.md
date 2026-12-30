# Bulk Mail Studio

A self-hosted bulk email campaign manager. Write or pick an HTML template, import recipients from Excel, send through your own Gmail accounts with built-in rate limiting, and watch opens and clicks in a live dashboard.

**Stack:** React 18 + Vite · Node.js + Express · Nodemailer · JWT auth · file-based JSON storage (no database to install)

---

## Features

| Area | What you get |
|---|---|
| **Compose** | Subject and HTML body editor, live preview, test-send to yourself before the real run |
| **Bulk send** | Upload an `.xlsx` / `.xls` recipient list, pick the email column, send with progress tracking |
| **Templates** | Product-showcase HTML template plus a visual template editor (logo, featured products, categories, social links) |
| **Template generator** | Fill in brand, offer, occasion and audience; get a ready-to-send template and subject line (rule-based, no external AI API needed) |
| **Smart rate limiter** | Randomised 3-8 s delay between emails, hourly and daily caps, burst pauses, so Gmail accounts are not flagged |
| **Multi-account** | Configure `EMAIL_1_*`, `EMAIL_2_*`, ... sender accounts and choose one per campaign |
| **Analytics** | Opens (tracking pixel), link clicks (WhatsApp, Instagram), per-campaign stats |
| **Unsubscribe** | Public `/unsubscribe` endpoint; unsubscribed addresses are skipped automatically |
| **History** | Sent-email log with clear/delete |
| **Auth** | Register / login with bcrypt-hashed passwords and JWT sessions; all sending endpoints are protected |

### Rate limiter defaults

| Limit | Default |
|---|---|
| Per hour | 80 |
| Per day | 400 |
| Delay between emails | 3-8 seconds (grows as limits approach) |
| Burst | 10 emails, then a 5 minute pause |
| Near hourly cap | 15 minute pause |

Edit them in `backend/smart-rate-limiter.js`. They sit under Gmail's own limits (about 100 per hour / 500 per day for personal accounts).

---

## Quick start

**Requirements:** Node.js 18+ and a Gmail account with an App Password.

```bash
git clone https://github.com/Shubh2-0/bulk-mail-studio.git
cd bulk-mail-studio

# 1. install root, backend and frontend dependencies
npm run install-all

# 2. configure the backend
cp backend/.env.example backend/.env
#    then edit backend/.env: set JWT_SECRET and your EMAIL_1_* sender account

# 3. run backend (port 5000) and frontend (port 3000) together
npm run dev
```

Open **http://localhost:3000**, register the first user, and you are in.

On Windows you can also double-click `start.bat`.

### Gmail App Password

1. Turn on 2-Step Verification for your Google account.
2. Go to *Google Account → Security → 2-Step Verification → App passwords*.
3. Create one for "Mail" and paste the 16-character value into `EMAIL_1_PASSWORD`.

Never use your normal Google password, and never commit `backend/.env`.

---

## Configuration (`backend/.env`)

| Variable | Required | Description |
|---|---|---|
| `JWT_SECRET` | Yes | Long random string used to sign login tokens |
| `JWT_EXPIRES_IN` | No | Token lifetime, default `7d` |
| `PORT` | No | Backend port, default `5000` |
| `API_URL` | Yes, in production | Public URL of the backend; used in tracking pixels and unsubscribe links |
| `EMAIL_n_NAME` / `EMAIL_n_ADDRESS` / `EMAIL_n_PASSWORD` | Yes | Sender account number *n* (Gmail + App Password) |
| `WHATSAPP_GROUP_URL` | No | Where the tracked "WhatsApp" link redirects |

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## How it works

```
React (Vite, :3000)  ──/api proxy──▶  Express API (:5000)  ──SMTP──▶  Gmail
                                         │
                                         ├─ auth (bcrypt + JWT)
                                         ├─ smart rate limiter
                                         ├─ tracking routes (open pixel, link clicks)
                                         └─ JSON files in backend/data/
```

### API overview

Public: `POST /api/auth/register`, `POST /api/auth/login`, `GET /unsubscribe`

Protected (Bearer token): `GET /api/email-accounts`, `POST /api/test-account`, `POST /api/test-connection`, `POST /api/preview-email`, `POST /api/send-email`, `GET|DELETE /api/sent-history`, `GET /api/statistics`, `GET /api/rate-limiter`, `POST /api/generate-template`

### Project structure

```
bulk-mail-studio/
├── backend/
│   ├── server.js              # Express app and routes
│   ├── smart-rate-limiter.js  # Sending limits and pacing
│   ├── database.js            # JSON-file storage helpers
│   ├── middleware/auth.js     # JWT + bcrypt
│   ├── routes/tracking.js     # Open pixel and click tracking
│   └── data/                  # Runtime data (git-ignored)
├── frontend/
│   └── src/
│       ├── App.jsx
│       └── components/        # EmailTemplates, TemplateEditor, AITemplateGenerator
├── start.bat                  # Windows one-click start
└── package.json               # root scripts (install-all, dev, build)
```

---

## Responsible use

This tool is meant for emails people have **opted in to receive**. Use it in line with your local anti-spam rules (CAN-SPAM, GDPR, India's DPDP Act), always include a working unsubscribe link, and respect Gmail's sending policies. Bulk mailing from a personal Gmail account is limited by Google and can get the account restricted; for large lists use a transactional provider instead.

## Known limitations

- Storage is plain JSON files, so it is best for single-user or small-team use, not high concurrency.
- Image upload in the template editor loads images locally; for real delivery, host the image somewhere public and paste the URL.
- Sender accounts are Gmail SMTP only.

## Scripts

| Command | Does |
|---|---|
| `npm run install-all` | Install root, backend and frontend dependencies |
| `npm run dev` | Run backend and frontend together |
| `npm run build` | Production build of the frontend |

## License

[MIT](LICENSE) © Shubham Bhati
