function retired() {
  return new Response("Online bookings are now automatically confirmed. Please review any older pending reservations in the restaurant booking database.", {
    status: 410, headers: { "Content-Type":"text/plain; charset=utf-8", "Cache-Control":"no-store", "X-Robots-Tag":"noindex" }
  });
}
export const GET = retired;
export const POST = retired;
