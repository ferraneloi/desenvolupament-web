import InteractiveLab from "./InteractiveLab.jsx";

const CONCEPTS = [
  {
    id: "eixos",
    label: "1. Eixos (direction)",
    title: "1. Eix principal i flex-direction",
    desc: "Quan actives display: flex, els fills s'alineen en una fila (row). Si canvies a column, l'eix principal passa a ser vertical.",
    mental: "Imagina una barra on enfiles anelles: flex-direction decideix si la barra està horitzontal o vertical.",
    props: [
      { name: "flex-direction: row", ok: true, label: "Per defecte", detail: "Els elements van d'esquerra a dreta." },
      { name: "flex-direction: column", ok: true, label: "Vertical", detail: "Els elements s'apilen de dalt a baix." },
      { name: "row-reverse / column-reverse", ok: true, label: "Invertit", detail: "Inverteix l'ordre visual respecte a l'HTML." },
    ],
    html: `<div class="contenidor">\n  <div class="caixa">1</div>\n  <div class="caixa">2</div>\n  <div class="caixa">3</div>\n</div>`,
    css: `.contenidor {\n  display: flex;\n  flex-direction: row;\n  gap: 8px;\n  background: #f0ece2;\n  padding: 10px;\n  border-radius: 8px;\n}\n\n.caixa {\n  background: #b85c3a;\n  color: #fff;\n  padding: 12px 18px;\n  border-radius: 6px;\n  font-weight: 600;\n}`,
  },
  {
    id: "justify",
    label: "2. justify-content",
    title: "2. Repartir a l'eix principal (justify-content)",
    desc: "Controla com es distribueix l'espai sobrant al llarg de l'eix principal (horitzontal si és row).",
    mental: "Si tens 3 llibres en un prestatge ample, justify-content decideix si van junts al centre, als extrems o repartits.",
    props: [
      { name: "center", ok: true, label: "Centrat", detail: "Agrupa tots els elements al mig." },
      { name: "space-between", ok: true, label: "Extrems", detail: "Primer a l'inici, últim al final i espai igual entre mig." },
      { name: "space-evenly", ok: true, label: "Uniforme", detail: "Mateix espai entre tots els elements i les vores." },
    ],
    html: `<div class="barra">\n  <div class="item">Inici</div>\n  <div class="item">Serveis</div>\n  <div class="item">Contacte</div>\n</div>`,
    css: `.barra {\n  display: flex;\n  justify-content: space-between;\n  background: #f0ece2;\n  padding: 10px;\n  border-radius: 8px;\n}\n\n.item {\n  background: #1f7a5c;\n  color: #fff;\n  padding: 8px 12px;\n  border-radius: 6px;\n}`,
  },
  {
    id: "align",
    label: "3. align-items / self",
    title: "3. Alinear a l'eix transversal (align-items)",
    desc: "Alinea els elements perpendicularment a l'eix principal. Amb align-self un fill concret pot desobeir el grup.",
    mental: "En una fila horitzontal, align-items controla si els elements toquen el sostre, el terra o floten al mig verticalment.",
    props: [
      { name: "align-items: stretch", ok: true, label: "Per defecte", detail: "Estira els fills perquè ocupin tota l'alçada." },
      { name: "align-items: center", ok: true, label: "Centrat", detail: "Centra verticalment dins la fila." },
      { name: "align-self: flex-end", ok: true, label: "Individual", detail: "Només aquest fill s'alinea a baix." },
    ],
    html: `<div class="fila">\n  <div class="a">Normal</div>\n  <div class="b">Centrat</div>\n  <div class="c">align-self: end</div>\n</div>`,
    css: `.fila {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  height: 130px;\n  background: #f0ece2;\n  padding: 10px;\n  border-radius: 8px;\n}\n\n.fila > div {\n  background: #23302b;\n  color: #fff;\n  padding: 8px 12px;\n  border-radius: 6px;\n}\n\n.c {\n  align-self: flex-end;\n  background: #b85c3a !important;\n}`,
  },
  {
    id: "wrap",
    label: "4. flex-wrap i gap",
    title: "4. Salts de línia amb flex-wrap i gap",
    desc: "Per defecte Flexbox intenta encabir-ho tot en una sola línia (nowrap). Amb flex-wrap: wrap, els elements que no hi caben salten a la fila següent.",
    mental: "Com les paraules d'un paràgraf: quan s'acaba l'amplada del full, baixen a la línia següent.",
    props: [
      { name: "flex-wrap: wrap", ok: true, label: "Recomanat", detail: "Permet crear files automàtiques sense desbordar." },
      { name: "gap: 10px", ok: true, label: "Espaiat net", detail: "Separa files i columnes sense marges manuals." },
    ],
    html: `<div class="grup">\n  <div class="tag">HTML</div>\n  <div class="tag">CSS</div>\n  <div class="tag">Flexbox</div>\n  <div class="tag">Grid</div>\n  <div class="tag">JavaScript</div>\n</div>`,
    css: `.grup {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 10px;\n  max-width: 240px;\n  background: #f0ece2;\n  padding: 12px;\n  border-radius: 8px;\n}\n\n.tag {\n  background: #1f7a5c;\n  color: #fff;\n  padding: 6px 14px;\n  border-radius: 999px;\n  font-size: 13px;\n}`,
  },
  {
    id: "flex-grow",
    label: "5. flex (grow / shrink)",
    title: "5. Repartir l'espai amb flex: 1",
    desc: "Controla quant creix (flex-grow), quant s'encongeix (flex-shrink) i quina mida base (flex-basis) té cada fill.",
    mental: "flex: 0 0 110px fixa una columna a 110px; flex: 1 dona tot l'espai sobrant a l'altra.",
    props: [
      { name: "flex: 1", ok: true, label: "Elàstic", detail: "Creix per ocupar tot l'espai disponible." },
      { name: "flex: 0 0 110px", ok: true, label: "Fix", detail: "No creix ni s'encongeix: sempre mesura 110px." },
    ],
    html: `<div class="layout">\n  <aside class="sidebar">Fix (110px)</aside>\n  <main class="main">Principal (flex: 1)</main>\n</div>`,
    css: `.layout {\n  display: flex;\n  gap: 10px;\n}\n\n.sidebar {\n  flex: 0 0 110px;\n  background: #e8f5ef;\n  padding: 12px;\n  border-radius: 8px;\n  font-weight: 600;\n}\n\n.main {\n  flex: 1;\n  background: #fdf2d0;\n  padding: 12px;\n  border-radius: 8px;\n}`,
  },
  {
    id: "auto-margin",
    label: "6. margin: auto i order",
    title: "6. Empènyer elements amb margin: auto i order",
    desc: "Dins d'un contenidor flex, margin-left: auto absorbeix tot l'espai lliure a l'esquerra i empeny l'element fins al final.",
    mental: "És una molla invisible que separa un grup d'elements de la resta sense haver de crear caixes extra.",
    props: [
      { name: "margin-left: auto", ok: true, label: "Truc clau", detail: "Empeny aquest element i els següents cap a la dreta." },
      { name: "order: -1", ok: true, label: "Reordenar", detail: "Canvia l'ordre visual sense tocar l'HTML." },
    ],
    html: `<nav class="nav">\n  <a href="#">Logo</a>\n  <a href="#">Cursos</a>\n  <a href="#" class="dreta">Accedir</a>\n</nav>`,
    css: `.nav {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  background: #23302b;\n  padding: 10px 14px;\n  border-radius: 8px;\n}\n\n.nav a {\n  color: #fff;\n  text-decoration: none;\n  font-size: 13px;\n}\n\n.dreta {\n  margin-left: auto;\n  background: #b85c3a;\n  padding: 5px 12px;\n  border-radius: 6px;\n}`,
  },
];

const CHALLENGES = [
  {
    id: "fb1",
    label: "1. Centrat perfecte",
    title: "Repte 1: Centrat perfecte",
    prompt: "Centra la caixa interior tant horitzontalment com verticalment dins del contenidor de 160px d'alçada.",
    html: `<div class="marc">\n  <div class="pill">Centrada!</div>\n</div>`,
    css: `.marc {\n  height: 160px;\n  background: #f0ece2;\n  border-radius: 10px;\n  /* Aplica Flexbox i centra */\n}\n\n.pill {\n  background: #b85c3a;\n  color: #fff;\n  padding: 10px 18px;\n  border-radius: 8px;\n  font-weight: 600;\n}`,
    solution: `.marc {\n  height: 160px;\n  background: #f0ece2;\n  border-radius: 10px;\n  display: flex;\n  justify-content: center;\n  align-items: center;\n}\n\n.pill {\n  background: #b85c3a;\n  color: #fff;\n  padding: 10px 18px;\n  border-radius: 8px;\n  font-weight: 600;\n}`,
  },
  {
    id: "fb2",
    label: "2. Navbar amb acció",
    title: "Repte 2: Barra de navegació",
    prompt: "Col·loca tots els elements en línia i empeny el botó «Entrar» a la dreta del tot.",
    html: `<header class="nav">\n  <strong>Aula</strong>\n  <span>HTML</span>\n  <span>CSS</span>\n  <button class="login">Entrar</button>\n</header>`,
    css: `.nav {\n  background: #23302b;\n  color: #fff;\n  padding: 10px 14px;\n  border-radius: 8px;\n  /* Fes que sigui flex amb gap */\n}\n\n.login {\n  background: #b85c3a;\n  color: #fff;\n  border: 0;\n  padding: 6px 12px;\n  border-radius: 6px;\n  /* Empeny-lo a la dreta */\n}`,
    solution: `.nav {\n  background: #23302b;\n  color: #fff;\n  padding: 10px 14px;\n  border-radius: 8px;\n  display: flex;\n  align-items: center;\n  gap: 12px;\n}\n\n.login {\n  background: #b85c3a;\n  color: #fff;\n  border: 0;\n  padding: 6px 12px;\n  border-radius: 6px;\n  margin-left: auto;\n}`,
  },
  {
    id: "fb3",
    label: "3. Targetes flexibles",
    title: "Repte 3: Targetes amb salt de línia",
    prompt: "Fes que les 4 targetes de 100px s'alineïn en fila i saltin de línia automàticament quan no hi càpiguen.",
    html: `<div class="cards">\n  <div class="c">1</div>\n  <div class="c">2</div>\n  <div class="c">3</div>\n  <div class="c">4</div>\n</div>`,
    css: `.cards {\n  max-width: 240px;\n  background: #f0ece2;\n  padding: 10px;\n  border-radius: 8px;\n  /* Flex + wrap + gap */\n}\n\n.c {\n  width: 100px;\n  background: #1f7a5c;\n  color: #fff;\n  padding: 14px;\n  text-align: center;\n  border-radius: 6px;\n}`,
    solution: `.cards {\n  max-width: 240px;\n  background: #f0ece2;\n  padding: 10px;\n  border-radius: 8px;\n  display: flex;\n  flex-wrap: wrap;\n  gap: 10px;\n}\n\n.c {\n  width: 100px;\n  background: #1f7a5c;\n  color: #fff;\n  padding: 14px;\n  text-align: center;\n  border-radius: 6px;\n}`,
  },
  {
    id: "fb4",
    label: "4. Barra lateral fixa",
    title: "Repte 4: Barra lateral fixa + contingut elàstic",
    prompt: "Fes que el menú lateral mesuri sempre 90px i el contingut principal ocupi tota la resta de l'amplada.",
    html: `<div class="page">\n  <aside class="side">Menú</aside>\n  <main class="content">Contingut principal</main>\n</div>`,
    css: `.page {\n  display: flex;\n  gap: 10px;\n}\n\n.side {\n  background: #e8f5ef;\n  padding: 12px;\n  border-radius: 8px;\n  /* Mida fixa de 90px */\n}\n\n.content {\n  background: #fdf2d0;\n  padding: 12px;\n  border-radius: 8px;\n  /* Ocupa l'espai restant */\n}`,
    solution: `.page {\n  display: flex;\n  gap: 10px;\n}\n\n.side {\n  flex: 0 0 90px;\n  background: #e8f5ef;\n  padding: 12px;\n  border-radius: 8px;\n}\n\n.content {\n  flex: 1;\n  background: #fdf2d0;\n  padding: 12px;\n  border-radius: 8px;\n}`,
  },
  {
    id: "fb5",
    label: "5. Botó a baix",
    title: "Repte 5: Botó enganxat a baix",
    prompt: "Converteix la targeta en una columna flex i fes que el botó quedi enganxat a la part inferior.",
    html: `<div class="card">\n  <strong>Curs CSS</strong>\n  <p>Descripció curta.</p>\n  <button class="btn">Començar</button>\n</div>`,
    css: `.card {\n  height: 170px;\n  width: 200px;\n  background: #f0ece2;\n  padding: 14px;\n  border-radius: 10px;\n  /* Column flex */\n}\n\n.btn {\n  background: #b85c3a;\n  color: #fff;\n  border: 0;\n  padding: 8px;\n  border-radius: 6px;\n  /* Empènyer cap avall */\n}`,
    solution: `.card {\n  height: 170px;\n  width: 200px;\n  background: #f0ece2;\n  padding: 14px;\n  border-radius: 10px;\n  display: flex;\n  flex-direction: column;\n}\n\n.btn {\n  background: #b85c3a;\n  color: #fff;\n  border: 0;\n  padding: 8px;\n  border-radius: 6px;\n  margin-top: auto;\n}`,
  },
  {
    id: "fb6",
    label: "6. Reordenar element",
    title: "Repte 6: Prioritat visual amb order",
    prompt: "Fes que l'element C aparegui el primer de la fila sense modificar l'HTML.",
    html: `<div class="row">\n  <div class="box">A</div>\n  <div class="box">B</div>\n  <div class="box primer">C</div>\n</div>`,
    css: `.row {\n  display: flex;\n  gap: 8px;\n}\n\n.box {\n  background: #23302b;\n  color: #fff;\n  padding: 12px 18px;\n  border-radius: 6px;\n}\n\n.primer {\n  background: #b85c3a;\n  /* Posa'l primer */\n}`,
    solution: `.row {\n  display: flex;\n  gap: 8px;\n}\n\n.box {\n  background: #23302b;\n  color: #fff;\n  padding: 12px 18px;\n  border-radius: 6px;\n}\n\n.primer {\n  background: #b85c3a;\n  order: -1;\n}`,
  },
];

export default function FlexboxLab() {
  return (
    <InteractiveLab
      title="Manual interactiu i reptes de Flexbox"
      concepts={CONCEPTS}
      challenges={CHALLENGES}
      conceptsLabel="Conceptes (1–6)"
      challengesLabel="Reptes (1–6)"
    />
  );
}
