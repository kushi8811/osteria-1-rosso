import { supabase } from "@/app/utils/supabaseClient";
import nodemailer from "nodemailer";
import { v4 as uuidv4 } from "uuid";
import { BOOKING_ORIGIN,BUSINESS_EMAIL,GMAIL_USER,GMAIL_APP_PASSWORD } from "@/app/_lib/bookingConfig";

const escape = value => String(value ?? "").replace(/[&<>"']/g, char=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[char]));
const text = (value,max) => typeof value==="string" ? value.trim().slice(0,max) : "";
function dateInFlorence() {return new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Rome",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());}

export async function POST(req) {
  let formData;
  try { formData=await req.json(); } catch {return Response.json({message:"Invalid request."},{status:400});}
  if(!formData || typeof formData!=="object")return Response.json({message:"Invalid request."},{status:400});
  const name=text(formData.name,120),email=text(formData.email,254),date=text(formData.date,10),time=text(formData.time,5),specialRequest=text(formData.specialRequest,1000),guests=Number(formData.guests);
  if(!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date<dateInFlorence() || Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0,10)!==date || !/^\d{2}:\d{2}$/.test(time) || time<"12:00" || time>"22:30" || !["00","30"].includes(time.slice(3)) || !Number.isInteger(guests) || guests<1 || guests>20){
    return Response.json({message:"Invalid reservation details."},{status:400});
  }
  const id=uuidv4();
  try{
    const {error}=await supabase.from("bookings").insert([{id,name,email,date,time,guests,specialRequest,status:"pending"}]);
    if(error){console.error("Booking insert failed:",error.message);return Response.json({message:"Failed to save booking."},{status:500});}
  }catch(error){console.error("Booking insert failed:",error.message);return Response.json({message:"Failed to save booking."},{status:500});}
  try {
    const transporter=nodemailer.createTransport({host:"smtp.gmail.com",port:465,secure:true,auth:{user:GMAIL_USER,pass:GMAIL_APP_PASSWORD},connectionTimeout:12000,socketTimeout:15000});
    await transporter.sendMail({
      from:GMAIL_USER,to:BUSINESS_EMAIL,replyTo:email,subject:"New Booking Request - Osteria Un Rosso",
      html:`<h2>New reservation request</h2><p>Please review the request:</p><ul><li>Name: ${escape(name)}</li><li>Email: ${escape(email)}</li><li>Date: ${escape(date)}</li><li>Time: ${escape(time)}</li><li>Guests: ${guests}</li><li>Special request: ${escape(specialRequest)||"None"}</li></ul><p><a href="${BOOKING_ORIGIN}/api/update-booking/${id}?status=accepted">Accept booking</a></p><p><a href="${BOOKING_ORIGIN}/api/update-booking/${id}?status=rejected">Reject booking</a></p>`
    });
    return Response.json({message:"Booking saved and manager notified.",notificationSent:true},{status:200});
  } catch(error) {
    console.error("Booking saved, notification failed:",error.message);
    return Response.json({message:"Booking saved but manager notification failed.",notificationSent:false},{status:202});
  }
}
