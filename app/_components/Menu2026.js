"use client";
import {useState} from "react";
import Image from "next/image";
import Link from "next/link";
import {useLanguage} from "./SiteShell";

// Source: restaurant-provided menu osteria 2026.pdf.
// [Italian dish, English description, price in EUR, printed allergen references]
const groups=[
 {id:"starters",en:"Appetizers",it:"Antipasti",photo:"gallery10.jpg",items:[
  ["Crostini neri dell’Osteria","Traditional Tuscan chicken liver crostini","8","1,4,9,12"],
  ["Bruschetta al pomodoro","Toasted Tuscan bread with cherry tomatoes, garlic and basil","7","1"],
  ["Crostini al sugo di Chianina","Chianina beef ragù crostini","9","1,9,12"],
  ["Carpaccio di Black Angus con rucola e scaglie di Grana","Thinly sliced raw beef with rocket and Grana shavings","16","7"],
  ["Caprese di Bufala","Buffalo mozzarella Caprese salad","15","7"],
  ["Sauté di cozze","Sautéed mussels","14","1,12,14"],
  ["Gran tagliere dell’Osteria (per 2 persone)","Large Tuscan platter of local cold cuts, cheeses and crostini, for two","26","1,7"],
  ["Tagliere toscano (per 1 persona)","Tuscan platter for one","15","1,7"],
  ["Tartare di salmone","Fresh salmon tartare","15","4"]]},
 {id:"pasta",en:"Pasta",it:"Primi piatti",photo:"gallery11.jpg",items:[
  ["Pici al ragù di Chianina","Hand-rolled Pici with Tuscan Chianina beef ragù","16","1,3,9,12"],
  ["Tagliatelle ai funghi Porcini","Tagliatelle with fresh porcini mushrooms","15","1,3"],
  ["Maccheroni al pomodoro","Maccheroni with tomato sauce","11","1,3,9"],
  ["Pici alla Carbonara","Hand-rolled Pici alla Carbonara","16","1,3,7"],
  ["Tagliolini al tartufo nero","Fine pasta tossed in butter with black truffle shavings","19","1,3,7"],
  ["Pappardelle al ragù di cinghiale","Wide ribbon pasta with slow-cooked wild boar ragù","17","1,3,9,12"],
  ["Spaghetti alle vongole","Spaghetti with fresh clams","16","1,3,12,14"],
  ["Risotto al salmone con verdure","Risotto with salmon and vegetables","17","4,7"],
  ["Lasagna al ragù","Baked lasagna with meat ragù and béchamel","15","1,3,7,9"]]},
 {id:"steak",en:"Florentine steak & sides",it:"Bistecca e contorni",photo:"bistecca-editorial.png",items:[
  ["Bistecca alla fiorentina","Thick T-bone, traditionally served rare, with coarse salt and extra virgin olive oil","60/kg",""],
  ["Bistecca Chianina IGP","Tender, naturally flavourful steak, a classic expression of Tuscan tradition","72/kg",""],
  ["Verdure alla griglia","Grilled vegetables","7",""],
  ["Patate arrosto saporite","Roasted potatoes with Tuscan herbs","6",""],
  ["Spinaci saltati con aglio e peperoncino","Sautéed spinach with garlic and chilli","6",""],
  ["Insalata mista","Mixed salad","5",""]]},
 {id:"mains",en:"Main courses",it:"Secondi piatti",photo:"gallery2.JPG",items:[
  ["Tagliata di pollo rucola e Grana","Sliced chicken breast with rocket and Grana","19","7"],
  ["Tagliata di manzo rucola e Grana","Sliced beef steak with rocket and Grana","23","7"],
  ["Tagliata di manzo con funghi Porcini","Sliced beef steak with porcini mushrooms","24",""],
  ["Filetto di manzo al Tartufo nero","Grilled beef fillet with fresh black truffle","28",""],
  ["Filetto alla griglia","Grilled beef fillet","26",""],
  ["Filetto di branzino all’isolana","Sea bass with cherry tomatoes, olives and potatoes","24","4"],
  ["Salmone al forno","Oven-baked salmon fillet","25","4"],
  ["Polpo con purea di patate","Octopus with creamy potato mash","25","4"]]},
 {id:"salads",en:"Salads",it:"Insalatone",photo:"gallery4.JPG",items:[
  ["Insalata Ceasar","Caesar salad","15","1,3,7"],
  ["Insalata dello Chef","Tuna, cannellini beans and red onion","16","4"],
  ["Panzanella","Traditional bread salad with tomatoes, cucumber, red onion, basil and olive oil","10","1,12"],
  ["Insalata rucola, pomodorini, Grana","Rocket, cherry tomatoes and Grana shavings","12","7"]]},
 {id:"desserts",en:"Desserts",it:"Dolci",photo:"gallery1.JPG",items:[
  ["Tiramisù","Homemade espresso-soaked ladyfingers and mascarpone cream","8","1,3,7"],
  ["Cheesecake","Choice of red fruits, chocolate or caramel topping","6","1,3,7"],
  ["Panna cotta","Chilled cream dessert with red fruits, chocolate or caramel topping","6","7"],
  ["Cantucci e Vin Santo","Tuscan almond biscuits with sweet dessert wine","6","1,3,8,12"],
  ["Crema catalana","Creamy custard with a crisp burnt sugar crust","6","3,7"],
  ["Sorbetto al limone","Refreshing lemon sorbet","7",""]]},
 {id:"drinks",en:"Drinks",it:"Bevande",photo:"gallery7.jpg",items:[
  ["Acqua mezzo litro","Water 0.5 L","2,5",""],["Bibite in lattina","Soft drinks","6",""],["Birra alla spina media","Medium draught beer","6",""],["Caffè espresso","Italian espresso","3",""],["Caffè macchiato","Italian espresso macchiato","3",""],["Cappuccino","Cappuccino","4",""],["Amari e digestivi","Italian bitters and digestives","5",""]]}
];
const allergenEn=["Cereals containing gluten","Crustaceans","Eggs","Fish","Peanuts","Soy","Lactose","Nuts","Celery","Mustard","Sesame","Sulfur dioxide and sulfites","Lupins","Molluscs"];
const allergenIt=["Cereali contenenti glutine","Crostacei","Uova","Pesce","Arachidi","Soia","Lattosio","Frutta a guscio","Sedano","Senape","Semi di sesamo","Anidride solforosa e solfiti","Lupini","Molluschi"];
export default function Menu2026(){
 const {t,lang}=useLanguage();
 const [active,setActive]=useState("pasta");
 const [showOriginal,setShowOriginal]=useState(false);
 const [page,setPage]=useState(1);
 const group=groups.find(x=>x.id===active);
 const price=v=>v.includes("/kg")?"€"+v.replace("/kg"," / kg"):"€"+(lang==="en"?v.replace(",","."):v);
 return <div className="wrap current-menu">
   <div className="menu-topline"><div><span className="eyebrow">{t("OUR CURRENT MENU","IL NOSTRO MENU ATTUALE")}</span><p>{t("Browse the 2026 menu by course.","Sfoglia il menu 2026 per portata.")}</p></div><div className="button-row"><button className="button button-outline" onClick={()=>setShowOriginal(!showOriginal)} aria-expanded={showOriginal}>{showOriginal?t("Hide original","Nascondi originale"):t("View original menu","Vedi menu originale")} ↗</button><a className="button" href="/menu-2026/menu-osteria-2026.pdf" target="_blank" rel="noreferrer">{t("PDF menu","Menu PDF")} ↗</a></div></div>
   {showOriginal&&<div className="original-menu"><Image src={`/menu-2026/page-${String(page).padStart(2,"0")}.jpg`} alt={t("Original menu page","Pagina del menu originale")+" "+page} width={1247} height={1763} sizes="(max-width: 720px) 100vw, 65vw"/><div className="menu-pagination"><button onClick={()=>setPage(p=>p===1?10:p-1)} aria-label={t("Previous page","Pagina precedente")}>←</button><span>{page} / 10</span><button onClick={()=>setPage(p=>p===10?1:p+1)} aria-label={t("Next page","Pagina successiva")}>→</button></div></div>}
   <div className="course-tabs" role="group" aria-label={t("Menu courses","Portate del menu")}>{groups.map(x=><button key={x.id} aria-pressed={active===x.id} onClick={()=>setActive(x.id)}>{lang==="it"?x.it:x.en}</button>)}</div>
   <div className="course-layout">
     <aside className="course-photo"><div className="picture"><Image fill src={"/osteria-images/"+group.photo} sizes="(max-width: 800px) 100vw, 35vw" alt={lang==="it"?group.it:group.en}/></div><div><span className="eyebrow">{t("CUCINA TOSCANA","CUCINA TOSCANA")}</span><h3>{lang==="it"?group.it:group.en}</h3><Link href="/booking" className="text-link">{t("Book a table","Prenota un tavolo")} ↗</Link></div></aside>
     <div className="course-dishes"><h2>{lang==="it"?group.it:group.en}</h2>{group.items.map(([name,desc,amount,codes])=><article className="menu-dish" key={name}><div><h3>{name}</h3>{lang==="en"&&<p>{desc}</p>}{codes&&<small>{t("Allergens","Allergeni")}: {codes}</small>}</div><strong>{price(amount)}</strong></article>)}
       {["starters","pasta","steak","mains"].includes(group.id)&&<p className="truffle-note">{t("Enhance your dish with fresh shaved truffle","Esalta il sapore del tuo piatto con una grattugiata di tartufo fresco")} <strong>€9</strong></p>}
     </div>
   </div>
   <div className="menu-notes"><p><strong>{t("Service and cover charge","Coperto")}: €{lang==="it"?"2,50":"2.50"}</strong></p><details><summary>{t("Allergen information","Informazioni sugli allergeni")}</summary><p>{t("References are reproduced from the supplied menu. Missing numbers do not establish that a dish is allergen-free; please ask our staff before ordering if you have an allergy or intolerance.","I riferimenti sono riportati dal menu fornito. L'assenza dei numeri non indica che un piatto sia privo di allergeni; chiedi al personale prima di ordinare in caso di allergie o intolleranze.")}</p><ol>{(lang==="it"?allergenIt:allergenEn).map(x=><li key={x}>{x}</li>)}</ol><p>{t("See the original menu for the restaurant's full frozen-product notice.","Consulta il menu originale per l'avviso sui prodotti surgelati o abbattuti.")}</p></details></div>
 </div>;
}
