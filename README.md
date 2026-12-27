# AuraAi — AI Mental Wellness Companion

![AuraAi: a low sun over a green sea, where jagged pulse lines settle into calm waves](app/opengraph-image.png)

A calm, judgment-free space to share what you're feeling. AuraAi pairs an emotionally intelligent AI companion with a peer community room and licensed-therapist bookings, so users can move from a quick check-in to real human support when they're ready.

> Not a substitute for professional care. AuraAi provides emotional support and wellness guidance — it does not diagnose, prescribe, or replace therapy.

## Features

- **AI Wellness Chat** — A premium companion built on a safety-first system prompt with crisis-language detection and graceful escalation. Replies stream in, and can be stopped or retried.
- **Mood Check-in and Breathing** — Pick how your mind feels and the sea takes that shape, then settles while the sun paces a slow breath. A guided breathing exercise in the chat uses the same scene.
- **Gemini or OpenAI** — Google Gemini, with automatic fallback between its models, or OpenAI if no Gemini key is set.
- **Community Room** — A live, shared space for peer support.
- **Therapist Bookings** — Browse therapists by language, pick a day and time, and book a session.
- **Auth** — Email/password, and Google when its keys are set, via NextAuth v5.
- **One-click Demo** — Every visitor gets a private account with sample chats and sessions to explore, cleared after two days.
- **Subscriptions** — Stripe-powered upgrade flow with checkout, success, and cancel pages.
- **Persistent Chats** — Per-user chat history with a sidebar for navigating past conversations.
- **Its Own Database** — Nothing to set up. The tables are made on first use, in a local file or in Postgres.
- **Crisis Safety Layer** — Detects high-risk language and puts call and text buttons for a crisis line directly in the reply. An "Urgent help" button is always on screen in the chat and the community room.
- **Light, dark and reduced motion** — Day and night versions of the design follow the device setting, and animation stops for people who ask for less motion.

## Tech Stack

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS v4
- **Auth**: NextAuth v5 (beta)
- **Database**: SQLite, built into Node, or Postgres when `DATABASE_URL` is set
- **AI**: `@google/generative-ai` and `openai` for the chat, `@anthropic-ai/sdk` for generating training data
- **Payments**: Stripe
- **Runtime**: Node.js (Express side server for Stripe webhooks)

## Project Structure

```
app/
  actions/            # Server actions (auth, etc.)
  api/
    auth/[...nextauth]   # NextAuth route handlers
    chat/route.ts        # AI chat endpoint
    community/route.ts   # New messages for the community room
    stripe/              # Checkout session creation
  bookings/           # Your sessions
  chat/               # Main chat experience
  community/          # Community room
  doctors/            # Therapist directory, profiles and booking
  pricing/            # Plans and upgrade
  success/ cancel/    # Stripe redirect targets
  globals.css         # Design tokens (day and night) and shared classes
  page.tsx            # Landing page
  layout.tsx          # Root layout
components/
  Scene.tsx           # The sea and sun, used across the app
  Hero.tsx            # Landing hero with the mood picker
  AuthForm.tsx
  ChatShell.tsx       # Chat layout: sidebar, header, conversation
  ChatSidebar.tsx
  WellnessChat.tsx    # The conversation and its streaming connection
  BreathingGuide.tsx
  CrisisHelp.tsx      # "Urgent help" and the crisis line buttons
  CommunityRoom.tsx
  TherapistList.tsx
  BookingForm.tsx
  AppHeader.tsx
lib/
  db/                       # The database: tables, starting therapists, SQLite and Postgres
  users.ts chats.ts doctors.ts bookings.ts community.ts   # What is stored, one file each
  demo.ts                   # Private demo accounts
  demo-content.ts           # Their sample chats, sessions and replies
  crisis.ts                 # Crisis keyword detection
  gemini-chat.ts            # Gemini integration
  wellness-system-prompt.ts # AI persona & safety rules
  scene.ts                  # Canvas drawing for the scene
  breath.ts                 # Breathing patterns
  stripe.ts                 # Stripe helpers
scripts/
  generate-training-data.mjs
  topics.mjs
server.js             # Express server for Stripe
auth.ts               # NextAuth config
proxy.ts              # Sends signed-out visitors back to the landing page
.data/                # The built-in database, made on first use (not in git)
training-data/        # Generated training samples
```

## Getting Started

You need Node.js 22.13 or newer.

```bash
npm install
cp .env.example .env
```

Put a secret in `.env` as `AUTH_SECRET`, made with `openssl rand -base64 32`. Then start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and choose **Try the demo**.

### Optional settings

Everything else in `.env` switches something on. Without it, the app still works:

| Variable | What it adds | Without it |
| --- | --- | --- |
| `GEMINI_API_KEY` or `OPENAI_API_KEY` | Real replies from the companion. Gemini is used when both are set | The demo shows a reply marked as a sample. Other accounts see an error |
| `DATABASE_URL` | Keeps the data in Postgres | The data is kept in a file on the server |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | "Continue with Google" | The button isn't shown |
| `NEXT_PUBLIC_STRIPE_PAYMENT_LINK` | Payment for upgrades and sessions | Sessions are booked without payment, and upgrading is off |

A few more, for special cases:

| Variable | What it does |
| --- | --- |
| `GEMINI_MODEL`, `GEMINI_FALLBACK_MODELS`, `OPENAI_MODEL` | Choose other models |
| `DATA_DIR` | The folder for the built-in database, when it shouldn't be `.data` |
| `AUTH_URL` | The public address of the site, for hosting anywhere other than Vercel |
| `ALLOWED_EMAILS` | Comma-separated list. Only these addresses can sign in. Include the demo's address to keep the demo open |
| `DEMO_EMAIL`, `DEMO_PASSWORD` | Change the demo sign-in shown on the landing page |
| `LANGSMITH_TRACING`, `LANGSMITH_API_KEY` | Trace Gemini calls. This sends full conversations to LangSmith, so leave it off unless your users have agreed to it |
| `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID`, `STRIPE_WEBHOOK_SECRET` | Used by the separate Stripe server, `npm run stripe-server` |
| `ANTHROPIC_API_KEY` | Only used by `npm run generate-data` |

## The Database

There is nothing to install or create. On first use the app makes `.data/auraai.db`, a single SQLite file, with its tables and six therapists in it.

- **Look inside**: open the file with any SQLite viewer. Therapists are rows in the `doctors` table.
- **Start over**: delete the `.data` folder. The app makes a new one.
- **Use Postgres**: set `DATABASE_URL`. The tables are made in the same way. Give the app a database of its own, so its table names can't clash with another project's.

The tables and the starting therapists are in `lib/db/schema.ts`.

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run lint` | Lint with ESLint |
| `npm run stripe-server` | Start the local Stripe webhook server |
| `npm run generate-data` | Generate training-data samples (uses `.env`) |

## Safety & Crisis Handling

`lib/crisis.ts` scans messages for high-risk language. It only knows English phrases. The wellness system prompt in `lib/wellness-system-prompt.ts` enforces:

- No diagnosis, medication, or medical advice
- Active-listening tone with reflection over prescription
- Escalation to professional or emergency resources when risk is detected

If you fork this project, review both files before deploying — these guardrails are the difference between a helpful companion and a harmful one.

## Deployment

Set `AUTH_SECRET` on the host, and `GEMINI_API_KEY` or `OPENAI_API_KEY` for real replies.

**On [Vercel](https://vercel.com)**, files don't last, so the app needs Postgres to keep accounts and chats:

1. Add Neon Postgres to the project from Vercel's Storage tab or Marketplace. It has a free plan, and it fills in `DATABASE_URL`.
2. Deploy again, because only new deployments get new settings.

A free Neon database sleeps when nobody is using it and wakes up by itself on the next visit. Without `DATABASE_URL` the app still runs on Vercel, but new accounts and chats disappear after a while.

**On a server with a disk**, run `npm run build` and `npm start`. If the disk is mounted somewhere else, point `DATA_DIR` to a folder on it.

The Stripe webhook server (`npm run stripe-server`) is hosted separately. For now it only logs completed payments. It doesn't record them in the database.

## License

Private project. All rights reserved unless a `LICENSE` file is added.
