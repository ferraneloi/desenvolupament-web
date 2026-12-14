export default {
  title: "Caixa, fons i tipografia",
  description:
    "El model de caixa és la base de tot el layout, i la tipografia és el que fa que una pàgina es pugui llegir.",
  chapters: [
    {
      slug: "model-de-caixa",
      title: "El model de caixa: fonaments del layout",
      summary:
        "Cada element de la pàgina és una caixa amb contingut, farciment, vora i marge. Entendre-ho és entendre el CSS.",
      goals: [
        "Diferenciar contingut, <code>padding</code>, <code>border</code> i <code>margin</code>.",
        "Escriure els valors abreujats d'un a quatre valors i les propietats lògiques.",
        "Calcular l'amplada real d'un element i fer servir <code>box-sizing: border-box</code>.",
        "Entendre per què els marges verticals es fonen i com es comporten les caixes en línia.",
      ],
      sections: [
        {
          title: "Les quatre capes",
          body: `
            <p>Per al navegador, <strong>cada element és una caixa rectangular</strong>, fins i tot un paràgraf o un enllaç. Aquesta caixa té quatre zones, de dins cap a fora:</p>
            <figure class="diagrama">
              <img src="/images/css/model-de-caixa.svg" alt="Esquema del model de caixa: quatre rectangles un dins de l'altre. Al centre, el contingut; l'envolta el padding; després la vora (border); i a fora de tot, el marge (margin)." width="680" height="420" loading="lazy">
              <figcaption>Les quatre capes de qualsevol caixa. Els colors són els mateixos que fan servir les eines del navegador (F12 › Elements › Computed).</figcaption>
            </figure>
            <ul>
              <li><strong>Contingut</strong> ➜ el text o la imatge. La seva mida la controlen <code>width</code> i <code>height</code>.</li>
              <li><strong>Padding</strong> (farciment) ➜ espai interior, entre el contingut i la vora. Es pinta amb el color de fons de l'element.</li>
              <li><strong>Border</strong> (vora) ➜ la línia que envolta la caixa. Té gruix i, per tant, ocupa espai.</li>
              <li><strong>Margin</strong> (marge) ➜ espai exterior, entre la caixa i les veïnes. Sempre és transparent.</li>
            </ul>
            <p>El <code>padding</code> allunya el contingut de la vora; el <code>margin</code> separa caixes. Confondre'ls és l'error més habitual al començament. Una pista: si vols que el color de fons s'estengui, és <code>padding</code>; si vols aire <em>fora</em> de la caixa, és <code>margin</code>.</p>
          `,
          lang: "css",
          code: `.caixa {
  width: 240px;
  padding: 20px;
  border: 4px solid #b85c3a;
  margin: 16px;
  background: #fdf2d0;
}`,
          previewHtml: `<div style="background:#f9cc9d;display:inline-block">
  <div class="caixa">Contingut amb espai interior (padding), vora i marge exterior. El taronja de fora és el marge.</div>
</div>`,
        },
        {
          title: "Valors abreujats i propietats lògiques",
          body: `
            <p><code>padding</code>, <code>margin</code> i <code>border-width</code> accepten d'un a quatre valors. Cada costat també té la seva propietat individual: <code>padding-top</code>, <code>margin-left</code>, etc.</p>
            <figure class="diagrama">
              <img src="/images/css/valors-abreujats.svg" alt="Quatre caixes que mostren com s'apliquen d'un a quatre valors de padding: un valor per a tots els costats; dos valors per a dalt i baix i per als laterals; tres valors per a dalt, laterals i baix; i quatre valors en sentit horari començant per dalt." width="680" height="290" loading="lazy">
              <figcaption>Amb quatre valors, l'ordre és dalt, dreta, baix i esquerra: com les agulles del rellotge.</figcaption>
            </figure>
            <p>La vora també té una forma curta: <code>border: gruix estil color</code>. L'estil és obligatori (<code>solid</code>, <code>dashed</code>, <code>dotted</code>, <code>double</code>…); sense estil, la vora no es veu. Amb <code>border-radius</code> arrodoneixes les cantonades.</p>
            <p>Les <strong>propietats lògiques</strong> no parlen de dalt o esquerra, sinó de la direcció del text: <code>inline</code> és l'eix horitzontal (en català) i <code>block</code> el vertical. <code>margin-inline: auto</code> centra una caixa i <code>padding-block: 1rem</code> posa espai a dalt i a baix. Funcionen bé també en idiomes que s'escriuen de dreta a esquerra.</p>
          `,
          lang: "css",
          code: `.a { padding: 10px; }                    /* els quatre costats */
.b { padding: 10px 24px; }               /* dalt/baix 10 · laterals 24 */
.c { padding: 4px 24px 16px; }           /* dalt 4 · laterals 24 · baix 16 */
.d { margin: 0 0 12px 32px; }            /* dalt · dreta · baix · esquerra */

.e {
  border: 3px dashed #1f7a5c;            /* gruix estil color */
  border-radius: 12px;
  padding-block: 8px;                    /* dalt i baix */
  padding-inline: 20px;                  /* esquerra i dreta */
}

.e:focus-visible {
  outline: 3px solid #b85c3a;            /* l'outline NO ocupa espai */
  outline-offset: 3px;
}

div { background: #fdf2d0; margin-bottom: 8px; }`,
          previewHtml: `<div class="a">padding: 10px</div>
<div class="b">padding: 10px 24px</div>
<div class="c">padding: 4px 24px 16px</div>
<div class="d">margin: 0 0 12px 32px</div>
<div class="e" tabindex="0">Vora discontínua i radi (prem Tab per veure l'outline)</div>`,
          note: `<code>outline</code> s'assembla a <code>border</code>, però es dibuixa per fora i <strong>no ocupa espai</strong>: no mou res quan apareix. Per això és ideal per marcar el focus.`,
        },
        {
          title: "L'amplada real i box-sizing",
          body: `
            <p>Per defecte (<code>box-sizing: content-box</code>), <code>width</code> només mesura el <strong>contingut</strong>: l'amplada real és contingut + padding + vora. Per això una caixa de <code>width: 100%</code> amb padding acaba sortint del seu contenidor.</p>
            <figure class="diagrama">
              <img src="/images/css/box-sizing.svg" alt="Comparació de dues caixes amb width 200px, padding 20px i vora 5px. Amb content-box l'amplada real és 250 píxels; amb border-box és 200 píxels i el contingut s'encongeix fins a 150." width="680" height="350" loading="lazy">
              <figcaption>Mateixes declaracions, dos resultats: amb <code>border-box</code>, <code>width</code> és l'amplada que veus.</figcaption>
            </figure>
            <p>Amb <code>box-sizing: border-box</code>, <code>width</code> inclou el padding i la vora, i el contingut s'adapta a l'espai que queda. És tan pràctic que gairebé tots els projectes ho apliquen a tot el document. El marge, en canvi, mai no forma part de l'amplada.</p>
          `,
          lang: "css",
          code: `*, *::before, *::after { box-sizing: border-box; }

.quadrada { width: 100px; height: 100px; padding: 10px; border: 2px solid #1f7a5c; }
.antiga { box-sizing: content-box; width: 100px; height: 100px; padding: 10px; border: 2px solid #b85c3a; }`,
          previewHtml: `<div style="display:flex;gap:20px;align-items:flex-start;font:12px system-ui">
  <div class="antiga" style="background:#e8f5ef">content-box: 124px reals</div>
  <div class="quadrada" style="background:#fdfdf5">border-box: 100px reals</div>
</div>`,
        },
        {
          title: "Marges que es fonen i centrat",
          body: `
            <p>Quan dos marges <strong>verticals</strong> es toquen, no se sumen: es fonen i es queda el més gran. Ho fan els germans (el <code>margin-bottom</code> d'un i el <code>margin-top</code> del següent) i també un pare amb el seu primer o últim fill, si el pare no té vora ni padding que els separi.</p>
            <figure class="diagrama">
              <img src="/images/css/col-lapse-marges.svg" alt="Dues caixes, A amb margin-bottom 24px i B amb margin-top 40px. A l'esquerra, el que s'esperaria: 64 píxels de separació. A la dreta, el que passa: els marges es superposen i la separació és de 40 píxels." width="680" height="330" loading="lazy">
              <figcaption>El col·lapse de marges: entre 24 i 40 píxels, guanya 40.</figcaption>
            </figure>
            <p>Els marges horitzontals mai no es fonen, i dins d'un contenidor <code>flex</code> o <code>grid</code> tampoc. Per això, per separar elements en aquests layouts, és més previsible fer servir <code>gap</code>.</p>
            <p>Per centrar una caixa horitzontalment n'hi ha prou amb una amplada màxima i <code>margin-inline: auto</code>. Per centrar en vertical, millor Flexbox o Grid.</p>
          `,
          lang: "css",
          code: `p { margin: 0 0 24px; }
p + p { margin-top: 40px; } /* l'espai real entre els dos és 40px, no 64px */

.centrat {
  max-width: 480px;
  margin-inline: auto;
  background: #f6f0e6;
  padding: 16px;
}`,
          previewHtml: `<div class="centrat">
  <p>Primer paràgraf.</p>
  <p>Segon paràgraf: només 40px per sobre, no 64px.</p>
</div>`,
        },
        {
          title: "Caixes de bloc i caixes en línia",
          body: `
            <p>No totes les caixes es comporten igual. Depèn del seu <code>display</code>:</p>
            <ul>
              <li><strong>Bloc</strong> (<code>div</code>, <code>p</code>, <code>h1</code>…) ➜ ocupa tota l'amplada, comença en una línia nova i respecta <code>width</code>, <code>height</code>, marges i padding.</li>
              <li><strong>En línia</strong> (<code>span</code>, <code>a</code>, <code>strong</code>…) ➜ ignora <code>width</code> i <code>height</code>, i el seu padding i marge <em>verticals</em> no empenyen les línies del voltant: es dibuixen, però se superposen.</li>
              <li><strong>En línia-bloc</strong> (<code>display: inline-block</code>) ➜ es queda dins de la línia de text però accepta mides i espais com un bloc. És el que fan els botons.</li>
            </ul>
            <p>Si alguna vegada un padding «no funciona» en un enllaç o un <code>span</code>, segurament és per això.</p>
          `,
          lang: "css",
          code: `.en-linia {
  background: #fdf2d0;
  padding: 12px;          /* el vertical no aparta les línies */
  width: 300px;           /* ignorat en un element en línia */
}

.en-linia-bloc {
  display: inline-block;
  background: #e8f5ef;
  padding: 12px;          /* ara sí que ocupa espai */
  border-radius: 8px;
}`,
          previewHtml: `<p style="max-width:420px;line-height:1.6">Text amb un <span class="en-linia">span en línia amb padding</span> que trepitja les línies de dalt i de baix, i un <span class="en-linia-bloc">span inline-block</span> que sí que fa lloc.</p>`,
          note: `<strong>Truc per aprendre:</strong> obre les eines del navegador (F12), selecciona un element i mira la pestanya <em>Computed</em> (Calculat): hi veuràs el diagrama de la caixa amb els valors reals de cada capa. Si hi passes el ratolí, el navegador les pinta damunt de la pàgina.`,
        },
        {
          title: "Desbordament (overflow) i text llarg",
          body: `
            <p>Quan el contingut és més gran que la caixa que el conté, la propietat <code>overflow</code> decideix què passa:</p>
            <ul>
              <li><code>visible</code> (per defecte) ➜ el contingut surt fora de la caixa.</li>
              <li><code>hidden</code> ➜ retalla tot el que sobra.</li>
              <li><code>auto</code> ➜ només mostra barres de desplaçament quan fan falta.</li>
              <li><code>overflow-x</code> / <code>overflow-y</code> ➜ controlen només l'eix horitzontal o vertical.</li>
            </ul>
            <p>Per truncar una línia amb punts suspensius (<code>...</code>), combina <code>overflow: hidden</code>, <code>white-space: nowrap</code> i <code>text-overflow: ellipsis</code>. I per evitar que una URL llarga trenqui el disseny, fes servir <code>overflow-wrap: break-word</code>.</p>
          `,
          lang: "css",
          code: `.caixa-scroll {
  height: 76px;
  overflow-y: auto;
  padding: 10px;
  border: 1px solid #d9d3c8;
  border-radius: 8px;
}

.truncat {
  max-width: 240px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-weight: 600;
}`,
          previewHtml: `<p class="truncat">Aquest títol és massa llarg i es talla amb punts suspensius</p>
<div class="caixa-scroll">Contingut amb diverses línies.<br>Si supera l'alçada, apareix scroll vertical.<br>Línia 3.<br>Línia 4.</div>`,
        },
      ],
      exercise: {
        brief:
          "Crea dues caixes de 150px d'amplada amb el mateix padding i vora: una amb <code>content-box</code> i una amb <code>border-box</code>. Mesura-les amb les eines del navegador i explica la diferència. Després, posa dos paràgrafs seguits amb <code>margin: 30px 0</code> i comprova quina separació real hi ha entre ells.",
        hint: "Obre les eines de desenvolupament del navegador i inspecciona la caixa: a la pestanya Computed veuràs les quatre zones pintades. Per als paràgrafs, recorda que els marges verticals es fonen.",
      },
    },
    {
      slug: "fons-background",
      title: "Fons: colors, imatges i tècniques",
      summary:
        "El fons pot ser un color, una imatge, un degradat o diverses capes alhora. Aprèn a controlar posició, mida i repetició.",
      goals: [
        "Dominar <code>background-color</code> i <code>background-image</code>.",
        "Col·locar imatges amb <code>cover</code> i <code>contain</code>.",
        "Combinar diverses capes de fons.",
      ],
      sections: [
        {
          title: "Color i imatge",
          body: `
            <p>Les propietats de fons es poden escriure per separat o amb l'abreviatura <code>background</code>. Una imatge sempre va sobre un color, i aquest color es veu si la imatge falla o és transparent.</p>
          `,
          lang: "css",
          code: `.hero {
  background-color: #23302b;
  background-image: url("/images/picsum-1015-1200x600.jpg");
  background-size: cover;
  background-position: center;
  height: 220px;
  display: flex;
  align-items: flex-end;
  color: #fff;
  padding: 16px;
}`,
          previewHtml: `<div class="hero"><strong>Una capçalera amb imatge de fons</strong></div>`,
        },
        {
          title: "Posició, mida i repetició",
          body: `
            <ul>
              <li><code>background-size: cover</code> ➜ omple la caixa encara que retalli.</li>
              <li><code>background-size: contain</code> ➜ es veu sencera, pot deixar buits.</li>
              <li><code>background-repeat</code> ➜ <code>no-repeat</code>, <code>repeat-x</code>, <code>repeat-y</code>.</li>
              <li><code>background-position</code> ➜ <code>center</code>, <code>top right</code>, o percentatges.</li>
              <li><code>background-attachment: fixed</code> ➜ efecte de paral·laxi, amb compte al mòbil.</li>
            </ul>
          `,
          lang: "css",
          code: `.patro {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Ccircle cx='2' cy='2' r='1.5' fill='%23b85c3a'/%3E%3C/svg%3E");
  background-repeat: repeat;
  padding: 24px;
  border-radius: 12px;
  background-color: #fdf2d0;
}`,
          previewHtml: `<div class="patro">Text sobre un patró repetit.</div>`,
        },
        {
          title: "Diverses capes i llegibilitat",
          body: `
            <p>Pots apilar fons separant-los per comes: el primer és el de dalt. Una capa semitransparent sobre una imatge garanteix que el text es llegeixi.</p>
            <p>Aquesta és una solució honesta i accessible: no confiïs que la fotografia sempre tindrà zones fosques on posar text blanc.</p>
          `,
          lang: "css",
          code: `.portada {
  background:
    linear-gradient(180deg, rgb(20 26 22 / 0.15), rgb(20 26 22 / 0.75)),
    url("/images/picsum-1043-1200x500.jpg") center / cover no-repeat;
  color: #fff;
  padding: 32px;
  border-radius: 12px;
}`,
          previewHtml: `<div class="portada">
  <h3 style="margin:0;color:#fff">Curs d'HTML i CSS</h3>
  <p style="margin:6px 0 0;color:#f0ece4">Text llegible gràcies a la capa fosca.</p>
</div>`,
        },
      ],
      exercise: {
        brief:
          "Crea una capçalera de 200px d'alçada amb una imatge de fons, una capa fosca i un títol blanc centrat. Comprova que el text es llegeix bé en mòbil.",
        hint: "Si la imatge queda deformada, et falta <code>background-size: cover</code>.",
      },
    },
    {
      slug: "propietats-text",
      title: "Propietats del text i tipografia",
      summary:
        "Alineació, interlineat, espaiat i decoracions: les propietats que converteixen un text pla en una pàgina llegible.",
      goals: [
        "Ajustar <code>font-size</code>, <code>line-height</code> i <code>letter-spacing</code>.",
        "Decidir l'amplada de línia i l'alineació.",
        "Evitar els errors de lectura més freqüents.",
      ],
      sections: [
        {
          title: "Mida, interlineat i amplada",
          body: `
            <p>Tres valors decideixen si un text es llegeix còmodament:</p>
            <ul>
              <li><code>font-size</code> entre 16 i 20 px per al cos.</li>
              <li><code>line-height</code> entre 1,5 i 1,7.</li>
              <li>Amplada de línia de 60 a 75 caràcters.</li>
            </ul>
            <p><code>line-height</code> sense unitats és el més segur: es recalcula per a cada mida de lletra filla.</p>
          `,
          lang: "css",
          code: `article p {
  font-size: 1.0625rem;
  line-height: 1.65;
  max-width: 68ch;
  margin: 0 0 1rem;
}`,
          previewHtml: `<article>
  <p>Un text llarg es llegeix millor si la línia no és massa ampla i si hi ha aire entre les línies. Aquest paràgraf ho aplica i, per tant, és més còmode de seguir amb la vista.</p>
</article>`,
        },
        {
          title: "Alineació i espaiat",
          body: `
            <p><code>text-align</code> accepta <code>left</code>, <code>center</code>, <code>right</code> i <code>justify</code>. Per a blocs llargs, l'esquerra és la millor opció: el justificat crea rius d'espai si no hi ha partició de paraules.</p>
            <p>Compte: <code>text-align</code> alinea el <em>text</em> (i els elements en línia) dins d'una caixa. Per col·locar <em>caixes</em> senceres (targetes, botons, columnes) es fa servir Flexbox o Grid amb <code>justify-content</code>.</p>
          `,
          lang: "css",
          code: `h1 {
  text-align: center;
  letter-spacing: -0.02em;
}

.overline {
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-size: 11px;
  color: #b85c3a;
}`,
          previewHtml: `<h1 style="margin:0 0 8px">Títol centrat</h1>
<p class="overline">Etiqueta amb majúscules</p>`,
        },
        {
          title: "Decoracions i estats",
          body: `
            <p>Els enllaços mereixen un tractament propi: subratllat amb desplaçament (<code>text-underline-offset</code>) i un canvi clar en passar el ratolí. I no oblidis <code>:focus-visible</code>: qui navega amb teclat necessita veure on és.</p>
          `,
          lang: "css",
          code: `a {
  color: #b85c3a;
  text-decoration: underline;
  text-underline-offset: 3px;
}

a:hover { color: #1f7a5c; }

a:focus-visible {
  outline: 2px solid #1f7a5c;
  outline-offset: 2px;
  border-radius: 4px;
}`,
          previewHtml: `<p>Visita el <a href="#">capítol de formularis</a> per continuar.</p>`,
        },
      ],
      exercise: {
        brief:
          "Agafa tres paràgrafs llargs i aplica'ls tres interlineats diferents (1,2 / 1,6 / 2). Decideix quin es llegeix millor i justifica-ho.",
        hint: "Prova també de limitar l'amplada a <code>65ch</code>: notaràs la diferència de seguida.",
      },
    },
    {
      slug: "tipografia-fonts",
      title: "Tipografia web: famílies i càrrega",
      summary:
        "Com triar tipografies, carregar-les bé i evitar que la pàgina salt quan arriben.",
      goals: [
        "Escriure <em>font stacks</em> fiables.",
        "Carregar tipografies externes amb <code>@font-face</code> o <code>link</code>.",
        "Controlar el gruix, l'estil i la visualització durant la càrrega.",
      ],
      sections: [
        {
          title: "Una pila de tipografies",
          body: `
            <p><code>font-family</code> accepta una llista: el navegador prova la primera, després la segona, i així fins a una família genèrica final. Aquesta pila garanteix que sempre es vegi alguna cosa raonable.</p>
            <p>Les genèriques són <code>serif</code>, <code>sans-serif</code>, <code>monospace</code>, <code>cursive</code> i <code>system-ui</code>.</p>
          `,
          lang: "css",
          code: `body {
  font-family: "Inter", system-ui, -apple-system, "Segoe UI", sans-serif;
}

h1, h2 { font-family: Georgia, "Times New Roman", serif; }

code, pre { font-family: "JetBrains Mono", ui-monospace, monospace; }`,
          previewHtml: `<h2>Un títol amb serif</h2>
<p>El cos del text amb la tipografia del sistema.</p>
<p><code>codi en línia</code></p>`,
        },
        {
          title: "Carregar una tipografia externa",
          body: `
            <p>Amb <code>@font-face</code> declares el fitxer i li dones un nom. Amb <code>font-display: swap</code> el text es mostra de seguida amb la tipografia del sistema i canvia quan la nova arriba: mai una pàgina en blanc.</p>
            <p>Carrega només els gruixos que facis servir: cada fitxer són kilobytes que algú descarrega.</p>
          `,
          lang: "css",
          code: `@font-face {
  font-family: "Inter";
  src: url("/fonts/inter-400.woff2") format("woff2");
  font-weight: 400;
  font-display: swap;
}

@font-face {
  font-family: "Inter";
  src: url("/fonts/inter-600.woff2") format("woff2");
  font-weight: 600;
  font-display: swap;
}`,
          previewHtml: `<p>Amb <code>font-display: swap</code>, el text sempre és visible.</p>`,
        },
        {
          title: "Gruix, estil i ajustos",
          body: `
            <p>Controla el pes amb <code>font-weight</code> (400 normal, 600 seminegre, 700 negreta) i la inclinació amb <code>font-style</code>. Per a titulars grans, un <code>letter-spacing</code> lleugerament negatiu els fa més compactes i elegants.</p>
          `,
          lang: "css",
          code: `h1 {
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.1;
}

.destacat { font-weight: 700; }
.italica { font-style: italic; }`,
          previewHtml: `<h1>Un titular compacte</h1>
<p class="destacat">Text en negreta</p>
<p class="italica">Text en cursiva</p>`,
        },
      ],
      exercise: {
        brief:
          "Munta un sistema de tres nivells: titular (serif), cos (sans-serif) i codi (monoespaiada). Carrega una tipografia externa només per als titulars amb <code>font-display: swap</code>.",
        hint: "Si el text «salta» en carregar, revisa que tinguis <code>font-display</code> i mides declarades.",
      },
    },
    {
      slug: "imatges-llistes",
      title: "Estils per a imatges i llistes",
      summary:
        "Imatges que no es deformen ni desborden i llistes que es poden estilitzar sense perdre l'accessibilitat.",
      goals: [
        "Fer imatges responsives amb <code>max-width</code> i <code>aspect-ratio</code>.",
        "Retallar imatges amb <code>object-fit</code>.",
        "Canviar els marcadors de llista amb <code>list-style</code>.",
      ],
      sections: [
        {
          title: "Imatges que s'adapten",
          body: `
            <p>La regla mínima perquè cap imatge desbordi: <code>max-width: 100%</code> i <code>height: auto</code>. Amb <code>aspect-ratio</code> reserves l'espai abans que l'arxiu arribi.</p>
          `,
          lang: "css",
          code: `img {
  max-width: 100%;
  height: auto;
  border-radius: 12px;
}

.miniatura {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  object-position: center;
}`,
          previewHtml: `<img class="miniatura" src="/images/picsum-1025-640x360.jpg" alt="Un gos mirant a càmera">`,
        },
        {
          title: "Enquadernar amb object-fit",
          body: `
            <p>Quan fixes una mida i la imatge té una proporció diferent, <code>object-fit</code> decideix què passa:</p>
            <ul>
              <li><code>fill</code> ➜ deforma (per defecte).</li>
              <li><code>cover</code> ➜ omple i retalla.</li>
              <li><code>contain</code> ➜ encabeix, pot deixar buits.</li>
              <li><code>none</code> ➜ mida original.</li>
            </ul>
            <p><code>object-position</code> tria quina part es conserva en retallar.</p>
          `,
          lang: "css",
          code: `.galeria {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.galeria img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: 8px;
}`,
          previewHtml: `<div class="galeria">
  <img src="/images/picsum-1015-400x400.jpg" alt="Riu de muntanya">
  <img src="/images/picsum-1043-400x400.jpg" alt="Bosc amb boira">
</div>`,
        },
        {
          title: "Llistes",
          body: `
            <p><code>list-style-type</code> canvia el marcador, <code>list-style-position</code> el col·loca dins o fora, i <code>list-style-image</code> hi posa una imatge. Per fer llistes sense marcador, <code>list-style: none</code>.</p>
            <p>En un <code>ul</code> amb marcador propi cal treure el punt i afegir-lo amb <code>::before</code>, mantenint l'element com a llista per als lectors de pantalla.</p>
          `,
          lang: "css",
          code: `ul.marcadors {
  list-style: square;
  padding-left: 1.2rem;
}

ul.neta {
  list-style: none;
  padding-left: 0;
  display: grid;
  gap: 8px;
}

ul.neta li {
  padding-left: 1.1rem;
  position: relative;
}

ul.neta li::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.6em;
  width: 6px;
  height: 6px;
  border-radius: 2px;
  background: #b85c3a;
}`,
          previewHtml: `<ul class="marcadors"><li>Element amb quadre</li><li>Segon element</li></ul>
<ul class="neta"><li>Element amb marcador propi</li><li>Segon element</li></ul>`,
        },
      ],
      exercise: {
        brief:
          "Crea una galeria de quatre imatges en graella quadrada amb <code>object-fit: cover</code> i una llista de tres elements amb marcador propi.",
        hint: "Si les imatges queden aixafades, segur que et falta <code>object-fit</code> o <code>aspect-ratio</code>.",
      },
    },
  ],
};