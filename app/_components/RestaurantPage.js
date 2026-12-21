"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { CONTACT, IMAGE, useLanguage } from "./SiteShell";
import Menu2026 from "./Menu2026";

function Picture({ file, alt, className="", priority=false, sizes="(max-width: 720px) 100vw, 50vw" }) {
  return <div className={`picture ${file==="rimage2.jpg"?"picture-rotate":""} ${className}`}><Image src={IMAGE+file} alt={alt} fill sizes={sizes} priority={priority} /></div>;
}

function PageIntro({ eyebrow, title, description }) {
  return <section className="page-intro wrap"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></section>;
}

function ReserveLink({ className="" }) {
  const {t}=useLanguage();
  return <Link className={`button ${className}`} href="/booking">{t("Book a table","Prenota un tavolo")} <span aria-hidden="true">↗</span></Link>;
}

function DishCards() {
  const { t }=useLanguage();
  const dishes=[
    { image:"gallery11.jpg", title:t("Tuscan pasta","Pasta toscana"),line:t("Hand-rolled pici with Tuscan Chianina beef ragù · €16","Pici fatti a mano con ragù di Chianina · €16"), label:t("FROM THE KITCHEN","DALLA CUCINA") },
    { image:"bistecca-editorial.png", title:t("Bistecca alla fiorentina","Bistecca alla fiorentina"),line:t("The Florentine T-bone · €60/kg. Chianina IGP · €72/kg.","Bistecca fiorentina · €60/kg. Chianina IGP · €72/kg."),label:t("A FLORENTINE CLASSIC","UN CLASSICO FIORENTINO") },
    { image:"gallery7.jpg",title:t("A glass of Tuscany","Un calice di Toscana"),line:t("Explore the selection of drinks in our menu.","Scopri la selezione di bevande del nostro menu."),label:t("FROM THE CELLAR","DALLA CANTINA") },
  ];
  return <section className="section specialties">
    <div className="wrap">
      <div className="section-heading"><div><span className="eyebrow">{t("THE TASTE OF TUSCANY","IL GUSTO DELLA TOSCANA")}</span><h2>{t("Good food. ","Buon cibo. ")}<em>{t("Good company.","Buona compagnia.")}</em></h2></div><Link className="text-link" href="/menu">{t("Discover the menu","Scopri il menu")} <span>↗</span></Link></div>
      <div className="dish-grid">{dishes.map(d=><Link href="/menu" className="dish-card" key={d.image}><Picture file={d.image} alt={d.title} sizes="(max-width: 700px) 100vw, 33vw"/><div className="dish-card-copy"><div className="dish-card-top"><span className="eyebrow">{d.label}</span><span className="circle-arrow">↗</span></div><h3>{d.title}</h3><p>{d.line}</p></div></Link>)}</div>
    </div>
  </section>;
}

function Reviews() {
  const { t }=useLanguage();
  const [reviews,setReviews]=useState([]);
  const [current,setCurrent]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();
    fetch("/api/reviews",{signal:controller.signal}).then(r=>r.ok?r.json():[]).then(data=>{
      if(Array.isArray(data)) setReviews(data.filter(r=>r.rating===5 && r.text));
    }).catch(()=>{});
    return ()=>controller.abort();
  },[]);
  const review=reviews[current];
  return <section className="review-section">
    <div className="wrap review-inner">
      <div><span className="eyebrow">{t("AT OUR TABLE","ALLA NOSTRA TAVOLA")}</span><h2>{t("Come as a guest.","Vieni da ospite.")}<br/><em>{t("Leave as a friend.","Riparti da amico.")}</em></h2><a className="text-link" href={CONTACT.maps} target="_blank" rel="noreferrer">{t("Read our Google reviews","Leggi le recensioni Google")} ↗</a></div>
      <div className="review-quote">
        {review ? <><div className="review-stars" aria-label="5 stars">★★★★★</div><blockquote key={current}>“{review.text.length > 350 ? review.text.slice(0,347)+"…" : review.text}”</blockquote><div className="review-footer"><span>{review.author_name} · Google</span>{reviews.length>1&&<div className="arrow-group"><button aria-label={t("Previous review","Recensione precedente")} onClick={()=>setCurrent((current+reviews.length-1)%reviews.length)}>←</button><button aria-label={t("Next review","Prossima recensione")} onClick={()=>setCurrent((current+1)%reviews.length)}>→</button></div>}</div></> : <><Picture file="rimage2.jpg" alt={t("Guests enjoying a meal in Florence","Ospiti a tavola a Firenze")}/><p>{t("Discover what our guests are saying on Google.","Scopri cosa dicono di noi i nostri ospiti su Google.")}</p></>}
      </div>
    </div>
  </section>;
}

function Visit() {
  const {t}=useLanguage();
  return <section className="section visit">
    <div className="wrap visit-grid">
      <Picture file="gallery12.jpg" className="visit-picture" alt={t("Entrance to Antica Osteria 1 Rosso","Ingresso di Antica Osteria 1 Rosso")}/>
      <div className="visit-copy"><span className="eyebrow">{t("FIND US IN FLORENCE","VIENI A TROVARCI A FIRENZE")}</span><h2>{t("Your table is ","Il tuo tavolo ti ")}<em>{t("waiting.","aspetta.")}</em></h2><p>{t("Just a short walk from Santa Maria Novella and the Arno, in the heart of historic Florence.","A pochi passi da Santa Maria Novella e dall'Arno, nel cuore della Firenze storica.")}</p><address>{CONTACT.address}<br/>50123 Firenze, Italia<br/><a href={`tel:${CONTACT.phone}`}>{CONTACT.phoneDisplay}</a></address><div className="button-row"><ReserveLink/><a className="button button-outline" href={CONTACT.maps} target="_blank" rel="noreferrer">{t("Get directions","Indicazioni")} ↗</a></div></div>
    </div>
  </section>;
}

export function HomePage() {
  const {t}=useLanguage();
  return <>
    <section className="hero">
      <div className="hero-photo"><Image src={IMAGE+"bistecca-editorial.png"} alt={t("Bistecca alla fiorentina on a wooden board","Bistecca alla fiorentina su un tagliere")} fill priority sizes="(max-width: 720px) 100vw, 60vw"/></div>
      <div className="wrap hero-inner">
        <div className="hero-content">
          <div className="hero-kicker"><span/> {t("FIRENZE · TRADIZIONE DAL 1960","FIRENZE · TRADIZIONE DAL 1960")}</div>
          <h1>{t("The true taste","Il vero gusto")}<br/>{t("of ","di ")}<em>{t("Florence.","Firenze.")}</em></h1>
          <p>{t("Traditional Tuscan cuisine, a glass of good wine and the warmth of an authentic Florentine osteria.","La cucina toscana tradizionale, un buon calice di vino e il calore di un'autentica osteria fiorentina.")}</p>
          <div className="button-row"><ReserveLink className="button-warm"/><Link href="/menu" className="button button-light-outline">{t("Explore the menu","Esplora il menu")} ↗</Link></div>
        </div>
        <div className="hero-caption">{t("Antica Osteria 1 Rosso · Firenze, Italia","Antica Osteria 1 Rosso · Firenze, Italia")}</div>
      </div>
    </section>
    <div className="heritage-strip"><div className="wrap heritage-inner"><span>{t("SINCE 1960","DAL 1960")}</span><span className="heritage-star">✦</span><span>{t("AUTHENTIC TUSCAN CUISINE","AUTENTICA CUCINA TOSCANA")}</span><span className="heritage-star">✦</span><span>{t("IN THE HEART OF FLORENCE","NEL CUORE DI FIRENZE")}</span></div></div>
    <section className="section intro-section"><div className="wrap story-grid">
      <div className="story-images"><Picture file="rimage.jpg" alt={t("The warmly lit dining room of Osteria 1 Rosso","La sala accogliente di Osteria 1 Rosso")}/><Picture file="rimage1.jpg" className="story-small" alt={t("A toast outside the osteria","Un brindisi fuori dall'osteria")}/></div>
      <div className="story-copy"><span className="eyebrow">{t("OUR STORY","LA NOSTRA STORIA")}</span><h2>{t("A Florentine tradition,","Una tradizione fiorentina,")}<br/><em>{t("since 1960.","dal 1960.")}</em></h2><p>{t("Tucked away in the historic streets of Florence, Antica Osteria 1 Rosso is a place to slow down, share a meal and savour the flavours of Tuscany.","Tra le strade storiche di Firenze, Antica Osteria 1 Rosso è un luogo dove rallentare, condividere un pasto e assaporare i gusti della Toscana.")}</p><p>{t("Founded by Alberto in 1960, our osteria brings together familiar recipes, rustic charm and the simple joy of being together.","Fondata da Alberto nel 1960, la nostra osteria unisce ricette di famiglia, fascino rustico e il semplice piacere di stare insieme.")}</p><Link href="/about" className="text-link">{t("Discover our story","Scopri la nostra storia")} ↗</Link></div>
    </div></section>
    <DishCards/>
    <section className="photo-banner"><Picture file="gallery15.jpg" alt={t("Pasta served with care","Pasta servita con cura")}/><div className="photo-banner-copy"><span className="eyebrow">{t("AROUND THE TABLE","INTORNO ALLA TAVOLA")}</span><h2>{t("Eat well.","Mangia bene.")}<br/><em>{t("Live slowly.","Vivi lentamente.")}</em></h2><ReserveLink className="button-warm"/></div></section>
    <Reviews/><Visit/>
  </>;
}

export function AboutPage() {
  const {t}=useLanguage();
  return <>
    <PageIntro eyebrow={t("OUR STORY · SINCE 1960","LA NOSTRA STORIA · DAL 1960")} title={<>{t("The soul of " ,"L'anima di ")}<em>{t("Florence.","Firenze.")}</em></>} description={t("An authentic osteria where tradition, hospitality and good food belong together.","Un'autentica osteria dove tradizione, ospitalità e buon cibo si incontrano.")}/>
    <div className="wrap about-hero"><Picture file="rimage.jpg" alt={t("The genuine interior of our osteria","La vera sala della nostra osteria")} priority/><Picture file="rimage2.jpg" alt={t("A meal with friends in Florence","Un pranzo tra amici a Firenze")}/></div>
    <section className="section"><div className="wrap story-grid about-story"><div className="story-copy"><span className="eyebrow">{t("ESTABLISHED IN 1960","DAL 1960")}</span><h2>{t("An old inn,","Un'antica osteria,")}<br/><em>{t("a living tradition.","una tradizione viva.")}</em></h2><p>{t("Founded by Alberto in 1960, our osteria has welcomed locals and travellers between Santa Maria Novella and the Carraia bridge. The warm rustic décor and welcoming tables are an invitation to experience Florence through its food.","Fondata da Alberto nel 1960, la nostra osteria accoglie fiorentini e viaggiatori tra Santa Maria Novella e il Ponte alla Carraia. L'ambiente rustico e i tavoli accoglienti invitano a vivere Firenze attraverso il suo cibo.")}</p><ReserveLink/></div><Picture file="rimage1.jpg" alt={t("A toast in front of our restaurant","Un brindisi davanti al ristorante")}/></div></section>
    <section className="section chef-section"><div className="wrap story-grid"><Picture file="image3.jpg" alt="Chef Arsen" className="chef-picture"/><div className="story-copy"><span className="eyebrow">{t("MEET THE CHEF","INCONTRA LO CHEF")}</span><h2>Chef <em>Arsen.</em></h2><p>{t("With over 21 years of culinary experience, Chef Arsen brings together the flavours of Italian cuisine, locally inspired ingredients and his own creative flair.","Con oltre 21 anni di esperienza in cucina, lo Chef Arsen unisce i sapori della cucina italiana, ingredienti ispirati al territorio e il suo tocco creativo.")}</p><p>{t("His passion for cooking and genuine hospitality are at the heart of every meal.","La sua passione per la cucina e l'ospitalità autentica sono al centro di ogni piatto.")}</p><Link className="text-link" href="/menu">{t("Explore the menu","Scopri il menu")} ↗</Link></div></div></section>
    <Visit/>
  </>;
}


const galleryFiles=["gallery1.JPG","gallery2.JPG","gallery3.jpg","gallery4.JPG","gallery5.jpg","gallery6.jpg","gallery7.jpg","gallery8.jpg","gallery9.jpg","gallery10.jpg","gallery11.jpg","gallery12.jpg","gallery13.jpg","gallery14.jpg","gallery15.jpg","gallery16.jpg"];

function Lightbox({ files, index, setIndex, close, label }) {
  const {t}=useLanguage();
  const closeRef=useRef(null);
  useEffect(()=>{
    const saved=document.activeElement;
    const before=document.body.style.overflow; document.body.style.overflow="hidden";
    closeRef.current?.focus();
    function key(e) {
      if(e.key==="Escape") close();
      if(e.key==="ArrowLeft") setIndex(i=>(i+files.length-1)%files.length);
      if(e.key==="ArrowRight") setIndex(i=>(i+1)%files.length);
      if(e.key==="Tab") {
        const tabbable=Array.from(document.querySelectorAll(".lightbox button"));
        if(e.shiftKey && document.activeElement===tabbable[0]) {e.preventDefault();tabbable.at(-1)?.focus();}
        else if(!e.shiftKey && document.activeElement===tabbable.at(-1)) {e.preventDefault();tabbable[0]?.focus();}
      }
    }
    document.addEventListener("keydown",key);
    return ()=>{document.body.style.overflow=before;document.removeEventListener("keydown",key); saved?.focus();};
  },[files.length,close,setIndex]);
  return <div className="lightbox" role="dialog" aria-modal="true" aria-label={label} onClick={close}>
    <button ref={closeRef} className="lightbox-close" onClick={close} aria-label={t("Close image","Chiudi immagine")}>×</button>
    <button className="lightbox-prev" onClick={e=>{e.stopPropagation();setIndex(i=>(i+files.length-1)%files.length);}} aria-label={t("Previous image","Immagine precedente")}>←</button>
    <div className="lightbox-image" onClick={e=>e.stopPropagation()}><Image src={IMAGE+files[index]} alt={`${label} ${index+1}`} fill sizes="90vw" priority/></div>
    <button className="lightbox-next" onClick={e=>{e.stopPropagation();setIndex(i=>(i+1)%files.length);}} aria-label={t("Next image","Immagine successiva")}>→</button>
    <span className="lightbox-counter">{index+1} / {files.length}</span>
  </div>;
}

function MenuViewer({files,labels,title}) {
  const {t}=useLanguage();
  const [current,setCurrent]=useState(0),[index,setIndex]=useState(null);
  const item=files[current]||files[0];
  const close=useCallback(()=>setIndex(null),[]);
  return <div className="wrap menu-layout">
    <div className="menu-controls"><div className="menu-tab-list" role="group" aria-label={t("Menu sections","Sezioni del menu")}>{labels.map((label,i)=><button key={i} aria-pressed={current===i} onClick={()=>setCurrent(i)}>{label}</button>)}</div><div className="menu-controls-bottom"><button type="button" className="text-link" onClick={()=>setIndex(current)}>{t("Enlarge menu","Ingrandisci menu")} ↗</button><a className="text-link" href={IMAGE+item} target="_blank" rel="noreferrer">{t("Open original","Apri originale")} ↗</a></div><ReserveLink/></div>
    <div className="menu-display"><button className="menu-image-button" onClick={()=>setIndex(current)} aria-label={t("Enlarge menu page","Ingrandisci pagina del menu")}><Image src={IMAGE+item} alt={labels[current]||title} width={1000} height={1450} sizes="(max-width: 800px) 95vw, 60vw"/></button><div className="menu-pagination"><button onClick={()=>setCurrent((current+files.length-1)%files.length)} aria-label={t("Previous page","Pagina precedente")}>←</button><span>{current+1} / {files.length}</span><button onClick={()=>setCurrent((current+1)%files.length)} aria-label={t("Next page","Pagina successiva")}>→</button></div></div>
    {index!==null&&<Lightbox files={files} index={index} setIndex={setIndex} close={close} label={title}/>}
  </div>;
}

export function MenuPage() {
  const {t}=useLanguage();
  return <><PageIntro eyebrow={t("LA NOSTRA CUCINA","LA NOSTRA CUCINA")} title={<>{t("A taste of ","Un assaggio di ")}<em>{t("Tuscany.","Toscana.")}</em></>} description={t("Discover our original menu: from Tuscan starters and fresh pasta to our Florentine steak and desserts.","Scopri il nostro menu originale: dagli antipasti toscani e la pasta alla bistecca fiorentina e i dolci.")}/>
    <Menu2026/>
    <section className="section menu-final"><div className="wrap"><h2>{t("Save a seat at ","Ti aspettiamo alla ")}<em>{t("our table.","nostra tavola.")}</em></h2><ReserveLink/></div></section>
  </>;
}

export function NewYearPage() {
  const {lang,t}=useLanguage();
  const files=lang==="it"?["new-year-4.jpeg","new-year-3.jpeg"]:["new-year-1.jpeg","new-year-2.jpeg"];
  return <><PageIntro eyebrow={t("31 DECEMBER","31 DICEMBRE")} title={<>{t("New Year's ","Cena di ")}<em>{t("Eve.","Capodanno.")}</em></>} description={t("Celebrate the arrival of the new year with a special dinner in Florence. Contact us to confirm availability and the current menu.","Festeggia l'arrivo del nuovo anno con una cena speciale a Firenze. Contattaci per confermare disponibilità e menu attuale.")}/>
    <MenuViewer files={files} labels={[t("Meat menu","Menu di terra"),t("Fish menu","Menu di mare")]} title={t("New Year's Eve menu","Menu di Capodanno")}/>
  </>;
}

export function GalleryPage() {
  const {t}=useLanguage();
  const [index,setIndex]=useState(null);
  const close=useCallback(()=>setIndex(null),[]);
  return <><PageIntro eyebrow={t("A LITTLE OF OUR WORLD","UN PO' DEL NOSTRO MONDO")} title={<>{t("Moments at ","Momenti a ")}<em>1 Rosso.</em></>} description={t("A glimpse of the dishes, wines and warm Florentine atmosphere that await you.","Uno sguardo ai piatti, ai vini e alla calda atmosfera fiorentina che ti aspettano.")}/>
    <section className="wrap gallery-grid">{galleryFiles.map((file,i)=><button key={file} className="gallery-item" onClick={()=>setIndex(i)} aria-label={t("Open gallery photo","Apri foto della galleria")+" "+(i+1)}><Picture file={file} alt={t("Antica Osteria 1 Rosso gallery","Galleria Antica Osteria 1 Rosso")+" "+(i+1)} sizes="(max-width: 620px) 50vw, 33vw"/><span>↗</span></button>)}</section>
    {index!==null&&<Lightbox files={galleryFiles} index={index} setIndex={setIndex} close={close} label={t("Gallery photo","Foto della galleria")}/>}<Visit/>
  </>;
}
