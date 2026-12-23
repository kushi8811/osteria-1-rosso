import test from "node:test";
import assert from "node:assert/strict";
import { handleBooking } from "../app/_lib/bookingHandler.mjs";
import { deliverBookingEmails } from "../app/_lib/mail.mjs";
const booking = {id:"77a2423c-41ad-4aec-abc0-ee3752ea413a",name:"Test Guest",email:"guest@example.com",date:"2099-11-20",time:"18:00",guests:2,specialRequest:"",language:"en"};
const request = object => new Request("https://example.com/api/booking",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(object)});
function fixture({dbError=null,ownerFails=false,bothFail=false,transportFails=false}={}){
  const calls=[];
  const config={
    MAX_GUESTS_PER_BOOKING:20,GMAIL_USER:"sender@example.com",GMAIL_APP_PASSWORD:"test-password",
    BUSINESS_EMAIL:"owner@example.com",BOOKING_ORIGIN:"https://example.com",
    supabase:{from(name){assert.equal(name,"bookings");return {insert:async rows=>{
      calls.push(["insert",rows]);return {error:dbError};
    }}}},
    createBookingTransport:()=>{
      if(transportFails)throw Object.assign(Error("Bad credentials"),{code:"EAUTH"});
      return {sendMail:async message=>{
        calls.push(["send",message.to]);
        if(bothFail||(ownerFails&&message.to==="owner@example.com"))throw Object.assign(Error("simulated failure"),{code:"EAUTH"});
        return {accepted:[message.to]};
      }};
    },
    deliverBookingEmails,
  };
  return {calls,config};
}
test("direct insertion saves accepted booking and sends two emails",async()=>{
  const {calls,config}=fixture();
  const response=await handleBooking(request(booking),config);
  assert.equal(response.status,200);
  assert.deepEqual(await response.json(),{code:"confirmed",bookingId:booking.id,restaurantNotificationSent:true,customerConfirmationSent:true});
  assert.deepEqual(calls.map(x=>x[0]),["insert","send","send"]);
  assert.deepEqual(calls[0][1][0],{id:booking.id,name:booking.name,email:booking.email,date:booking.date,time:booking.time,guests:booking.guests,specialRequest:"",status:"accepted"});
});
test("bad Gmail credentials do not block Supabase saving the booking",async()=>{
  const {calls,config}=fixture({bothFail:true});
  const response=await handleBooking(request(booking),config);
  assert.equal(response.status,200);
  const result=await response.json();
  assert.equal(result.code,"confirmed");
  assert.equal(result.restaurantNotificationSent,false);
  assert.equal(result.customerConfirmationSent,false);
  assert.equal(calls[0][0],"insert");
});
test("transport setup failure leaves saved reservation intact",async()=>{
  const {calls,config}=fixture({transportFails:true});
  const response=await handleBooking(request(booking),config);
  assert.equal(response.status,200);
  assert.equal((await response.json()).restaurantNotificationSent,false);
  assert.deepEqual(calls.map(x=>x[0]),["insert"]);
});
test("database insert failure does not send a false confirmation",async()=>{
  const {calls,config}=fixture({dbError:{code:"42501"}});
  assert.equal((await handleBooking(request(booking),config)).status,503);
  assert.deepEqual(calls.map(x=>x[0]),["insert"]);
});
test("duplicate UUID does not cause another notification",async()=>{
  const {calls,config}=fixture({dbError:{code:"23505"}});
  const response=await handleBooking(request(booking),config);
  assert.equal(response.status,409);
  assert.deepEqual(await response.json(),{code:"duplicate",bookingId:booking.id});
  assert.deepEqual(calls.map(x=>x[0]),["insert"]);
});
test("one failed email does not stop the other",async()=>{
  const {config}=fixture({ownerFails:true});
  const body=await (await handleBooking(request(booking),config)).json();
  assert.equal(body.code,"confirmed");
  assert.equal(body.restaurantNotificationSent,false);
  assert.equal(body.customerConfirmationSent,true);
});
test("December 31 does not touch database or mail",async()=>{
  const {calls,config}=fixture();
  assert.equal((await handleBooking(request({...booking,date:"2099-12-31"}),config)).status,400);
  assert.deepEqual(calls,[]);
});
