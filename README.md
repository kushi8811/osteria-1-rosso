# Antica Osteria 1 Rosso — direct instant bookings

This is the latest restaurant website design, using the restaurant's original working Supabase integration. No environment file, database function, SQL migration or service-role key is required.

## December 31 update
The New Year's Eve feature now includes the supplied English and Italian menus, first seating 19:00–21:00 (€65 per person), second seating 21:00–00:00 (€80 per person), and drinks excluded. The existing contact-only booking rule for December 31 is unchanged. Telephone: +39 0559867067. WhatsApp: +39 3397350706. Both channels and the email address are presented separately on the website and in reservation messages.

## Run locally

Open the extracted project in VS Code and run:

```sh
npm install
npm run dev
```

Visit http://localhost:3000/booking. Node.js 22+ is recommended (the older Node 20 Supabase message is a warning, not the booking failure).

The complete original integration configuration is already present in the server-side file `app/_lib/bookingConfig.mjs` (Gmail sender and app password, existing Supabase URL/anon key, Google Places API key and public site URL). It is only imported by server modules, not browser components. This project is a private copy; don't publish its credentials or include them in a public repository.

## What the booking system does

- Saves one row directly to the **existing bookings table** exactly as the old site did, changing the status to `accepted` for immediate confirmation.
- No new fields, table changes, RPC calls or SQL setup. December 31 remains contact-only; normal times, date validation and maximum 20 guests per individual reservation are retained.
- Sends an Italian notification to the restaurant and a bilingual-choice confirmation email to the customer.
- Database insertion happens first. Even if Gmail fails to authenticate, the reservation remains saved and accepted, the guest gets the reservation reference and an honest warning that the email failed, and is asked to phone the restaurant if the owner notification failed. Do not book a second time.
- The full simultaneous 20-seat capacity check was removed to restore the original no-migration integration at the owner's request. The 20-guest maximum now applies per reservation, not across concurrent reservations. The restaurant must manage overlapping reservations/walk-ins manually.
- The existing pending requests from the previous website are unchanged. Check them separately. Any old SQL functions from an earlier attempt are not used. If someone previously revoked the original anon key's insert permission, it must be restored to make the original connection work (no such migration is required otherwise).

## Check the integrations

```sh
npm run check:database
npm run check:mail
```

The database check accesses the original table endpoint without reading personal booking records or creating a reservation. Its result does not prove that row insertion is permitted. The real booking test verifies this.

If SMTP returns EAUTH, the original password is being rejected by Gmail. Update the one `GMAIL_APP_PASSWORD` value in `app/_lib/bookingConfig.mjs` using a freshly generated Google App Password from the sender's account (https://myaccount.google.com/apppasswords). The exact supplied original app password was restored, not a newly generated password. The previous Google authentication rejection cannot be corrected by changing Next.js or Supabase.

To send a mail-only test to the restaurant inbox, without creating a booking:

```sh
npm run check:mail -- --send
```

Once ready, coordinate a clearly marked test booking on localhost using your own email and check the existing Supabase bookings table for the new accepted row, the restaurant inbox and your inbox. Local booking submissions still write to the real database, so remove the test booking afterwards. If the email fails, the UI shows its actual delivery status instead of pretending it went through.

## Deploy

The project preserves the latest bilingual design, carousel, New Year's Eve feature, new telephone, Florence location section and SEO. No DNS changes are needed. Copy into your existing Git project and deploy to the existing Vercel project after the live reservation and both inboxes have been tested. The restored configuration contains private credentials; do not push them to a public/shared repository.

```sh
npm test
npm run build
```

Local automated tests simulate the database and mail service: valid booking, duplicate rejection, bad Gmail credentials after successful insertion, independent notification failures and input validation. Building successfully and these tests do not prove live email delivery. No real reservation was created by automated checks.
