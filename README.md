# Opticare AI

Opticare helps patients find an eye doctor, compare appointment times and prepare questions for their visit. Practice staff use a separate dashboard to manage providers and track appointments.

**[Take the screenshot tour](docs/walkthrough.md)** · [Practice dashboard](#practice-dashboard) · [Mobile views](docs/walkthrough.md#mobile-views) · [Run locally](docs/setup.md)

[![Opticare homepage with a draggable Vision Lab comparison of a coastal photograph](docs/screenshots/home.jpg)](docs/walkthrough.md#plan-a-visit)

## Patient walkthrough

Follow a 45-minute vision screening from the first visit to a change of plans. The tour uses fictional records and works without an account or a hosted deployment.

| [1 · Plan a visit](docs/walkthrough.md#plan-a-visit) | [2 · Compare providers](docs/walkthrough.md#book-an-appointment) |
| --- | --- |
| [![Planner showing visit prices, dates and a preferred afternoon](docs/screenshots/planner.jpg)](docs/screenshots/planner.jpg) | [![Providers ranked by matching availability](docs/screenshots/providers.jpg)](docs/screenshots/providers.jpg) |
| **[3 · Choose a time](docs/walkthrough.md#book-an-appointment)** | **[4 · Manage the visit](docs/walkthrough.md#patient-dashboard)** |
| [![Screening with an afternoon slot selected](docs/screenshots/time.jpg)](docs/screenshots/time.jpg) | [![Patient dashboard with an upcoming appointment](docs/screenshots/dashboard.jpg)](docs/screenshots/dashboard.jpg) |

Booking is free. The [review screen](docs/screenshots/review.jpg) shows the visit fee before confirmation. Patients can download a calendar event and [reschedule](docs/screenshots/reschedule.jpg) with the same provider or cancel at least 24 hours in advance.

## Voice and visit preparation

[Meet Opti](docs/walkthrough.md#voice-and-plans) or [listen to the recorded preview](public/opticare-preview.mp3). Anyone can build a [question list](docs/screenshots/questions.jpg) and download it before an exam. AI Basic and AI Pro subscribers can talk to Opti by voice and follow a live transcript.

| [Talk to Opti](docs/walkthrough.md#voice-and-plans) | [Prepare questions](docs/screenshots/questions.jpg) |
| --- | --- |
| ![Voice assistant ready to start a call](docs/screenshots/voice.jpg) | ![Question list with downloadable prompts](docs/screenshots/questions.jpg) |

## Practice dashboard

Administrators can review provider availability, search visits by patient, doctor or status, and mark visits complete. The server checks for a verified Clerk email matching `ADMIN_EMAIL` before granting access.

[![Practice dashboard with four totals, three provider cards and searchable appointments using fictional records](docs/screenshots/admin.jpg)](docs/screenshots/admin.jpg)

[Add a doctor](docs/screenshots/add-doctor.jpg) · [Edit availability](docs/screenshots/edit-doctor.jpg) · [Admin walkthrough](docs/walkthrough.md#practice-dashboard)

## How it works

- **Interface** — Next.js 15 App Router, React 19, TypeScript, Tailwind CSS and TanStack Query.
- **Scheduling** — Prisma and PostgreSQL check both calendars inside a serializable transaction. A failed reschedule leaves the original appointment in place.
- **Accounts and subscriptions** — Clerk handles authentication and billing. Vapi powers live calls.
- **Confirmations** — Resend and React Email send booking and rescheduling details to a verified address.

## Development

Start with the [setup guide](docs/setup.md) for environment variables, database initialization, route access, scheduling rules and deployment. After setup, run the checks locally.

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

[Scheduling logic](src/lib/schedule.ts) · [Appointment actions](src/lib/actions/appointments.ts) · [Database schema](prisma/schema.prisma) · [Tests](tests) · [Vision Lab artwork](docs/vision-lab.md)
