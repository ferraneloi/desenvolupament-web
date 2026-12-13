import { useState, useRef, useEffect } from "react";
import { Play, RotateCcw, Lightbulb, Trophy, Layers } from "lucide-react";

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

export default function InteractiveLab({
  title,
  concepts,
  challenges,
  conceptsLabel,
  challengesLabel,
}) {
  const [mode, setMode] = useState("concepts"); // "concepts" | "challenges"
  const [selectedId, setSelectedId] = useState(concepts[0].id);
  const [codeTab, setCodeTab] = useState("html"); // "html" | "css"

  const items = mode === "concepts" ? concepts : challenges;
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
    const first = nextMode === "concepts" ? concepts[0] : challenges[0];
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
          <h3 className="mt-1 font-heading text-lg font-semibold tracking-tight">{title}</h3>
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
            {conceptsLabel || `Conceptes (1–${concepts.length})`}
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
            {challengesLabel || `Reptes (1–${challenges.length})`}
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
                  <th scope="col">Ús / Estat</th>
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
            className="h-full min-h-[240px] w-full flex-1 border-0 bg-white"
          />
        </div>
      </div>
    </div>
  );
}
