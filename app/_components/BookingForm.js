"use client";
import {useState} from "react";
import Image from "next/image";
import Link from "next/link";
import {CONTACT,IMAGE,useLanguage} from "./SiteShell";

const initial={name:"",email:"",date:"",time:"",guests:"2",specialRequest:""};
const times=Array.from({length:22},(_,i)=>{const total=12*60+i*30;return String(Math.floor(total/60)).padStart(2,"0")+":"+String(total%60).padStart(2,"0");});
function todayInFlorence() {
 return new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Rome",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
}
export default function BookingForm(){
 const {t,lang}=useLanguage();
 const [form,setForm]=useState(initial),[status,setStatus]=useState("idle"),[error,setError]=useState("");
 const change=e=>setForm({...form,[e.target.name]:e.target.value});
 const special=form.date.slice(5)==="12-31";
 async function submit(e){
   e.preventDefault();
   if(status==="loading")return;
   setStatus("loading");setError("");
   try{
      const res=await fetch("/api/booking",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...form,guests:Number(form.guests),language:lang})});
      if(!res.ok)throw Error("request failed");
      const result=await res.json();
      setStatus(result.notificationSent===false?"saved":"success");
   }catch{setStatus("idle");setError(t("We could not submit your request. Please try again or call us directly.","Non siamo riusciti a inviare la richiesta. Riprova o chiamaci direttamente."));}
 }
 return <section className="booking-page wrap">
   <div className="booking-side"><div className="picture booking-picture"><Image src={IMAGE+"rimage.jpg"} alt={t("A table at Antica Osteria 1 Rosso","Un tavolo all'Antica Osteria 1 Rosso")} fill priority sizes="(max-width: 820px) 100vw, 45vw"/></div><div className="booking-side-content"><span className="eyebrow">{t("FIRENZE · DAL 1960","FIRENZE · DAL 1960")}</span><h1>{t("A table for ","Un tavolo per ")}<em>{t("you.","te.")}</em></h1><p>{t("We look forward to welcoming you to our osteria.","Non vediamo l'ora di accoglierti nella nostra osteria.")}</p><address>{CONTACT.address}<br/><a href={`tel:${CONTACT.phone}`}>{CONTACT.phoneDisplay} ↗</a></address></div></div>
   <div className="booking-panel"><span className="eyebrow">{t("RESERVATIONS","PRENOTAZIONI")}</span><h2>{t("Book your table","Prenota il tuo tavolo")}</h2><p className="booking-description">{t("Send us your reservation request. Our team will confirm your table by email.","Inviaci la tua richiesta di prenotazione. Il nostro staff confermerà il tavolo via email.")}</p>
   {status==="success"||status==="saved"?<div className="booking-success" role="status"><span className="success-mark">✓</span><h3>{t("Request received!","Richiesta ricevuta!")}</h3><p>{status==="saved"?t("Your request was saved, but we couldn't send the restaurant notification. Please call us to confirm.","La richiesta è stata salvata, ma non siamo riusciti a notificare il ristorante. Chiamaci per confermare."):t("Thank you. Please wait for our confirmation email before considering your table reserved.","Grazie. Attendi la nostra email di conferma prima di considerare il tavolo prenotato.")}</p><div className="booking-summary"><strong>{form.name}</strong><span>{form.date} · {form.time} · {form.guests} {t("guests","persone")}</span><span>{form.email}</span></div><button className="button button-outline" onClick={()=>{setForm(initial);setStatus("idle");}}>{t("Make another request","Invia un'altra richiesta")}</button></div>:
   <form className="booking-form" onSubmit={submit}>
      <div className="form-row"><label htmlFor="date">{t("Date","Data")}<input id="date" name="date" type="date" required min={todayInFlorence()} value={form.date} onChange={change}/></label><label htmlFor="time">{t("Time","Orario")}<select id="time" name="time" required value={form.time} onChange={change}><option value="">{t("Select time","Scegli orario")}</option>{times.map(time=><option key={time}>{time}</option>)}</select></label></div>
      <label htmlFor="guests">{t("Number of guests","Numero di persone")}<select id="guests" name="guests" value={form.guests} onChange={change}>{Array.from({length:20},(_,i)=>i+1).map(n=><option value={n} key={n}>{n} {n===1?t("guest","persona"):t("guests","persone")}</option>)}</select></label>
      {special&&<div className="booking-notice">{t("December 31: advance confirmation required. Please review our New Year's Eve menu and contact us to confirm the current price.","31 dicembre: conferma anticipata richiesta. Consulta il menu di Capodanno e contattaci per confermare il prezzo attuale.")} <Link href="/new-year">{t("View menu","Vedi menu")} ↗</Link></div>}
      <label htmlFor="name">{t("Full name","Nome e cognome")}<input id="name" name="name" autoComplete="name" placeholder={t("Your name","Il tuo nome")} value={form.name} onChange={change} required maxLength={120}/></label>
      <label htmlFor="email">{t("Email address","Indirizzo email")}<input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={change} required maxLength={254}/></label>
      <label htmlFor="specialRequest">{t("Special requests (optional)","Richieste speciali (facoltative)")}<textarea id="specialRequest" name="specialRequest" rows="3" placeholder={t("Allergies, celebrations or other requests","Allergie, occasioni speciali o altre richieste")} value={form.specialRequest} onChange={change} maxLength={1000}/></label>
      {error&&<p className="form-error" role="alert">{error}</p>}
      <button className="button booking-submit" disabled={status==="loading"} type="submit">{status==="loading"?t("Sending request…","Invio in corso…"):t("Request a reservation","Richiedi prenotazione")}<span>↗</span></button>
      <p className="form-caption">{t("Prefer to speak with us?","Preferisci parlare con noi?")} <a href={`tel:${CONTACT.phone}`}>{t("Call the restaurant","Chiama il ristorante")} ↗</a></p>
   </form>}
   </div>
 </section>;
}
