# Opticare AI walkthrough

[README](../README.md) · [Plan](#plan-a-visit) · [Book](#book-an-appointment) · [Dashboard](#patient-dashboard) · [Voice and plans](#voice-and-plans) · [Admin](#practice-dashboard) · [Mobile](#mobile-views)

Follow Sam as they book a vision screening with Dr. Ava Patel, then see how the practice manages that visit. All screenshots are stored in this repository. The public site was captured locally. Protected screens use the app’s components in an isolated preview with fictional accounts, providers and visits. The booking and email responses are simulated. No real calls, payments or appointments were made.

## Plan a visit

Open `/` and drag the divider to compare the original photograph with a filtered version. **Expand Vision Lab** adds an intensity slider and reset control. The demo illustrates photo effects and cannot measure eyesight.

![Homepage with Vision Lab](screenshots/home.jpg)

[Open the expanded color comparison](screenshots/vision.jpg) · [Read the appointment FAQ](screenshots/faq.jpg)

Choose **Plan a visit**. Sam selects **Vision Screening**, Saturday, January 2 and **Afternoon**. The summary shows 45 minutes and a $90 visit fee. **Sign in to find a doctor** carries the preferences into booking. No time is reserved yet.

![Planner showing the preferred day, afternoon and screening fee](screenshots/planner.jpg)

## Book an appointment

**1. Compare openings.** At `/appointments`, search by provider name or specialty. The directory prioritizes matching times. Sam chooses Dr. Patel, whose afternoon openings start at 14:00. Returning users can choose **Compare openings** directly.

![Provider cards with afternoon availability and first start times](screenshots/providers.jpg)

**2. Pick a start time.** Select 14:00 in the preferred session. The list accounts for the full visit duration and both the patient’s and doctor’s schedules. **Change provider** returns to the directory.

![Time picker with 14:00 selected for a 45-minute screening](screenshots/time.jpg)

**3. Review the visit.** Check the provider, date, clinic time zone, location and fee. **Edit visit** returns to the picker. **Confirm booking** checks the slot again before saving.

![Booking review for Dr. Patel showing the fee and appointment details](screenshots/review.jpg)

**4. Save the details.** Choose **Add to calendar** for an ICS file or **View my appointments** for the dashboard. If email delivery fails, check the dashboard before booking again.

![Sample confirmation with calendar download and dashboard link](screenshots/confirmation.jpg)

## Patient dashboard

At `/dashboard`, **Upcoming** shows the visit and the provider’s phone number. **History** holds past and cancelled visits.

![Sam’s dashboard showing a confirmed appointment and visit controls](screenshots/dashboard.jpg)

Sam selects **Reschedule** to move the visit from 14:00 to 15:00. Compare the two times before pressing **Confirm new time**. If the replacement is unavailable, the original visit stays booked. Update any downloaded calendar reminders separately.

![Rescheduling dialog comparing the original and proposed start times](screenshots/reschedule.jpg)

Rescheduling and cancellation are available at least 24 hours before the visit. For later changes, contact the provider.

## Voice and plans

**Meet Opti** on the homepage offers a [recorded sample](../public/opticare-preview.mp3) and a free question builder.

![Opti and the recorded voice sample](screenshots/assistant.jpg)

Use **Make a question list** to pick prompts or add questions in your own words. Download the text file before leaving the page.

![Question builder with two questions selected](screenshots/questions.jpg)

On `/voice`, subscribers choose **Start call** and allow microphone access. During a call they can mute, follow the transcript and end the session. Opti provides general information and cannot diagnose conditions or handle emergencies.

![Voice assistant ready to start a call with suggested questions in the transcript panel](screenshots/voice.jpg)

Open **Plans** at `/pro` to see the subscription options provided by Clerk. Booking is free on every plan. The visit fee is separate from the monthly subscription.

The [full homepage](screenshots/homepage-full.jpg) and [pricing cards](screenshots/pricing.jpg) were captured before a price correction. The homepage now matches the monthly rates shown below, $5 for AI Basic and $9 for AI Pro.

The screenshot shows the test billing configuration. The dental guidance entry is a placeholder in Clerk. Opticare focuses on eye care.

![Clerk pricing table showing the three configured plans](screenshots/plans.jpg)

## Practice dashboard

A practice administrator signs in with a verified email matching `ADMIN_EMAIL` and follows **Practice dashboard** to `/admin`. The [setup guide](setup.md#admin-access) explains the server-side access check.

![Practice dashboard showing provider totals and appointment records](screenshots/admin.jpg)

1. **Check activity.** The totals show three active doctors, three appointments and one completed visit in this example.
2. **Manage providers.** Choose **Add Doctor** to enter a new provider’s details. Choose **Edit** on an existing card to update contact information or change booking availability.
3. **Find a visit.** Search by patient, doctor or status. Sam’s screening appears in the appointment table with its time, duration and status.
4. **Record completion.** Choose **Mark complete** after the visit. **Undo completion** corrects a mistaken update. Cancelled visits have no completion action.

| Add a provider | Edit a provider |
| --- | --- |
| [![Add Doctor form](screenshots/add-doctor.jpg)](screenshots/add-doctor.jpg) | [![Edit Doctor form with active status](screenshots/edit-doctor.jpg)](screenshots/edit-doctor.jpg) |

## Mobile views

| Homepage | Patient dashboard | Change time |
| --- | --- | --- |
| ![Mobile Vision Lab](screenshots/mobile-home.jpg) | ![Mobile visit controls](screenshots/mobile-dashboard.jpg) | ![Mobile time picker](screenshots/mobile-move.jpg) |

[Back to the project](../README.md) · [Run locally](setup.md)
