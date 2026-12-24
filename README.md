# Sevrion Services

Lead-generation website for Sevrion Services in Chandigarh, Mohali and Panchkula.

## Edit business details

Open `data/site.ts` to update brand name, phone, WhatsApp, email, address and hours. Hours are still a placeholder.

Service cards and all seven service pages live in `data/services.ts`.

Brand logos and publishing icons live in `public/brand` and `public/icons`. The browser tab, Apple touch icon, Android icons, and social share image all use the Sevrion mark.

## Hostinger

Hostinger cannot run the default Next.js 16 Turbopack production build. `npm run build` uses webpack so the CSS step can finish on that host.

## Local run

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000

## Email keys

Enquiry mail is sent through Hostinger SMTP as `info@sevrionservices.com`.

Add the mailbox password to `.env.local` or the Hostinger environment variables. Do not commit that file.

- `SMTP_PASSWORD`

Optional overrides: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`.

Until `SMTP_PASSWORD` is set, the form shows a clear error and asks the visitor to call or WhatsApp.

## Current build stage

Home page, services hub, and all seven service pages are ready. Hours still need a real value in `data/site.ts`.
