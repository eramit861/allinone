# Sevrion Services

Lead-generation website for Sevrion Services in Mohali, Kharar and Chandigarh.

## Edit business details

Open `data/site.ts` to update brand name, phone, WhatsApp, email, address and hours. Email, address and hours are still placeholders.

Service cards and the home cleaning page live in `data/services.ts`.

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

Home page and Home Cleaning page are ready for review. Other service pages will be added after approval.
