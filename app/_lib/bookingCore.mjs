import { CONTACT_DETAILS } from "./contactDetails.mjs";
export const PHONE = CONTACT_DETAILS.phoneDisplay;
export const PUBLIC_EMAIL = CONTACT_DETAILS.email;
export const TIMES = Array.from({length:22}, (_,i) => {
  const minutes = 720 + i * 30;
  return String(Math.floor(minutes / 60)).padStart(2,"0") + ":" + String(minutes % 60).padStart(2,"0");
});

export function florenceNow(now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  }).formatToParts(now).map(p => [p.type, p.value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

export function validateReservation(form, capacity = 20, now = new Date()) {
  if (!form || typeof form !== "object") return { error: "invalid" };
  const clean = (value, max) => typeof value === "string" ? value.trim().slice(0, max) : "";
  const id = clean(form.id,36);
  const name = clean(form.name,120), email = clean(form.email,254);
  const date = clean(form.date,10), time = clean(form.time,5);
  const specialRequest = clean(form.specialRequest,1000), guests = Number(form.guests);
  const language = form.language === "it" ? "it" : "en";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id) ||
      !name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) ||
      new Date(date).toISOString().slice(0,10) !== date ||
      !TIMES.includes(time) || !Number.isInteger(guests) || guests < 1 || guests > capacity) return { error: "invalid" };
  const local = florenceNow(now);
  if (date < local.date || (date === local.date && time <= local.time)) return { error: "past" };
  if (date.slice(5) === "12-31") return { error: "special" };
  return { booking: { id, name, email, date, time, guests, specialRequest }, language };
}

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}

export function bookingMessages(booking, language, sender, businessEmail, origin) {
  const { id, name, email, date, time, guests, specialRequest } = booking;
  const it = language === "it";
  const detail = (italian) => [
    [italian ? "Nome" : "Name", name], ["Email", email],
    [italian ? "Data" : "Date", date], [italian ? "Orario" : "Time", time],
    [italian ? "Persone" : "Guests", guests],
    [italian ? "Richieste speciali" : "Special requests", specialRequest || (italian ? "Nessuna" : "None")],
    [italian ? "Riferimento" : "Reference", id]
  ];
  const table = (italian) => detail(italian).map(([key,value]) =>
    `<tr><th style="text-align:left;padding:9px;border-bottom:1px solid #ded4c8">${key}</th><td style="padding:9px;border-bottom:1px solid #ded4c8">${escapeHtml(value)}</td></tr>`).join("");
  const wrap = (title, message, italian) => `<div style="max-width:560px;margin:auto;font-family:Arial,sans-serif;color:#30231c;background:#fffaf1;padding:24px"><p style="color:#762a2b;letter-spacing:2px">ANTICA OSTERIA 1 ROSSO · FIRENZE</p><h1 style="font-family:Georgia,serif;color:#762a2b;font-size:28px">${title}</h1><p>${message}</p><table style="width:100%;border-collapse:collapse">${table(italian)}</table><p>Borgo Ognissanti, 1/R · Firenze<br>${italian?"Telefono":"Phone"}: <a href="tel:${CONTACT_DETAILS.phone}">${PHONE}</a><br>WhatsApp: <a href="${CONTACT_DETAILS.whatsappHref}">${CONTACT_DETAILS.whatsappDisplay}</a><br><a href="mailto:${PUBLIC_EMAIL}">${PUBLIC_EMAIL}</a></p><p><a href="${escapeHtml(origin)}">Antica Osteria 1 Rosso</a></p></div>`;
  const toText = (title, message, italian) => [title,message,...detail(italian).map(([k,v])=>`${k}: ${v}`),`${italian?"Telefono":"Phone"}: ${PHONE}`,`WhatsApp: ${CONTACT_DETAILS.whatsappDisplay} (${CONTACT_DETAILS.whatsappHref})`,PUBLIC_EMAIL,origin].join("\n");
  const ownerTitle = "Nuova prenotazione confermata";
  const ownerMessage = "La prenotazione è già confermata. Non è necessaria alcuna approvazione.";
  const customerTitle = it ? "Prenotazione confermata!" : "Your table is confirmed!";
  const customerMessage = it ? "Ti aspettiamo all'Antica Osteria 1 Rosso. Se devi modificare la prenotazione, contattaci." : "We look forward to welcoming you. If your plans change, please contact us.";
  const from = { name:"Antica Osteria 1 Rosso", address:sender };
  return {
    restaurant: {from,to:businessEmail,replyTo:email,subject:ownerTitle,text:toText(ownerTitle,ownerMessage,true),html:wrap(ownerTitle,ownerMessage,true)},
    customer: {from,to:email,replyTo:businessEmail,subject:customerTitle,text:toText(customerTitle,customerMessage,it),html:wrap(customerTitle,customerMessage,it)}
  };
}
