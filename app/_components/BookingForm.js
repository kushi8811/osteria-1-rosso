"use client";
import {useEffect, useRef, useState} from "react";
import Image from "next/image";
import Link from "next/link";
import {CONTACT,IMAGE,useLanguage} from "./SiteShell";
import {TIMES,florenceNow} from "../_lib/bookingCore.mjs";

const initial={name:"",email:"",date:"",time:"",guests:"2",specialRequest:""};

export default function BookingForm(){
  const {t,lang}=useLanguage();
  const [form,setForm]=useState(initial),[status,setStatus]=useState("idle"),[error,setError]=useState(""),[result,setResult]=useState(null);
  const id=useRef(null), submitting=useRef(false);
  const [local,setLocal]=useState({date:"",time:""});
  useEffect(()=>{
    const update=()=>setLocal(florenceNow());
    update();const timer=setInterval(update,30000);return ()=>clearInterval(timer);
  },[]);
  const availableTimes=TIMES.filter(time=>form.date!==local.date||time>local.time);
  const special=form.date.slice(5)==="12-31";
  const change=e=>{
    const {name,value}=e.target;
    id.current=null;
    setError("");
    setForm(previous=>({...previous,[name]:value,...(name==="date"?{time:""}:{})}));
  };
  function errorMessage(code){
    if(code==="unavailable")return t("That time is fully booked for your party. Please choose another time or call the restaurant.","Non ci sono posti disponibili per il tuo gruppo a questo orario. Scegli un altro orario o chiama il ristorante.");
    if(code==="special")return t("For New Year's Eve, contact the restaurant directly. First seating €65, second seating €80 per person.","Per Capodanno, contatta direttamente il ristorante. Primo turno €65, secondo turno €80 a persona.");
    if(code==="past")return t("Please choose a future time in Florence.","Scegli un orario futuro a Firenze.");
    if(code==="duplicate")return t("A booking with this reference already exists. Please contact the restaurant rather than book again.","Esiste già una prenotazione con questo riferimento. Contatta il ristorante invece di prenotare di nuovo.");
    if(code==="invalid"||code==="conflict")return t("Please check your reservation details and try again.","Controlla i dati della prenotazione e riprova.");
    return t("We couldn't confirm this booking online. Please call the restaurant, or retry with the same details to avoid a duplicate.","Non siamo riusciti a confermare la prenotazione online. Chiama il ristorante o riprova con gli stessi dati per evitare duplicati.");
  }
  async function submit(e){
    e.preventDefault();
    if(submitting.current||special)return;
    submitting.current=true;
    setStatus("loading");setError("");
    try{
      id.current ||= crypto.randomUUID();
      const res=await fetch("/api/booking",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...form,id:id.current,guests:Number(form.guests),language:lang})});
      const data=await res.json();
      if(!res.ok||data.code!=="confirmed"){
        setStatus("idle");setError(errorMessage(data.code)+(data.code==="duplicate"&&data.bookingId?" "+t("Reference: ","Riferimento: ")+data.bookingId:""));return;
      }
      setResult(data);setStatus("success");
    }catch{
      setStatus("idle");setError(errorMessage("service_unavailable"));
    }finally{submitting.current=false;}
  }
  function reset(){id.current=null;setForm(initial);setResult(null);setStatus("idle");setError("");}
  return <section className="booking-page wrap">
    <div className="booking-side"><div className="picture booking-picture"><Image src={IMAGE+"rimage.jpg"} alt={t("A table at Antica Osteria 1 Rosso","Un tavolo all'Antica Osteria 1 Rosso")} fill priority sizes="(max-width: 820px) 100vw, 45vw"/></div><div className="booking-side-content"><span className="eyebrow">FIRENZE · DAL 1960</span><h1>{t("A table for ","Un tavolo per ")}<em>{t("you.","te.")}</em></h1><p>{t("We look forward to welcoming you to our osteria.","Non vediamo l'ora di accoglierti nella nostra osteria.")}</p><address>{CONTACT.address}<br/><a href={`tel:${CONTACT.phone}`}>{t("Phone","Telefono")}: {CONTACT.phoneDisplay} ↗</a><br/><a href={CONTACT.whatsappHref} target="_blank" rel="noreferrer">WhatsApp: {CONTACT.whatsappDisplay} ↗</a></address></div></div>
    <div className="booking-panel">
      <span className="eyebrow">{t("INSTANT RESERVATIONS","PRENOTAZIONI IMMEDIATE")}</span>
      <h2>{t("Book your table","Prenota il tuo tavolo")}</h2>
      <p className="booking-description">{t("Choose your date and time. Your reservation is confirmed as soon as it is saved — no approval needed.","Scegli data e orario. La prenotazione è confermata subito dopo il salvataggio, senza approvazione.")}</p>
      {status==="success"?<div className="booking-success" role="status">
        <span className="success-mark">✓</span><h3>{t("Your table is confirmed!","Il tuo tavolo è confermato!")}</h3>
        <p>{t("We look forward to welcoming you in Florence.","Non vediamo l'ora di accoglierti a Firenze.")}</p>
        <div className="booking-summary"><strong>{form.name}</strong><span>{form.date} · {form.time} · {form.guests} {t("guests","persone")}</span><span>{form.email}</span><span className="booking-reference">{t("Reference","Riferimento")}: {result?.bookingId}</span></div>
        {result?.customerConfirmationSent?<p>{t("Your confirmation email has been sent.","La tua email di conferma è stata inviata.")}</p>:<p className="booking-notice">{t("Your booking is saved, but the confirmation email could not be sent. Keep your reference; do not book again.","La prenotazione è salvata, ma non abbiamo potuto inviare l’email di conferma. Conserva il riferimento e non prenotare di nuovo.")}</p>}
        {!result?.restaurantNotificationSent&&<p className="booking-notice">{t("The restaurant notification could not be sent. Please call or WhatsApp us with your reservation reference to let us know.","Non abbiamo potuto inviare la notifica al ristorante. Chiamaci o scrivici su WhatsApp con il riferimento della prenotazione.")} <a href={`tel:${CONTACT.phone}`}>{CONTACT.phoneDisplay}</a> · <a href={CONTACT.whatsappHref} target="_blank" rel="noreferrer">WhatsApp</a></p>}
        <button className="button button-outline" onClick={reset}>{t("Book another table","Prenota un altro tavolo")}</button>
      </div>:<form className="booking-form" onSubmit={submit}>
        <fieldset disabled={status==="loading"} className="booking-fields">
          <div className="form-row">
            <label htmlFor="date">{t("Date","Data")}<input id="date" name="date" type="date" required min={local.date} value={form.date} onChange={change}/></label>
            <label htmlFor="time">{t("Time (Florence)","Orario (Firenze)")}<select id="time" name="time" disabled={special} required value={form.time} onChange={change}><option value="">{t("Select time","Scegli orario")}</option>{availableTimes.map(time=><option key={time}>{time}</option>)}</select></label>
          </div>
          {special?<div className="booking-notice special-booking-notice"><strong>{t("New Year's Eve · 31 December","Capodanno · 31 dicembre")}</strong><p>{t("First seating 19:00–21:00: €65 per person. Second seating 21:00–00:00: €80 per person. Drinks excluded; limited seats.","Primo turno 19:00–21:00: €65 a persona. Secondo turno 21:00–00:00: €80 a persona. Bevande escluse; posti limitati.")}</p><p>{t("For December 31, reservations are made directly with the restaurant.","Per il 31 dicembre le prenotazioni si effettuano direttamente con il ristorante.")}</p><div className="special-booking-links"><a href={`tel:${CONTACT.phone}`}>{t("Call","Chiama")} {CONTACT.phoneDisplay}</a><a href={CONTACT.whatsappHref} target="_blank" rel="noreferrer">WhatsApp {CONTACT.whatsappDisplay}</a><a href={`mailto:${CONTACT.email}`}>Email</a><Link href="/#new-year-dinner">{t("View the menu","Vedi il menu")} ↗</Link></div></div>:<>
            <label htmlFor="guests">{t("Number of guests","Numero di persone")}<select id="guests" name="guests" value={form.guests} onChange={change}>{Array.from({length:20},(_,i)=>i+1).map(n=><option value={n} key={n}>{n} {n===1?t("guest","persona"):t("guests","persone")}</option>)}</select></label>
            <label htmlFor="name">{t("Full name","Nome e cognome")}<input id="name" name="name" autoComplete="name" placeholder={t("Your name","Il tuo nome")} value={form.name} onChange={change} required maxLength={120}/></label>
            <label htmlFor="email">{t("Email address","Indirizzo email")}<input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={change} required maxLength={254}/></label>
            <label htmlFor="specialRequest">{t("Special requests (optional)","Richieste speciali (facoltative)")}<textarea id="specialRequest" name="specialRequest" rows="3" placeholder={t("Allergies, celebrations or other requests","Allergie, occasioni speciali o altre richieste")} value={form.specialRequest} onChange={change} maxLength={1000}/></label>
            {error&&<p className="form-error" role="alert">{error}</p>}
            <button className="button booking-submit" disabled={status==="loading"} type="submit">{status==="loading"?t("Saving reservation…","Salvataggio della prenotazione…"):t("Confirm my reservation","Conferma prenotazione")}<span>↗</span></button>
          </>}
        </fieldset>
        <p className="form-caption">{t("Prefer to speak with us?","Preferisci parlare con noi?")} <a href={`tel:${CONTACT.phone}`}>{t("Call the restaurant","Chiama il ristorante")} ↗</a> · <a href={CONTACT.whatsappHref} target="_blank" rel="noreferrer">WhatsApp ↗</a></p>
      </form>}
    </div>
  </section>;
}
