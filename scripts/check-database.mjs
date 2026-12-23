import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "../app/_lib/bookingConfig.mjs";
try {
  const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  // Check the table endpoint, but fetch no booking data and create no reservation.
  const { error } = await db.from("bookings")
    .select("id,date,time,guests,status", { head: true }).limit(0);
  if (error) throw Object.assign(new Error(error.message), { code: error.code });
  console.log("Existing Supabase bookings endpoint reached. No reservation was created. This read-only check does not prove insertion permissions.");
} catch (err) {
  console.error("Database connectivity check:", err.code || err.message);
  console.error("A read-only check may fail if your original anon key is allowed to insert but not read. Test one agreed booking to verify writes.");
  process.exitCode = 1;
}
