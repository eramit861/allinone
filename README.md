# Sevrion Services

Lead-generation website for Sevrion Services in Chandigarh, Mohali and Panchkula.

## Edit business details

Open `data/site.ts` to update brand name, phone, WhatsApp, email, address and hours. Email, address and hours are still placeholders.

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

Add these to `.env.local`. Do not commit that file.

- `RESEND_API_KEY`
- `ENQUIRY_TO_EMAIL`
- `ENQUIRY_FROM_EMAIL`

Until those are set, the form shows a clear error and asks the visitor to call or WhatsApp.

## Current build stage

Home page, services hub, and all seven service pages are ready. Email, address and hours still need real values in `data/site.ts`.
