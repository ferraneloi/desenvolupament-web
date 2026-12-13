import InteractiveLab from "./InteractiveLab.jsx";

const CONCEPTS = [
  {
    id: "cols",
    label: "1. Columnes (fr)",
    title: "1. Columnes, files i unitat fr",
    desc: "display: grid converteix el contenidor en una graella bidimensional. La unitat fr reparteix proporcionalment l'espai lliure.",
    mental: "Si poses 1fr 2fr, divideixes l'espai sobrant en 3 parts iguals: 1 part per a la primera columna i 2 per a la segona.",
    props: [
      { name: "grid-template-columns", ok: true, label: "Columnes", detail: "Defineix l'amplada de cada columna (px, %, fr, auto)." },
      { name: "repeat(3, 1fr)", ok: true, label: "Drecera", detail: "Crea 3 columnes iguals sense repetir text." },
    ],
    html: `<div class="grid">\n  <div>1</div>\n  <div>2</div>\n  <div>3</div>\n  <div>4</div>\n  <div>5</div>\n  <div>6</div>\n</div>`,
    css: `.grid {\n  display: grid;\n  grid-template-columns: 1fr 2fr 1fr;\n  gap: 8px;\n}\n\n.grid > div {\n  background: #fdf2d0;\n  border: 1px solid #e5d8b0;\n  padding: 12px;\n  text-align: center;\n  border-radius: 6px;\n  font-weight: 600;\n}`,
  },
  {
    id: "gap",
    label: "2. gap i pistes",
    title: "2. Separació amb gap i grid-auto-rows",
    desc: "gap controla l'espai entre cel·les (tant horitzontal com vertical) i grid-auto-rows fixa l'alçada mínima de les files generades.",
    mental: "gap només separa per dins entre veïns: mai afegeix marge als extrems exteriors de la graella.",
    props: [
      { name: "gap: 10px 16px", ok: true, label: "Files / Cols", detail: "Primer valor entre files, segon entre columnes." },
      { name: "grid-auto-rows", ok: true, label: "Alçada auto", detail: "Alçada automàtica de les files implícites." },
    ],
    html: `<div class="grid">\n  <div>A</div>\n  <div>B</div>\n  <div>C</div>\n  <div>D</div>\n</div>`,
    css: `.grid {\n  display: grid;\n  grid-template-columns: repeat(2, 1fr);\n  grid-auto-rows: 64px;\n  gap: 10px 18px;\n}\n\n.grid > div {\n  background: #e8f5ef;\n  border-radius: 8px;\n  display: grid;\n  place-items: center;\n  font-weight: 600;\n}`,
  },
  {
    id: "span",
    label: "3. Línies i span",
    title: "3. Ocupar diverses cel·les amb span",
    desc: "Amb grid-column i grid-row pots fer que un element ocupi dues o més columnes o files.",
    mental: "No penses en caselles, sinó en quanta amplada de pistes vols abastar (span 2) o des de quina línia fins a quina altra (1 / -1).",
    props: [
      { name: "grid-column: span 2", ok: true, label: "2 columnes", detail: "L'element ocupa dues columnes seguides." },
      { name: "grid-column: 1 / -1", ok: true, label: "Fila sencera", detail: "Va des de la primera línia fins a l'última." },
    ],
    html: `<div class="grid">\n  <div class="ample">Capçalera (1 / -1)</div>\n  <div class="alt">Lateral (span 2 files)</div>\n  <div>Bloc 1</div>\n  <div>Bloc 2</div>\n</div>`,
    css: `.grid {\n  display: grid;\n  grid-template-columns: 110px 1fr;\n  gap: 8px;\n}\n\n.grid > div {\n  background: #f0ece2;\n  padding: 12px;\n  border-radius: 6px;\n}\n\n.ample {\n  grid-column: 1 / -1;\n  background: #b85c3a !important;\n  color: #fff;\n}\n\n.alt {\n  grid-row: span 2;\n  background: #1f7a5c !important;\n  color: #fff;\n}`,
  },
  {
    id: "areas",
    label: "4. grid-template-areas",
    title: "4. Dibuixar el layout amb grid-template-areas",
    desc: "Permet definir un mapa visual en text amb els noms de cada zona i assignar els elements amb grid-area.",
    mental: "És com dibuixar un plànol en ASCII: cada paraula repetida en files o columnes expandeix aquella zona.",
    props: [
      { name: "grid-template-areas", ok: true, label: "Mapa visual", detail: "Cada string entre cometes representa una fila." },
      { name: "grid-area: nom", ok: true, label: "Assignació", detail: "Col·loca l'element a la zona amb aquell nom." },
    ],
    html: `<div class="layout">\n  <header class="cap">Cap</header>\n  <nav class="menu">Menú</nav>\n  <main class="main">Contingut</main>\n  <footer class="peu">Peu</footer>\n</div>`,
    css: `.layout {\n  display: grid;\n  grid-template-columns: 100px 1fr;\n  grid-template-areas:\n    "cap cap"\n    "menu main"\n    "peu peu";\n  gap: 8px;\n}\n\n.cap  { grid-area: cap;  background: #b85c3a; color: #fff; padding: 10px; border-radius: 6px; }\n.menu { grid-area: menu; background: #e8f5ef; padding: 10px; border-radius: 6px; }\n.main { grid-area: main; background: #fdf2d0; padding: 10px; border-radius: 6px; }\n.peu  { grid-area: peu;  background: #23302b; color: #fff; padding: 8px 10px; border-radius: 6px; }`,
  },
  {
    id: "align",
    label: "5. place-items",
    title: "5. Alineació ràpida amb place-items",
    desc: "place-items és l'abreviatura d'align-items i justify-items alhora. Amb place-items: center centres el contingut dins de cada cel·la.",
    mental: "Dos eixos en una sola propietat: display: grid + place-items: center és la fórmula més curta per centrar en CSS.",
    props: [
      { name: "place-items: center", ok: true, label: "Centrat total", detail: "Centra verticalment i horitzontalment." },
      { name: "place-self: end center", ok: true, label: "Individual", detail: "Alinea només una cel·la concreta." },
    ],
    html: `<div class="caixa">\n  <div class="badge">Centrat amb Grid</div>\n</div>`,
    css: `.caixa {\n  display: grid;\n  place-items: center;\n  height: 150px;\n  background: #f0ece2;\n  border-radius: 10px;\n}\n\n.badge {\n  background: #1f7a5c;\n  color: #fff;\n  padding: 10px 16px;\n  border-radius: 8px;\n  font-weight: 600;\n}`,
  },
  {
    id: "autofit",
    label: "6. auto-fit i minmax",
    title: "6. Graelles responsives sense media queries",
    desc: "Combinant repeat(), auto-fit i minmax(), la graella calcula automàticament quantes columnes hi caben segons l'amplada disponible.",
    mental: "«Posa tantes columnes d'almenys 100px com hi càpiguen, i reparteix l'espai sobrant a parts iguals (1fr)».",
    props: [
      { name: "auto-fit", ok: true, label: "Col·lapsa buits", detail: "Estira les columnes existents si sobra espai." },
      { name: "minmax(100px, 1fr)", ok: true, label: "Rang fluid", detail: "Mai baixarà de 100px i creix fins a 1fr." },
    ],
    html: `<div class="galeria">\n  <div>1</div>\n  <div>2</div>\n  <div>3</div>\n  <div>4</div>\n</div>`,
    css: `.galeria {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));\n  gap: 8px;\n}\n\n.galeria > div {\n  background: #b85c3a;\n  color: #fff;\n  padding: 16px;\n  text-align: center;\n  border-radius: 8px;\n  font-weight: 600;\n}`,
  },
];

const CHALLENGES = [
  {
    id: "gr1",
    label: "1. 3 columnes iguals",
    title: "Repte 1: Tauler de 3 columnes iguals",
    prompt: "Converteix el contenidor en una graella de 3 columnes iguals separades per un gap de 10px.",
    html: `<div class="board">\n  <div>1</div>\n  <div>2</div>\n  <div>3</div>\n  <div>4</div>\n  <div>5</div>\n  <div>6</div>\n</div>`,
    css: `.board {\n  /* Aplica display: grid, 3 columnes iguals i gap */\n}\n\n.board > div {\n  background: #1f7a5c;\n  color: #fff;\n  padding: 14px;\n  text-align: center;\n  border-radius: 6px;\n}`,
    solution: `.board {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 10px;\n}\n\n.board > div {\n  background: #1f7a5c;\n  color: #fff;\n  padding: 14px;\n  text-align: center;\n  border-radius: 6px;\n}`,
  },
  {
    id: "gr2",
    label: "2. Targeta doble",
    title: "Repte 2: Targeta destacada (span 2)",
    prompt: "Fes que la primera targeta ocupi 2 columnes d'amplada dins d'una graella de 3 columnes.",
    html: `<div class="grid">\n  <div class="destacada">Destacada</div>\n  <div>Normal</div>\n  <div>Normal</div>\n  <div>Normal</div>\n</div>`,
    css: `.grid {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 8px;\n}\n\n.grid > div {\n  background: #f0ece2;\n  padding: 14px;\n  border-radius: 6px;\n  text-align: center;\n}\n\n.destacada {\n  background: #b85c3a !important;\n  color: #fff;\n  /* Fes que ocupi 2 columnes */\n}`,
    solution: `.grid {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 8px;\n}\n\n.grid > div {\n  background: #f0ece2;\n  padding: 14px;\n  border-radius: 6px;\n  text-align: center;\n}\n\n.destacada {\n  background: #b85c3a !important;\n  color: #fff;\n  grid-column: span 2;\n}`,
  },
  {
    id: "gr3",
    label: "3. Layout per àrees",
    title: "Repte 3: Layout amb grid-template-areas",
    prompt: "Organitza les àrees perquè «cap» ocupi tota la fila superior, i «menu» (90px) i «main» comparteixin la fila inferior.",
    html: `<div class="app">\n  <header class="h">Capçalera</header>\n  <aside class="m">Menú</aside>\n  <main class="c">Contingut</main>\n</div>`,
    css: `.app {\n  display: grid;\n  grid-template-columns: 90px 1fr;\n  gap: 8px;\n  /* Defineix grid-template-areas */\n}\n\n.h { background: #23302b; color: #fff; padding: 10px; border-radius: 6px; /* grid-area */ }\n.m { background: #e8f5ef; padding: 10px; border-radius: 6px; /* grid-area */ }\n.c { background: #fdf2d0; padding: 10px; border-radius: 6px; /* grid-area */ }`,
    solution: `.app {\n  display: grid;\n  grid-template-columns: 90px 1fr;\n  grid-template-areas:\n    "cap cap"\n    "menu main";\n  gap: 8px;\n}\n\n.h { grid-area: cap; background: #23302b; color: #fff; padding: 10px; border-radius: 6px; }\n.m { grid-area: menu; background: #e8f5ef; padding: 10px; border-radius: 6px; }\n.c { grid-area: main; background: #fdf2d0; padding: 10px; border-radius: 6px; }`,
  },
  {
    id: "gr4",
    label: "4. Graella fluida",
    title: "Repte 4: Graella automàtica amb minmax()",
    prompt: "Crea columnes automàtiques que tinguin com a mínim 95px i s'expandeixin fins a 1fr usant auto-fit.",
    html: `<div class="auto">\n  <div>Item 1</div>\n  <div>Item 2</div>\n  <div>Item 3</div>\n  <div>Item 4</div>\n</div>`,
    css: `.auto {\n  display: grid;\n  gap: 8px;\n  /* Defineix grid-template-columns */\n}\n\n.auto > div {\n  background: #b85c3a;\n  color: #fff;\n  padding: 14px;\n  text-align: center;\n  border-radius: 6px;\n}`,
    solution: `.auto {\n  display: grid;\n  gap: 8px;\n  grid-template-columns: repeat(auto-fit, minmax(95px, 1fr));\n}\n\n.auto > div {\n  background: #b85c3a;\n  color: #fff;\n  padding: 14px;\n  text-align: center;\n  border-radius: 6px;\n}`,
  },
  {
    id: "gr5",
    label: "5. Centrat en 2 línies",
    title: "Repte 5: Centrat amb place-items",
    prompt: "Centra la caixa interior tant verticalment com horitzontalment en només dues declaracions CSS.",
    html: `<div class="zona">\n  <div class="centre">Al mig!</div>\n</div>`,
    css: `.zona {\n  height: 150px;\n  background: #f0ece2;\n  border-radius: 10px;\n  /* Centra amb grid */\n}\n\n.centre {\n  background: #1f7a5c;\n  color: #fff;\n  padding: 10px 18px;\n  border-radius: 8px;\n}`,
    solution: `.zona {\n  height: 150px;\n  background: #f0ece2;\n  border-radius: 10px;\n  display: grid;\n  place-items: center;\n}\n\n.centre {\n  background: #1f7a5c;\n  color: #fff;\n  padding: 10px 18px;\n  border-radius: 8px;\n}`,
  },
  {
    id: "gr6",
    label: "6. Mosaic Bento",
    title: "Repte 6: Mosaic tipus Bento (span de files)",
    prompt: "Fes que el bloc A ocupi 2 files d'alçada a la columna esquerra mentre B i C s'apilen a la dreta.",
    html: `<div class="bento">\n  <div class="a">A (2 files)</div>\n  <div class="b">B</div>\n  <div class="c">C</div>\n</div>`,
    css: `.bento {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 8px;\n}\n\n.bento > div {\n  padding: 16px;\n  border-radius: 8px;\n  font-weight: 600;\n}\n\n.a { background: #23302b; color: #fff; /* Ocupa 2 files */ }\n.b { background: #fdf2d0; }\n.c { background: #e8f5ef; }`,
    solution: `.bento {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 8px;\n}\n\n.bento > div {\n  padding: 16px;\n  border-radius: 8px;\n  font-weight: 600;\n}\n\n.a { background: #23302b; color: #fff; grid-row: span 2; }\n.b { background: #fdf2d0; }\n.c { background: #e8f5ef; }`,
  },
];

export default function GridLab() {
  return (
    <InteractiveLab
      title="Manual interactiu i reptes de CSS Grid"
      concepts={CONCEPTS}
      challenges={CHALLENGES}
      conceptsLabel="Conceptes (1–6)"
      challengesLabel="Reptes (1–6)"
    />
  );
}
