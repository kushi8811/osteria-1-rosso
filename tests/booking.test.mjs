import test from "node:test";
import assert from "node:assert/strict";
import { validateReservation, bookingMessages, florenceNow } from "../app/_lib/bookingCore.mjs";
import { createBookingTransport, deliverBookingEmails } from "../app/_lib/mail.mjs";
const now=new Date("2026-12-21T16:00:00Z");
const input={id:"77a2423c-41ad-4aec-abc0-ee3752ea413a",name:"Test <Guest>",email:"test@example.com",date:"2026-12-22",time:"18:30",guests:2,specialRequest:"<script>test</script>",language:"it"};
test("valid booking is accepted by validation",()=>assert.equal(validateReservation(input,20,now).booking.guests,2));
test("rejects above 20 guests, invalid dates, invalid times and email",()=>{
  for(const item of [{guests:21},{guests:1.5},{date:"2026-02-30"},{time:"23:00"},{time:"19:13"},{email:"not an email"},{id:"invalid"}])assert.equal(validateReservation({...input,...item},20,now).error,"invalid");
});
test("rejects elapsed Florence time and past days",()=>{
  assert.deepEqual(florenceNow(now),{date:"2026-12-21",time:"17:00"});
  assert.equal(validateReservation({...input,date:"2026-12-21",time:"16:30"},20,now).error,"past");
  assert.equal(validateReservation({...input,date:"2026-12-20"},20,now).error,"past");
});
test("December 31 is always contact-only",()=>assert.equal(validateReservation({...input,date:"2026-12-31"},20,now).error,"special"));
test("both emails include confirmed details, correct recipients and escaped HTML",()=>{
  const messages=bookingMessages(input,"it","sender@example.com","owner@example.com","https://www.anticaosteria1rosso.com");
  assert.equal(messages.restaurant.to,"owner@example.com");
  assert.equal(messages.customer.to,input.email);
  assert.equal(messages.customer.subject,"Prenotazione confermata!");
  assert.equal(messages.restaurant.replyTo,input.email);
  assert.ok(messages.restaurant.html.includes("&lt;script&gt;"));
  assert.ok(!messages.restaurant.html.includes("<script>"));
  assert.ok(!messages.restaurant.html.includes("/api/update-booking"));
  assert.ok(messages.customer.html.includes('href="tel:+390559867067"'));
  assert.ok(messages.customer.html.includes('href="https://wa.me/393397350706"'));
  assert.ok(messages.customer.html.includes("+39 0559867067"));
  assert.ok(messages.customer.html.includes("+39 3397350706"));
  assert.ok(messages.customer.text.includes("Telefono: +39 0559867067"));
  assert.ok(!messages.customer.html.includes("tel:+393397350706"));
});
test("if one mail fails the other is still attempted",async()=>{
  const result=await deliverBookingEmails({sendMail:async message=>{
    if(message.to==="owner")throw Object.assign(new Error("test"),{code:"EAUTH"});
    return {accepted:[message.to]};
  }},{restaurant:{to:"owner"},customer:{to:"guest"}});
  assert.deepEqual(result,{restaurantNotificationSent:false,customerConfirmationSent:true});
});
test("missing app password fails early",()=>assert.throws(()=>createBookingTransport("test@example.com","")));
