import { supabase } from "@/app/utils/supabaseClient";
import { BOOKING_ORIGIN, BUSINESS_EMAIL, GMAIL_USER, GMAIL_APP_PASSWORD, MAX_GUESTS_PER_BOOKING } from "@/app/_lib/bookingConfig.mjs";
import { createBookingTransport, deliverBookingEmails } from "@/app/_lib/mail.mjs";
import { handleBooking } from "@/app/_lib/bookingHandler.mjs";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req) {
  return handleBooking(req, {
    supabase, createBookingTransport, deliverBookingEmails,
    BOOKING_ORIGIN, BUSINESS_EMAIL, GMAIL_USER, GMAIL_APP_PASSWORD,
    MAX_GUESTS_PER_BOOKING
  });
}
