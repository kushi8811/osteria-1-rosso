import nodemailer from "nodemailer";

export function createBookingTransport(user, password) {
  if (!user || !password) throw new Error("Gmail app password or username is missing");
  return nodemailer.createTransport({
    host: "smtp.gmail.com", port: 465, secure: true,
    auth: { user: user.trim(), pass: password.replace(/\s/g, "") },
    connectionTimeout: 9000, greetingTimeout: 9000, socketTimeout: 15000
  });
}

export async function deliverBookingEmails(transport, messages) {
  // Always attempt both emails even if one fails.
  const results = await Promise.allSettled([
    transport.sendMail(messages.restaurant),
    transport.sendMail(messages.customer)
  ]);
  const accepted = result => result.status === "fulfilled" && result.value.accepted?.length > 0;
  for (let i = 0; i < results.length; i++) {
    if (!accepted(results[i])) {
      console.error(i === 0 ? "Restaurant notification failed" : "Customer confirmation failed",
        results[i].status === "rejected" ? results[i].reason?.code || "SMTP_ERROR" : "NOT_ACCEPTED");
    }
  }
  return { restaurantNotificationSent: accepted(results[0]), customerConfirmationSent: accepted(results[1]) };
}
