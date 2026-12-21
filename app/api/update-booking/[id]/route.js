import nodemailer from "nodemailer";
import { supabase } from "@/app/utils/supabaseClient";
import { BUSINESS_EMAIL,GMAIL_USER,GMAIL_APP_PASSWORD } from "@/app/_lib/bookingConfig";
const escape = value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
const valid=(id,status)=>/^[0-9a-f-]{36}$/i.test(id)&&["accepted","rejected"].includes(status);
function page(title,body,status=200){
  return new Response(`<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)}</title><style>body{background:#f7f3eb;color:#2d211b;font:16px/1.6 system-ui;margin:0;padding:24px}main{max-width:550px;margin:48px auto;background:#fffaf2;border:1px solid #dbd0bf;padding:32px}h1{font-family:Georgia,serif;color:#762a2b}button,a{display:inline-block;background:#762a2b;color:#fff;border:0;padding:12px 20px;text-decoration:none;font:inherit;cursor:pointer}</style></head><body><main><h1>${escape(title)}</h1>${body}</main></body></html>`,{status,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Robots-Tag":"noindex"}});
}
async function getBooking(id){
  const {data,error}=await supabase.from("bookings").select("*").eq("id",id).single();
  return error?null:data;
}
// Email links show a confirmation page rather than changing bookings if a mail scanner visits.
export async function GET(request,{params}){
  const {id}=await params;
  const status=request.nextUrl.searchParams.get("status");
  if(!valid(id,status))return page("Invalid booking link","<p>Check your original booking email.</p>",400);
  try{
    const booking=await getBooking(id);
    if(!booking)return page("Booking not found","<p>No reservation matches this link.</p>",404);
    if(booking.status!=="pending")return page("Already processed",`<p>This booking is currently ${escape(booking.status)}.</p>`);
    return page(status==="accepted"?"Accept this booking?":"Reject this booking?",`<p><strong>${escape(booking.name)}</strong><br>${escape(booking.date)} at ${escape(booking.time)} · ${escape(booking.guests)} guests</p><p>Confirm your decision below. The guest will receive an email.</p><form method="post"><input type="hidden" name="status" value="${status}"><button>Confirm ${status==="accepted"?"acceptance":"rejection"}</button></form>`);
  }catch{return page("Unable to retrieve booking","<p>Please try again.</p>",500);}
}
export async function POST(request,{params}){
  const {id}=await params;
  let status;
  try{status=(await request.formData()).get("status");}catch{return page("Invalid request","<p>Open the original email link.</p>",400);}
  if(!valid(id,status))return page("Invalid request","<p>Open the original email link.</p>",400);
  try{
    const booking=await getBooking(id);
    if(!booking)return page("Booking not found","<p>Check the reservation link.</p>",404);
    if(booking.status!=="pending")return page("Already processed",`<p>This booking is currently ${escape(booking.status)}.</p>`);
    const {data,error}=await supabase.from("bookings").update({status}).eq("id",id).eq("status","pending").select("id");
    if(error)return page("Could not update booking","<p>Please try again, or update the reservation manually.</p>",500);
    if(!data?.length)return page("Already processed","<p>Another request has already updated this booking.</p>");
    const transporter=nodemailer.createTransport({service:"gmail",auth:{user:GMAIL_USER,pass:GMAIL_APP_PASSWORD},connectionTimeout:12000,socketTimeout:15000});
    try{
      await transporter.sendMail({from:BUSINESS_EMAIL,to:booking.email,subject:`Booking ${status==="accepted"?"confirmed":"declined"} – Osteria 1 Rosso`,html:`<h2>Dear ${escape(booking.name)},</h2><p>Your reservation request has been ${status==="accepted"?"confirmed":"declined"}.</p><p>Reservation: ${escape(booking.date)}, ${escape(booking.time)} · ${escape(booking.guests)} guests.</p><p>Thank you for choosing Antica Osteria 1 Rosso, Firenze.</p>`});
      return page("Reservation updated",`<p>The booking was ${status} and the guest has been emailed.</p>`);
    }catch(err){console.error("Confirmation email failed:",err.message);return page("Reservation updated — email failed",`<p>The booking status was changed to ${status}. Please contact the guest directly at ${escape(booking.email)}.</p>`);}
  }catch(error){console.error("Booking processing failed:",error.message);return page("Unable to update booking","<p>Please try again.</p>",500);}
}
