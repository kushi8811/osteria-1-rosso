# Antica Osteria 1 Rosso — 2026 website

A complete Next.js redesign of the restaurant's original project, with its supplied 2026 menu, English/Italian navigation and content, original restaurant and staff photographs, and a new editorial steak image created for this project.

## Launch on your Mac

1. Extract the ZIP.
2. Open the extracted `osteria-1-rosso-redesign` folder in VS Code.
3. In the terminal inside that folder run:

   ```sh
   npm run dev
   ```

4. Open http://localhost:3000 (the terminal will tell you if another port is used).

Node.js 20 or 22 LTS and npm are recommended. On the first launch, the dev script runs `npm ci` automatically if Next.js is not installed. You need internet for that first installation. Subsequent launches use the local dependencies. The ZIP deliberately does not bundle platform-specific `node_modules` or generated `.next` output.

## Production

```sh
npm ci
npm run build
npm run start
```

In Vercel, import the project as a Next.js application, use the standard build command, and connect `anticaosteria1rosso.com`. The package lock pins the installation tested here. React's stable version replaces the previous release candidate, and the incompatible cookie package is no longer needed. Keep the new domain verified before testing real bookings.

## What's included

- Homepage with a romantic, rustic Florence-inspired editorial design, the 2026 menu's signature dishes, original restaurant photography, and a new AI-generated steak photograph.
- Responsive menus with all 2026 dishes, prices, printed allergen references, the unmodified original PDF, and a ten-page original menu viewer. The original regular menu images have been removed.
- Our story, gallery with keyboard-enabled lightbox, New Year's Eve menu, and booking pages.
- Italian/English content and persistent language selection; Italian menu names are kept authentic and English menu descriptions are presented to English-language visitors.
- Search metadata for each page, Restaurant structured data, sitemap and robots.txt for the new domain.
- Existing Google review lookup and Google Tag Manager ID. Analytics loads only after optional cookie acceptance; review retrieval gracefully falls back to a Google Maps link.
- Existing Supabase bookings table, Gmail SMTP credentials and booking status vocabulary. The owner receives the accept/reject link at the new .com domain; the link opens a confirmation screen before updating the database and emailing the guest.
- The old WhatsApp link used a fictitious number, so the booking page uses the actual restaurant phone instead. Add a verified WhatsApp number later if required.

## Booking configuration and live verification

The credentials supplied in the original project have been preserved in server-side source as requested. The mail variables in `app/_lib/bookingConfig.js` can also be overridden by Vercel environment variables: `GMAIL_APP_PASSWORD`, `GMAIL_USER`, `BUSINESS_EMAIL`, `SITE_URL` (default `https://www.anticaosteria1rosso.com`).

Keep this project private: it still contains the original integration credentials. Never upload the supplied ZIP to a public repository.

The reservation flow is a request, not an instant confirmation. The restaurant must accept or reject it. If the request is saved but the owner-notification email fails, the visitor is advised to call instead of submitting a duplicate request.

Before going live, make one agreed test reservation using the new domain, verify the pending row in Supabase, check the restaurant inbox and approve it from the new domain. Verify that the status changes to accepted and that the test guest receives confirmation. The existing Supabase row-level permissions must allow the relevant operations. A genuine booking and email were not sent during the redesign.

The New Year's Eve artwork is from the old project, not the new regular menu. Confirm its accuracy and the actual offer with the restaurant before publishing. On the updated page the guest is prompted to confirm the active special menu and availability.

## Sources and asset locations

- Restaurant-supplied original photographs: `public/osteria-images/`.
- New generated promotional steak image: `public/osteria-images/bistecca-editorial.png` (illustrative).
- The supplied current menu: `public/menu-2026/menu-osteria-2026.pdf`.
- Original menu page renders: `public/menu-2026/page-01.jpg` through `page-10.jpg`.
- Editable menu data: `app/_components/Menu2026.js`.
- Local typefaces and OFL licenses: `public/fonts/`.

The restaurant should verify the current menu's printed allergen references and prices before publication. Lack of an allergen number is not a guarantee that a dish is allergen-free.
