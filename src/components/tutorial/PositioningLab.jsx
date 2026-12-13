import { useState, useRef, useEffect } from "react";
import { Play, RotateCcw, Lightbulb, Trophy, Layers } from "lucide-react";

const CONCEPTS = [
  {
    id: "flux",
    label: "0. Flux normal",
    title: "0. Flux normal",
    desc: "Com es col·loquen els elements si no diem res: els blocs un sota l'altre i els elements en línia com si fossin paraules en un text.",
    mental: "Imagina una cua per entrar al cinema: tothom respecta l'ordre d'arribada i ningú se solapa.",
    props: [],
    html: `<div class="b">Bloc 1</div>\n<div class="b">Bloc 2</div>\n<span>Inline A</span> <span>Inline B</span>`,
    css: `.b {\n  background: #b85c3a;\n  color: #fff;\n  margin: 6px 0;\n  padding: 10px;\n  border-radius: 6px;\n}\n\nspan {\n  background: #1f7a5c;\n  color: #fff;\n  padding: 4px 8px;\n  border-radius: 4px;\n}`,
  },
  {
    id: "static",
    label: "1. static",
    title: "1. position: static",
    desc: "És l'estat natural per defecte. L'element ignora qualsevol intent de moure'l amb coordenades.",
    mental: "Encara que escriguis top: 100px o left: 100px, un element static no es mourà ni un píxel.",
    props: [
      { name: "top / left / right / bottom", ok: false, label: "No funciona", detail: "Ignora aquestes propietats completament." },
      { name: "z-index", ok: false, label: "No funciona", detail: "L'ordre el determina només l'HTML." },
    ],
    html: `<div class="box">Sóc static (no em moc amb top/left)</div>`,
    css: `.box {\n  position: static;\n  top: 100px;\n  left: 100px;\n  background: #b85c3a;\n  color: #fff;\n  padding: 16px;\n  border-radius: 8px;\n}`,
  },
  {
    id: "relative",
    label: "2. relative",
    title: "2. position: relative",
    desc: "L'element es mou respecte a on estaria normalment, però manté el seu buit original dins del flux.",
    mental: "És com fer un pas endavant o al costat respecte a la teva cadira: ningú altre pot ocupar la teva cadira.",
    props: [
      { name: "top / left / right / bottom", ok: true, label: "Funciona", detail: "Es mou respecte al seu punt d'origen." },
      { name: "z-index", ok: true, label: "Funciona", detail: "Permet solapar-se amb elements static." },
    ],
    html: `<div class="item">Fix</div>\n<div class="item mogut">Relative (top: 16px, left: 20px)</div>\n<div class="item">Fix</div>`,
    css: `.item {\n  background: #ece7dc;\n  margin: 6px 0;\n  padding: 10px 12px;\n  border-radius: 6px;\n}\n\n.mogut {\n  position: relative;\n  top: 16px;\n  left: 20px;\n  background: #1f7a5c;\n  color: #fff;\n}`,
  },
  {
    id: "absolute",
    label: "3. absolute",
    title: "3. position: absolute",
    desc: "L'element surt del flux (no ocupa espai) i busca el seu ancestre posicionat més proper per ubicar-se.",
    mental: "Surt de la fila i s'enganxa a una cantonada del seu pare (si el pare té position: relative). Si cap pare està posicionat, pren la finestra.",
    props: [
      { name: "top / left / right / bottom", ok: true, label: "Funciona", detail: "Es posiciona respecte a les vores del pare posicionat." },
      { name: "z-index", ok: true, label: "Funciona", detail: "Ideal per a insígnies, icones o textos sobre imatges." },
    ],
    html: `<div class="pare">\n  Pare (relative)\n  <div class="fill">Absolute</div>\n</div>`,
    css: `.pare {\n  position: relative;\n  height: 120px;\n  background: #f0ece2;\n  border: 1px solid #d9d3c8;\n  border-radius: 10px;\n  padding: 12px;\n}\n\n.fill {\n  position: absolute;\n  top: 10px;\n  right: 10px;\n  background: #b85c3a;\n  color: #fff;\n  padding: 6px 10px;\n  border-radius: 6px;\n  font-size: 13px;\n}`,
  },
  {
    id: "fixed",
    label: "4. fixed",
    title: "4. position: fixed",
    desc: "L'element queda clavat a la finestra visual (viewport) i no es mou encara que facis scroll.",
    mental: "És una etiqueta enganxada al vidre de la pantalla: el document passa per darrere.",
    props: [
      { name: "top / left / right / bottom", ok: true, label: "Funciona", detail: "Es mou respecte a la finestra visual (viewport)." },
      { name: "z-index", ok: true, label: "Funciona", detail: "Es manté per sobre de la resta del contingut." },
    ],
    html: `<div class="fix">Fixed</div>\n<div style="height: 500px; padding-top: 12px;">Fes scroll avall per comprovar que el botó no es mou...</div>`,
    css: `.fix {\n  position: fixed;\n  top: 12px;\n  right: 12px;\n  background: #1f7a5c;\n  color: #fff;\n  padding: 8px 14px;\n  border-radius: 999px;\n  font-weight: 600;\n}`,
  },
  {
    id: "sticky",
    label: "5. sticky",
    title: "5. position: sticky",
    desc: "Un híbrid intel·ligent: flueix normalment fins que arriba al llindar indicat en fer scroll, i llavors s'hi enganxa dins del seu contenidor.",
    mental: "Camina amb el text fins que toca el sostre de la caixa i s'hi agafa fins que la caixa s'acaba.",
    props: [
      { name: "top / left / right / bottom", ok: true, label: "Necessària", detail: "Cal indicar a quina distància s'ha d'aturar (ex. top: 0)." },
      { name: "z-index", ok: true, label: "Funciona", detail: "Evita que el contingut que passa per sota el tapi." },
    ],
    html: `<div class="scroll">\n  <div class="enganxat">Sóc Sticky (top: 0)</div>\n  <p style="height: 360px; padding: 12px;">Fes scroll dins d'aquesta caixa...</p>\n</div>`,
    css: `.scroll {\n  height: 150px;\n  overflow-y: auto;\n  border: 1px solid #d9d3c8;\n  border-radius: 8px;\n}\n\n.enganxat {\n  position: sticky;\n  top: 0;\n  background: #fdf2d0;\n  border-bottom: 1px solid #d9d3c8;\n  padding: 8px 12px;\n  font-weight: 600;\n}`,
  },
  {
    id: "zindex",
    label: "6. z-index",
    title: "6. z-index",
    desc: "Controla quins elements estan més a prop de l'usuari quan se solapen en l'eix de profunditat.",
    mental: "No serveix de res posar z-index: 9999 si l'element té position: static.",
    props: [
      { name: "z-index (nombre enter)", ok: true, label: "Funciona", detail: "Només té efecte en elements posicionats (o fills flex/grid)." },
    ],
    html: `<div class="box r">1 (z-index: 10)</div>\n<div class="box b">2 (z-index: 5)</div>`,
    css: `.box {\n  width: 110px;\n  height: 90px;\n  position: absolute;\n  color: #fff;\n  padding: 8px;\n  border-radius: 8px;\n  font-weight: 600;\n}\n\n.r { background: #b85c3a; z-index: 10; top: 18px; left: 18px; }\n.b { background: #1f7a5c; z-index: 5; top: 48px; left: 52px; }`,
  },
];

const CHALLENGES = [
  {
    id: "r1",
    label: "1. Centrat absolut",
    title: "Repte 1: Centrat absolut",
    prompt: "Centra el punt vermell exactament al mig de la caixa fosca utilitzant position: absolute.",
    html: `<div class="card">\n  <div class="dot"></div>\n</div>`,
    css: `.card {\n  width: 160px;\n  height: 110px;\n  background: #23302b;\n  border-radius: 10px;\n  position: relative;\n}\n\n.dot {\n  width: 22px;\n  height: 22px;\n  background: #e63946;\n  border-radius: 50%;\n  /* Resol-ho aquí */\n}`,
    solution: `.card {\n  width: 160px;\n  height: 110px;\n  background: #23302b;\n  border-radius: 10px;\n  position: relative;\n}\n\n.dot {\n  width: 22px;\n  height: 22px;\n  background: #e63946;\n  border-radius: 50%;\n  position: absolute;\n  top: 50%;\n  left: 50%;\n  transform: translate(-50%, -50%);\n}`,
  },
  {
    id: "r2",
    label: "2. Botó de xat",
    title: "Repte 2: El botó de xat",
    prompt: "Fixa el botó verd a la cantonada inferior dreta de la finestra perquè no es mogui en fer scroll.",
    html: `<div class="chat">Xat</div>\n<div style="height: 500px;">Fes scroll avall...</div>`,
    css: `.chat {\n  background: #1f7a5c;\n  color: #fff;\n  padding: 10px 18px;\n  border-radius: 999px;\n  font-weight: 600;\n  display: inline-block;\n  /* Fixa'l aquí */\n}`,
    solution: `.chat {\n  background: #1f7a5c;\n  color: #fff;\n  padding: 10px 18px;\n  border-radius: 999px;\n  font-weight: 600;\n  position: fixed;\n  bottom: 16px;\n  right: 16px;\n}`,
  },
  {
    id: "r3",
    label: "3. Títol sobre imatge",
    title: "Repte 3: Títol sobre imatge",
    prompt: "Col·loca el text blanc a la part inferior del requadre amb un fons semitransparent.",
    html: `<div class="pic">\n  <div class="txt">Projecte Alpha</div>\n</div>`,
    css: `.pic {\n  width: 220px;\n  height: 140px;\n  background: #23302b;\n  border-radius: 10px;\n  overflow: hidden;\n  position: relative;\n}\n\n.txt {\n  color: #fff;\n  background: rgba(0, 0, 0, 0.55);\n  width: 100%;\n  padding: 8px;\n  text-align: center;\n  /* Posa'l a baix de tot */\n}`,
    solution: `.pic {\n  width: 220px;\n  height: 140px;\n  background: #23302b;\n  border-radius: 10px;\n  overflow: hidden;\n  position: relative;\n}\n\n.txt {\n  color: #fff;\n  background: rgba(0, 0, 0, 0.55);\n  width: 100%;\n  padding: 8px;\n  text-align: center;\n  position: absolute;\n  bottom: 0;\n  left: 0;\n}`,
  },
  {
    id: "r4",
    label: "4. Capa intermèdia",
    title: "Repte 4: La capa intermèdia",
    prompt: "Fes que la caixa terracota (A) passi per davant de la verda (B) modificant z-index.",
    html: `<div class="box a">A</div>\n<div class="box b">B</div>`,
    css: `.box {\n  width: 100px;\n  height: 100px;\n  position: absolute;\n  color: #fff;\n  padding: 10px;\n  border-radius: 8px;\n  font-weight: 700;\n}\n\n.a { background: #b85c3a; top: 15px; left: 15px; z-index: 1; }\n.b { background: #1f7a5c; top: 45px; left: 45px; z-index: 5; }`,
    solution: `.box {\n  width: 100px;\n  height: 100px;\n  position: absolute;\n  color: #fff;\n  padding: 10px;\n  border-radius: 8px;\n  font-weight: 700;\n}\n\n.a { background: #b85c3a; top: 15px; left: 15px; z-index: 10; }\n.b { background: #1f7a5c; top: 45px; left: 45px; z-index: 5; }`,
  },
  {
    id: "r5",
    label: "5. Barra Sticky",
    title: "Repte 5: Barra de progrés Sticky",
    prompt: "Fes que la barra groga es quedi enganxada a la part superior de la caixa mentre fas scroll.",
    html: `<div class="container">\n  <div class="bar">90% Completat</div>\n  <p style="height: 400px; padding: 10px;">Molt de text per fer scroll...</p>\n</div>`,
    css: `.container {\n  height: 140px;\n  overflow-y: auto;\n  border: 1px solid #d9d3c8;\n  border-radius: 8px;\n}\n\n.bar {\n  background: #fdf2d0;\n  color: #23302b;\n  padding: 6px 10px;\n  font-weight: 600;\n  border-bottom: 1px solid #e5d8b0;\n  /* Fes-me sticky */\n}`,
    solution: `.container {\n  height: 140px;\n  overflow-y: auto;\n  border: 1px solid #d9d3c8;\n  border-radius: 8px;\n}\n\n.bar {\n  background: #fdf2d0;\n  color: #23302b;\n  padding: 6px 10px;\n  font-weight: 600;\n  border-bottom: 1px solid #e5d8b0;\n  position: sticky;\n  top: 0;\n  z-index: 2;\n}`,
  },
  {
    id: "r6",
    label: "6. Badge notificació",
    title: "Repte 6: El badge de notificació",
    prompt: "Col·loca el cercle a la cantonada superior dreta de la caixa, sobresortint una mica per fora (offset negatiu).",
    html: `<div class="box">\n  Missatges\n  <div class="badge">3</div>\n</div>`,
    css: `.box {\n  width: 130px;\n  height: 56px;\n  background: #f0ece2;\n  border-radius: 10px;\n  margin: 16px;\n  position: relative;\n  display: grid;\n  place-items: center;\n  font-weight: 600;\n}\n\n.badge {\n  width: 24px;\n  height: 24px;\n  background: #b85c3a;\n  color: #fff;\n  border-radius: 50%;\n  display: grid;\n  place-items: center;\n  font-size: 12px;\n  /* Resol-ho aquí */\n}`,
    solution: `.box {\n  width: 130px;\n  height: 56px;\n  background: #f0ece2;\n  border-radius: 10px;\n  margin: 16px;\n  position: relative;\n  display: grid;\n  place-items: center;\n  font-weight: 600;\n}\n\n.badge {\n  width: 24px;\n  height: 24px;\n  background: #b85c3a;\n  color: #fff;\n  border-radius: 50%;\n  display: grid;\n  place-items: center;\n  font-size: 12px;\n  position: absolute;\n  top: -8px;\n  right: -8px;\n}`,
  },
  {
    id: "r7",
    label: "7. Tooltip flotant",
    title: "Repte 7: Tooltip flotant",
    prompt: "Fes que la caixa fosca aparegui centrada just a sobre del botó utilitzant position: absolute.",
    html: `<div class="wrapper">\n  <button>Posa el ratolí</button>\n  <div class="tip">Sóc un tooltip!</div>\n</div>`,
    css: `.wrapper {\n  position: relative;\n  display: inline-block;\n  margin-top: 52px;\n  margin-left: 30px;\n}\n\nbutton {\n  padding: 8px 14px;\n  border-radius: 8px;\n  border: 1px solid #d9d3c8;\n  background: #f8f5ef;\n}\n\n.tip {\n  background: #23302b;\n  color: #fff;\n  padding: 5px 10px;\n  border-radius: 6px;\n  font-size: 12px;\n  /* Posa'l a sobre del botó */\n}`,
    solution: `.wrapper {\n  position: relative;\n  display: inline-block;\n  margin-top: 52px;\n  margin-left: 30px;\n}\n\nbutton {\n  padding: 8px 14px;\n  border-radius: 8px;\n  border: 1px solid #d9d3c8;\n  background: #f8f5ef;\n}\n\n.tip {\n  background: #23302b;\n  color: #fff;\n  padding: 5px 10px;\n  border-radius: 6px;\n  font-size: 12px;\n  position: absolute;\n  bottom: 115%;\n  left: 50%;\n  transform: translateX(-50%);\n  white-space: nowrap;\n}`,
  },
];

function buildSrcDoc(html, css) {
  return `<!DOCTYPE html>
<html lang="ca">
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 16px;
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    background: #ffffff;
    color: #23302b;
    font-size: 14px;
    line-height: 1.5;
  }
  ${css}
</style>
</head>
<body>${html}</body>
</html>`;
}

export default function PositioningLab() {
  const [mode, setMode] = useState("concepts"); // "concepts" | "challenges"
  const [selectedId, setSelectedId] = useState(CONCEPTS[0].id);
  const [codeTab, setCodeTab] = useState("css"); // "html" | "css"

  const items = mode === "concepts" ? CONCEPTS : CHALLENGES;
  const activeItem = items.find((item) => item.id === selectedId) || items[0];

  const [htmlValue, setHtmlValue] = useState(activeItem.html);
  const [cssValue, setCssValue] = useState(activeItem.css);
  const [previewDoc, setPreviewDoc] = useState(() => buildSrcDoc(activeItem.html, activeItem.css));
  const textareaRef = useRef(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(240, el.scrollHeight)}px`;
  }, [codeTab, htmlValue, cssValue, selectedId, mode]);

  function selectMode(nextMode) {
    setMode(nextMode);
    const first = nextMode === "concepts" ? CONCEPTS[0] : CHALLENGES[0];
    setSelectedId(first.id);
    setHtmlValue(first.html);
    setCssValue(first.css);
    setPreviewDoc(buildSrcDoc(first.html, first.css));
    setCodeTab(nextMode === "challenges" ? "css" : "html");
  }

  function selectItem(item) {
    setSelectedId(item.id);
    setHtmlValue(item.html);
    setCssValue(item.css);
    setPreviewDoc(buildSrcDoc(item.html, item.css));
  }

  function runPreview() {
    setPreviewDoc(buildSrcDoc(htmlValue, cssValue));
  }

  function showSolution() {
    if (!activeItem.solution) return;
    setCssValue(activeItem.solution);
    setCodeTab("css");
    setPreviewDoc(buildSrcDoc(htmlValue, activeItem.solution));
  }

  function resetItem() {
    setHtmlValue(activeItem.html);
    setCssValue(activeItem.css);
    setPreviewDoc(buildSrcDoc(activeItem.html, activeItem.css));
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      {/* Capçalera i selector de mode */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <p className="eyebrow">Laboratori interactiu</p>
          <h3 className="mt-1 font-heading text-lg font-semibold tracking-tight">
            Experimenta i resol reptes de posicionament
          </h3>
        </div>

        <div className="inline-flex rounded-xl border border-border bg-secondary p-1 text-xs font-medium">
          <button
            type="button"
            onClick={() => selectMode("concepts")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors ${
              mode === "concepts"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-foreground/75 hover:text-foreground"
            }`}
          >
            <Layers size={13} />
            Conceptes (0–6)
          </button>
          <button
            type="button"
            onClick={() => selectMode("challenges")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors ${
              mode === "challenges"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-foreground/75 hover:text-foreground"
            }`}
          >
            <Trophy size={13} />
            Reptes (1–7)
          </button>
        </div>
      </div>

      {/* Selector de concepte o repte */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {items.map((item) => {
          const isActive = item.id === activeItem.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectItem(item)}
              className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors ${
                isActive
                  ? "border-primary bg-primary/10 font-semibold text-primary"
                  : "border-border bg-background text-foreground/75 hover:bg-secondary hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Descripció / Enunciat + Model mental + Taula */}
      <div className="mt-5 space-y-3">
        <h4 className="font-heading text-base font-semibold text-foreground">{activeItem.title}</h4>
        <p className="text-sm leading-relaxed text-foreground/85">
          {mode === "concepts" ? activeItem.desc : activeItem.prompt}
        </p>

        {activeItem.mental ? (
          <aside className="note-card text-sm">
            <strong>Model mental:</strong> {activeItem.mental}
          </aside>
        ) : null}

        {activeItem.props && activeItem.props.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-border bg-background">
            <table className="ref-table text-xs">
              <thead>
                <tr>
                  <th scope="col">Propietat</th>
                  <th scope="col">Estat</th>
                  <th scope="col">Comportament</th>
                </tr>
              </thead>
              <tbody>
                {activeItem.props.map((p) => (
                  <tr key={p.name}>
                    <td className="font-mono font-medium">{p.name}</td>
                    <td className={p.ok ? "font-semibold text-accent" : "font-semibold text-destructive"}>
                      {p.label}
                    </td>
                    <td className="text-foreground/80">{p.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      {/* Editors + Vista prèvia */}
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        {/* Editor fosc estil code-card */}
        <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-[#21262b]">
          <div className="flex items-center justify-between border-b border-[#2f363b] bg-[#1a1f23] px-3 py-2">
            <div className="code-tabs" role="tablist" aria-label="Editor de codi">
              <button
                type="button"
                role="tab"
                aria-selected={codeTab === "html"}
                className={`code-tab ${codeTab === "html" ? "is-active" : ""}`}
                onClick={() => setCodeTab("html")}
              >
                HTML
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={codeTab === "css"}
                className={`code-tab ${codeTab === "css" ? "is-active" : ""}`}
                onClick={() => setCodeTab("css")}
              >
                CSS
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {mode === "challenges" && activeItem.solution ? (
                <button
                  type="button"
                  onClick={showSolution}
                  className="code-btn"
                  title="Mostra la solució"
                >
                  <Lightbulb size={12} />
                  <span>Solució</span>
                </button>
              ) : null}
              <button
                type="button"
                onClick={resetItem}
                className="code-btn"
                title="Reinicia el codi"
              >
                <RotateCcw size={12} />
                <span>Reinicia</span>
              </button>
              <button
                type="button"
                onClick={runPreview}
                className="inline-flex h-[26px] items-center gap-1 rounded-md bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
                title="Executa els canvis"
              >
                <Play size={11} />
                <span>Executa</span>
              </button>
            </div>
          </div>

          <textarea
            ref={textareaRef}
            aria-label={codeTab === "html" ? "Codi HTML" : "Codi CSS"}
            value={codeTab === "html" ? htmlValue : cssValue}
            onChange={(e) => {
              if (codeTab === "html") setHtmlValue(e.target.value);
              else setCssValue(e.target.value);
            }}
            spellCheck={false}
            className="min-h-[240px] w-full resize-none overflow-hidden bg-transparent p-3.5 font-mono text-[12.5px] leading-relaxed text-[#e6e2da] outline-none"
          />
        </div>

        {/* Vista navegador */}
        <div className="flex min-h-[260px] flex-col overflow-hidden rounded-xl border border-border bg-white">
          <div className="flex items-center justify-between border-b border-[#2f363b] bg-[#1a1f23] px-3 py-2 text-[11px] font-mono uppercase tracking-wider text-[#9aa3a0]">
            <span>Vista navegador</span>
            <span className="text-[10px] text-[#9dd0b5]">interactiu</span>
          </div>
          <iframe
            title={`Vista prèvia de ${activeItem.title}`}
            srcDoc={previewDoc}
            sandbox="allow-scripts"
            className="h-full min-h-[220px] w-full flex-1 border-0 bg-white"
          />
        </div>
      </div>
    </div>
  );
}
