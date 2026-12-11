# Sahil Giri — Software Developer Portfolio

Personal engineering portfolio and Firebase-backed content management system for **Sahil Giri** (Software Developer · Backend Engineering · AI & Cloud).

## Architecture Overview

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, React Router, GSAP + ScrollTrigger (section-specific reversible scroll choreography with `matchMedia` desktop/mobile splits and `prefers-reduced-motion` compliance).
- **Backend (`server.ts`)**: Express server with security headers & CSP, server-side EmailJS delivery (`/api/contact`) with Zod validation, honeypot protection, and sliding-window rate limiting, Firebase ID-token administrator verification (`/api/admin/verify`), and dynamic SEO routes (`/sitemap.xml`, `/robots.txt`).
- **Database & Auth**: Firebase Authentication (Google Sign-In), Cloud Firestore with deny-by-default security rules (`firestore.rules`), and Firebase Storage rules (`storage.rules`) separating public published assets from private drafts.
- **Hidden Admin CMS**: Accessible via `/#sahil` (redirects to code-split `/admin`). Protected by Google Sign-In + server token verification + Firestore rules.

## Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

The application serves on `http://localhost:3000`.

## Running Tests & Production Build

```bash
npm run test                                  # Unit tests (validation, scroll math, rate limiter)
npx tsx --test tests/security/*.test.ts       # Firestore & Storage security rule invariants
npx eslint firestore.rules                    # Firebase security rules linter
npm run lint                                  # TypeScript strict check
npm run build                                 # Production Vite bundle
```

## Firebase & External Service Setup

1. **Firebase Project**: Create or use the provisioned Firebase project (`firebase-applet-config.json`).
2. **Authentication**: Enable **Google** sign-in provider in Firebase Console → Authentication → Sign-in method, and add your production domain under Authorized Domains.
3. **Firestore & Storage Rules**:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes,storage
   ```
   *(Note: Firebase Storage requires upgrading the Firebase project to the Blaze plan on newer projects if Storage buckets are not yet enabled.)*
4. **Authorized Administrator**: Sign in via `/#sahil` using `sahilgiri59902@gmail.com` (or add additional UIDs/emails to `ADMIN_ALLOWED_EMAILS` / `ADMIN_ALLOWED_UIDS` and Firestore `/admins/{uid}`).
5. **Seed Initial Content**: Inside `/admin` → Overview, click **Seed Missing Resume Data** (idempotent — never overwrites edits).
6. **EmailJS**: Create a service and template at [dashboard.emailjs.com](https://dashboard.emailjs.com/admin), enable API requests, and set `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, and `EMAILJS_PRIVATE_KEY` as server-side environment variables.

## Deployment (Cloud Run / Node Hosting / Vercel)

- Configure all server environment variables from `.env.example` (never prefix private keys with `VITE_` or `NEXT_PUBLIC_`).
- Build command: `npm run build`
- Start command: `npm start` (runs `server.ts` serving the built `dist/` bundle + API routes on `PORT`).
