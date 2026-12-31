# Running Opticare AI

[Project overview](../README.md) · [Screenshot walkthrough](walkthrough.md)

## Requirements

- Node.js 22 LTS recommended
- npm
- PostgreSQL database
- Clerk application
- Optional Vapi assistant for live voice calls
- Optional Resend account for confirmation emails

## Local Setup

1. Install dependencies:

	```bash
	npm ci
	```

2. Create a `.env` file in the project root. Never commit this file. Omit the Vapi and Resend variables when testing without those services.

	```env
	NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_key
	CLERK_SECRET_KEY=sk_test_your_key
	DATABASE_URL="postgresql://user:password@host/database?sslmode=require"
	NEXT_PUBLIC_VAPI_ASSISTANT_ID=your_vapi_assistant_id
	NEXT_PUBLIC_VAPI_API_KEY=your_vapi_public_key
	RESEND_API_KEY=re_your_api_key
	RESEND_FROM="Opticare <appointments@your-verified-domain.com>"
	NEXT_PUBLIC_CLINIC_TIME_ZONE=America/New_York
	ADMIN_EMAIL=admin@example.com
	NEXT_PUBLIC_APP_URL=http://localhost:3000
	```

3. Generate the Prisma client. For a **new, empty development database**, initialize the tables from the schema. This repository does not include migration history.

	```bash
	npx prisma generate
	npx prisma db push
	```

4. Start the development server:

	```bash
	npm run dev
	```

5. Open [http://localhost:3000](http://localhost:3000). To populate an empty directory, sign in with a verified admin address and add an active doctor under **Practice dashboard**. See the [admin walkthrough](walkthrough.md#practice-dashboard).

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server with Turbopack |
| `npm run build` | Generate Prisma and create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run Biome checks on app code, config and tests |
| `npm run typecheck` | Check TypeScript after Prisma generation |
| `npm test` | Run scheduling and server action tests with mocked services |
| `npm run format` | Format files with Biome |

The root Biome commands focus on Opticare. The separate `clerk-nextjs` starter and generated shadcn components under `src/components/ui` are excluded from formatting and linting. TypeScript still checks the UI components.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Public homepage with Vision Lab, `/#plan` visit planner and `/#assistant` voice sample |
| `/appointments` | Provider selection and appointment booking |
| `/dashboard` | Patient dashboard |
| `/voice` | AI voice assistant |
| `/pro` | Subscription and premium features |
| `/admin` | Protected administrator dashboard |

## Admin Access

The practice dashboard, doctor management actions and practice-wide appointment actions require a signed-in Clerk user with a verified email matching `ADMIN_EMAIL` (case-insensitive). Leave it unset to disable admin access. Administrators see a link on their dashboard. There is no development bypass.

## Planning a visit

The public planner uses the same fees, dates and durations as booking. Providers and live openings require sign-in. Continuing from the planner puts only the service ID, preferred day, time preference and timestamp in tab-scoped session storage. The booking page consumes this once and rejects plans older than 30 minutes or outside the current booking window. The URL carries only a planner flag. If storage is disabled, sign-in continues with a fresh booking. Signed-in users can also compare openings directly from the provider directory.

The question-list builder keeps drafts in component memory. It sends no questions to the server or to the voice assistant. Patients can download their list as a local text file before leaving the page.

## Scheduling

- Set `NEXT_PUBLIC_CLINIC_TIME_ZONE` to the clinic’s IANA time zone **before building**. The default is `America/New_York`. Existing appointment dates are treated as calendar days at UTC midnight and the time column holds the clinic’s wall-clock time. Changing this setting does not convert existing records.
- The next five calendar days are offered, with half-hour starts from 09:00 to noon and 14:00 to 17:00. Visits must fit entirely inside one session. Review the opening hours, fees and durations in `src/lib/schedule.ts` before deployment. Holidays and per-provider hours are not configured.
- Both the patient and provider must be available. The booking action rechecks availability within a serializable PostgreSQL transaction. Older bookings with a 30-minute default reserve at least the duration of the matching exam. Existing overlapping records are not modified.
- Patients can cancel or reschedule their own confirmed visits at least 24 hours ahead. Later changes go through the provider. Changing time keeps the provider and visit type fixed. A serializable transaction rechecks the requested time against both schedules before updating the existing visit. Both changes require the version of the appointment the patient saw.
- Calendar downloads use UTC start and end times converted from the clinic’s local time, with no patient name, provider name or visit reason. A download is a snapshot. Patients should update their calendar if a visit moves or is cancelled.
- The signed-in booking and rescheduling actions send email directly after the transaction, using the verified Clerk primary address. The old `/api/send-appointment-email` endpoint was removed. Configure `RESEND_FROM` with a verified sender for real delivery. If unset, the Resend test sender is used. `NEXT_PUBLIC_APP_URL` enables the dashboard link in the email. Email failure leaves the visit booked.

## Voice and billing

Configure Clerk Billing with the plan identifiers `ai_basic` and `ai_pro`. The [homepage prices](../src/components/landing/PricingSection.tsx) are static. Check them against Clerk when changing plans. Before launch, remove the dental guidance placeholder from the AI Basic description in Clerk and verify the listed benefits against the features enabled for each plan.

The landing page plays a local, prerecorded AI-generated sample. Live calls use the configured Vapi assistant and may sound different.

## Database

The Prisma schema is located at `prisma/schema.prisma`. The PostgreSQL connection is read from `DATABASE_URL`.

Useful commands:

```bash
npx prisma generate
npx prisma migrate dev
npx prisma studio
```

Run migrations only when you intentionally want to change the database schema.

## Deployment

The project is configured for a Node.js deployment platform such as Sevalla using these commands:

```text
Install: npm ci
Build:   npm run build
Start:   npm run start
```

Add every required environment variable in the deployment platform. Local `.env` files are not deployed automatically. Set `NEXT_PUBLIC_APP_URL` to the production URL, for example:

```env
NEXT_PUBLIC_APP_URL=https://your-production-domain.com
```

Before redeploying, verify locally:

```bash
npm ci
npx prisma generate
npm run lint
npm run typecheck
npm test
npm run build
```
