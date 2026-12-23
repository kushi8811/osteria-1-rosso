"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CONTACT_DETAILS } from "../_lib/contactDetails.mjs";

const LanguageContext = createContext(null);
export const useLanguage = () => useContext(LanguageContext);
export const IMAGE = "/osteria-images/";
export const CONTACT = {
  ...CONTACT_DETAILS,
  address: "Borgo Ognissanti, 1/R, Firenze",
  maps: "https://maps.app.goo.gl/vHoyNqe29Ya7tMRV6",
  instagram: "https://www.instagram.com/anticaosteria1rosso/",
};

function Wordmark({ light = false }) {
  return <Link href="/" className={`wordmark ${light ? "wordmark-light" : ""}`} aria-label="Antica Osteria 1 Rosso — Home">
    <span className="wordmark-top">ANTICA OSTERIA</span>
    <span className="wordmark-name">1 Rosso<span className="wordmark-dot">.</span></span>
    <span className="wordmark-bottom">FIRENZE · DAL 1960</span>
  </Link>;
}

function Header() {
  const { lang, setLang, t } = useLanguage();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const links = [
    ["/", t("Home", "Home")],
    ["/about", t("Our story", "La storia")],
    ["/menu", t("Menu", "Menu")],
    ["/gallery", t("Gallery", "Galleria")],
  ];

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open]);

  return <header className="site-header">
    <div className="topbar">
      <div className="wrap topbar-inner">
        <span>{t("Traditional Tuscan cooking · Florence, Italy", "Cucina toscana tradizionale · Firenze, Italia")}</span>
        <div className="topbar-contact"><a href={`tel:${CONTACT.phone}`}>{t("Tel.","Tel.")} {CONTACT.phoneDisplay}</a><a href={CONTACT.whatsappHref} target="_blank" rel="noreferrer">WhatsApp {CONTACT.whatsappDisplay}</a></div>
      </div>
    </div>
    <div className="wrap header-inner">
      <Wordmark/>
      <nav className="desktop-nav" aria-label={t("Main navigation", "Navigazione principale")}>
        {links.map(([url,label]) => <Link key={url} href={url} className={pathname === url ? "active" : ""} aria-current={pathname === url ? "page" : undefined}>{label}</Link>)}
      </nav>
      <div className="header-actions">
        <div className="language-toggle" aria-label={t("Language", "Lingua")}>
          <button type="button" onClick={() => setLang("en")} aria-pressed={lang==="en"}>EN</button><span>/</span><button type="button" onClick={() => setLang("it")} aria-pressed={lang==="it"}>IT</button>
        </div>
        <div className="header-reservation-actions">
          <Link href="/#new-year-dinner" className="button button-warm header-new-year" onClick={() => setOpen(false)}>{t("New Year Bookings", "Prenota Capodanno")} <span aria-hidden="true">↓</span></Link>
          <Link href="/booking" className="button header-book">{t("Book a table", "Prenota") } <span aria-hidden="true">↗</span></Link>
        </div>
        <button className="nav-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? t("Close menu","Chiudi menu") : t("Open menu", "Apri menu")}><span/><span/></button>
      </div>
    </div>
    {open && <nav id="mobile-nav" className="mobile-nav" aria-label={t("Main navigation","Navigazione principale")}>
      {links.map(([url,label]) => <Link key={url} href={url} onClick={() => setOpen(false)} aria-current={pathname === url ? "page" : undefined}>{label}<span>↗</span></Link>)}
      <Link className="button" href="/booking" onClick={() => setOpen(false)}>{t("Book a table","Prenota un tavolo")} ↗</Link>
    </nav>}
  </header>;
}

function Footer() {
  const { t } = useLanguage();
  return <footer className="site-footer" id="contact">
    <div className="wrap footer-grid">
      <div className="footer-brand"><Wordmark light/><p>{t("A little piece of Florence, shared around a table.","Un piccolo angolo di Firenze, da condividere a tavola.")}</p></div>
      <div><h3>{t("Find us","Dove siamo")}</h3><a href={CONTACT.maps} target="_blank" rel="noreferrer">{CONTACT.address}<br/>50123 Firenze, Italia ↗</a><a href={`tel:${CONTACT.phone}`}>{t("Phone","Telefono")}: {CONTACT.phoneDisplay}</a><a href={CONTACT.whatsappHref} target="_blank" rel="noreferrer">WhatsApp: {CONTACT.whatsappDisplay}</a><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></div>
      <div><h3>{t("Explore","Esplora")}</h3><Link href="/menu">{t("Our menu","Il menu")}</Link><Link href="/about">{t("Our story","La nostra storia")}</Link><Link href="/gallery">{t("Gallery","Galleria")}</Link><Link href="/booking">{t("Reservations","Prenotazioni")}</Link></div>
      <div><h3>{t("Follow us","Seguici")}</h3><a href={CONTACT.instagram} target="_blank" rel="noreferrer">Instagram ↗</a><a href={CONTACT.maps} target="_blank" rel="noreferrer">Google Maps ↗</a><button className="cookie-link" onClick={() => window.dispatchEvent(new Event("osteria-cookie-settings"))}>{t("Cookie settings","Preferenze cookie")}</button></div>
    </div>
    <div className="wrap footer-bottom"><span>© {new Date().getFullYear()} Antica Osteria 1 Rosso</span><span>{t("Made with love in Firenze","Con amore, a Firenze")}</span></div>
  </footer>;
}

function CookieBanner() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem("osteria-cookie-consent");
    if (!saved) setVisible(true);
    const loadAnalytics = () => {
      if (document.getElementById("osteria-gtm")) return;
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({"gtm.start": Date.now(),event:"gtm.js"});
      const script = document.createElement("script");
      script.id = "osteria-gtm"; script.async = true;
      script.src = "https://www.googletagmanager.com/gtm.js?id=GTM-N9WGLNF7";
      document.head.appendChild(script);
    };
    if (saved === "accepted") loadAnalytics();
    const onConsent = () => setVisible(true);
    const onAnalytics = () => loadAnalytics();
    window.addEventListener("osteria-cookie-settings", onConsent);
    window.addEventListener("osteria-cookie-accepted", onAnalytics);
    return () => {
      window.removeEventListener("osteria-cookie-settings", onConsent);
      window.removeEventListener("osteria-cookie-accepted", onAnalytics);
    };
  }, []);
  function choose(value) {
    const before = localStorage.getItem("osteria-cookie-consent");
    localStorage.setItem("osteria-cookie-consent", value);
    setVisible(false);
    if (value === "accepted") window.dispatchEvent(new Event("osteria-cookie-accepted"));
    else if (before === "accepted") window.location.reload();
  }
  if (!visible) return null;
  return <aside className="cookie-banner" aria-label={t("Cookie preferences","Preferenze cookie")}>
    <div><strong>{t("Your privacy","La tua privacy")}</strong><p>{t("We use optional analytics to improve your experience. Choose what to allow.","Utilizziamo strumenti di analisi facoltativi per migliorare la tua esperienza.")}</p></div>
    <div className="cookie-buttons"><button className="button button-outline" onClick={()=>choose("rejected")}>{t("Decline","Rifiuta")}</button><button className="button" onClick={()=>choose("accepted")}>{t("Accept","Accetta")}</button></div>
  </aside>;
}

export default function SiteShell({ children }) {
  const [lang, setLang] = useState("en");
  useEffect(() => {
    if (localStorage.getItem("osteria-language") === "it") setLang("it");
  }, []);
  function changeLang(language) {
    setLang(language);
    localStorage.setItem("osteria-language", language);
  }
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const t = (english, italian) => lang === "it" ? italian : english;
  return <LanguageContext.Provider value={{ lang, setLang:changeLang, t }}>
    <a className="skip-link" href="#main">{t("Skip to content","Vai al contenuto")}</a>
    <Header/><main id="main">{children}</main><Footer/><CookieBanner/>
  </LanguageContext.Provider>;
}
