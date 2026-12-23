import { validateReservation, bookingMessages } from "./bookingCore.mjs";

const response = (code, status, extra = {}) => Response.json({ code, ...extra }, { status, headers: { "Cache-Control": "no-store" } });

export async function handleBooking(req, {
  supabase, createBookingTransport, deliverBookingEmails,
  BOOKING_ORIGIN, BUSINESS_EMAIL, GMAIL_USER, GMAIL_APP_PASSWORD,
  MAX_GUESTS_PER_BOOKING
}) {
  let form;
  try { form = await req.json(); } catch { return response("invalid", 400); }

  const { booking, language, error } = validateReservation(form, MAX_GUESTS_PER_BOOKING);
  if (error) return response(error, 400);

  // The original working insertion pattern. No RPC, select, new columns, or admin key.
  // Confirm automatically instead of waiting for the restaurant to accept a request.
  try {
    const { error: dbError } = await supabase.from("bookings").insert([{
      ...booking, status: "accepted"
    }]);
    if (dbError) {
      console.error("Booking insert failed:", dbError.code || "DATABASE_ERROR");
      if (dbError.code === "23505") return response("duplicate", 409, { bookingId: booking.id });
      return response("service_unavailable", 503);
    }
  } catch (err) {
    console.error("Booking insert failed:", err.code || "DATABASE_ERROR");
    return response("service_unavailable", 503);
  }

  // Save first, like the original app. SMTP errors must never undo a saved booking
  // or instruct a guest to book again. Each email is attempted independently.
  let delivery = { restaurantNotificationSent: false, customerConfirmationSent: false };
  try {
    const transport = createBookingTransport(GMAIL_USER, GMAIL_APP_PASSWORD);
    delivery = await deliverBookingEmails(transport, bookingMessages(booking, language, GMAIL_USER, BUSINESS_EMAIL, BOOKING_ORIGIN));
  } catch (err) {
    console.error("Booking saved; notification setup failed:", err.code || "MAIL_ERROR");
  }

  return response("confirmed", 200, { bookingId: booking.id, ...delivery });
}
