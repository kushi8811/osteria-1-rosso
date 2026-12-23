import { createBookingTransport } from "../app/_lib/mail.mjs";

import { GMAIL_USER as user, GMAIL_APP_PASSWORD as password, BUSINESS_EMAIL } from "../app/_lib/bookingConfig.mjs";
try {
  const transport = createBookingTransport(user, password);
  await transport.verify();
  console.log("SMTP authentication succeeded.");
  if (process.argv.includes("--send")) {
    // Explicit opt-in. Send only a delivery test to the configured restaurant inbox.
    const result = await transport.sendMail({
      from: user, to: BUSINESS_EMAIL,
      subject: "Osteria website — email test",
      text: "This is a test email from the new reservation system. No booking was created."
    });
    if (!result.accepted?.length) throw Error("SMTP did not accept the test email");
    console.log("Test email accepted by the SMTP server. Check the restaurant inbox (and Spam).");
  }
} catch (err) {
  console.error("SMTP test failed:", err.code || err.message);
  process.exitCode = 1;
}
