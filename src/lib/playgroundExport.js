import { openPlaygroundPopup } from "./openPlayground.js";

const STORAGE_KEY = "aula-playground-projects";
const ACTIVE_KEY = "aula-playground-active";

export function slugifyName(str, maxLen = 42) {
  return (
    String(str || "exemple")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, maxLen) || "exemple"
  );
}

function wrapHtmlDoc(bodyContent, title, { cssFile, jsFile, includeBaseStyle } = {}) {
  const links = [
    cssFile ? `  <link rel="stylesheet" href="${cssFile}">` : "",
    jsFile ? `  <script src="${jsFile}" defer></script>` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const baseStyle = includeBaseStyle
    ? `  <style>
    body {
      font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
      margin: 0;
      padding: 18px;
      background: #fff;
      color: #23302b;
      line-height: 1.55;
    }
  </style>\n`
    : "";

  if (/<html\b[^>]*>/i.test(bodyContent)) {
    let doc = bodyContent;
    if (links) {
      if (/<\/head>/i.test(doc)) doc = doc.replace(/<\/head>/i, `${links}\n</head>`);
      else if (/<head\b[^>]*>/i.test(doc)) doc = doc.replace(/<head\b[^>]*>/i, `$&\n${links}`);
      else doc = `${links}\n${doc}`;
    }
    return doc;
  }

  return `<!DOCTYPE html>
<html lang="ca">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
${baseStyle}${links ? links + "\n" : ""}</head>
<body>
${bodyContent}
</body>
</html>`;
}

function splitCssDeclarations(body) {
  const decls = [];
  let cur = "";
  let quote = null;
  let parens = 0;
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (quote) {
      cur += ch;
      if (ch === quote && body[i - 1] !== "\\") quote = null;
    } else if (ch === "'" || ch === '"') {
      quote = ch;
      cur += ch;
    } else if (ch === "(") {
      parens++;
      cur += ch;
    } else if (ch === ")") {
      parens = Math.max(0, parens - 1);
      cur += ch;
    } else if (ch === ";" && parens === 0) {
      const trimmed = cur.trim();
      if (trimmed) decls.push(trimmed + ";");
      cur = "";
    } else {
      cur += ch;
    }
  }
  const rest = cur.trim();
  if (rest) decls.push(rest.endsWith(";") ? rest : rest + ";");
  return decls;
}

function formatCssForPlayground(css) {
  return (css || "")
    .trim()
    .split("\n")
    .map((line) => {
      const match = line.match(/^(\s*)([^{}/]+?)\s*\{([^{}]+)\}\s*(\/\*.*\*\/)?\s*$/);
      if (!match) return line;
      const [, indent, selector, body, trailingComment] = match;
      if (selector.trim().startsWith("/*")) return line;
      const decls = splitCssDeclarations(body);
      if (decls.length <= 1 && !body.includes(";")) return line;
      if (decls.length === 0) return line;
      const innerIndent = indent + "  ";
      const commentSuffix = trailingComment ? ` ${trailingComment}` : "";
      return `${indent}${selector.trim()} {${commentSuffix}\n${decls
        .map((d) => `${innerIndent}${d}`)
        .join("\n")}\n${indent}}`;
    })
    .join("\n");
}

export function buildExampleFiles({
  code,
  lang = "html",
  previewHtml,
  cssCode,
  slugBase,
  title,
  folder = "",
}) {
  const prefix = folder ? `${folder}/` : "";
  const htmlName = `${slugBase}.html`;
  const cssName = `${slugBase}.css`;
  const jsName = `${slugBase}.js`;

  const files = {};
  const tabs = [];

  if (lang === "css") {
    const htmlContent = wrapHtmlDoc(previewHtml || `<div class="exemple">Exemple CSS</div>`, title, {
      cssFile: cssName,
      includeBaseStyle: true,
    });
    const htmlPath = `${prefix}${htmlName}`;
    const cssPath = `${prefix}${cssName}`;
    files[htmlPath] = { name: htmlName, path: htmlPath, language: "html", content: htmlContent };
    files[cssPath] = { name: cssName, path: cssPath, language: "css", content: formatCssForPlayground(code) };
    tabs.push(htmlPath, cssPath);
  } else if (lang === "js") {
    const htmlContent = wrapHtmlDoc(
      `  <h1>${title}</h1>\n  <p>Obre la consola del Playground a sota per veure els resultats de <code>console.log()</code>.</p>`,
      title,
      { jsFile: jsName, includeBaseStyle: true }
    );
    const htmlPath = `${prefix}${htmlName}`;
    const jsPath = `${prefix}${jsName}`;
    files[htmlPath] = { name: htmlName, path: htmlPath, language: "html", content: htmlContent };
    files[jsPath] = { name: jsName, path: jsPath, language: "javascript", content: (code || "").trim() };
    tabs.push(jsPath, htmlPath);
  } else {
    const hasCss = Boolean(cssCode);
    const htmlContent = wrapHtmlDoc((code || "").trim(), title, {
      cssFile: hasCss ? cssName : undefined,
    });
    const htmlPath = `${prefix}${htmlName}`;
    files[htmlPath] = { name: htmlName, path: htmlPath, language: "html", content: htmlContent };
    tabs.push(htmlPath);
    if (hasCss) {
      const cssPath = `${prefix}${cssName}`;
      files[cssPath] = { name: cssName, path: cssPath, language: "css", content: formatCssForPlayground(cssCode) };
      tabs.push(cssPath);
    }
  }

  return { files, tabs };
}

function saveAndOpenProject(project) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const existing = raw ? JSON.parse(raw) : [];
    const idx = existing.findIndex((p) => p.id === project.id);
    const next = idx >= 0
      ? existing.map((p) => (p.id === project.id ? project : p))
      : [...existing, project];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    localStorage.setItem(ACTIVE_KEY, project.id);
  } catch {}

  openPlaygroundPopup("/playground");
}

export function openSectionInPlayground({
  code,
  lang = "html",
  title,
  previewHtml,
  cssCode,
  sectionRef,
  sectionTitle,
}) {
  const rawLabel = [sectionRef, sectionTitle || title].filter(Boolean).join(" ").trim() || "exemple";
  const slugBase = slugifyName(rawLabel);
  const projectName = sectionRef && sectionTitle
    ? `${sectionRef} · ${sectionTitle}`
    : sectionTitle || title || "Exemple del curs";
  const projectId = `exemple-${slugBase}`;

  const { files, tabs } = buildExampleFiles({
    code,
    lang,
    previewHtml,
    cssCode,
    slugBase,
    title: projectName,
  });

  saveAndOpenProject({
    id: projectId,
    name: projectName,
    files,
    activeFile: tabs[0] || null,
    openTabs: tabs,
    folders: [],
  });
}

export function openChapterInPlayground(chapter) {
  const sectionsWithCode = (chapter.sections || [])
    .map((section, idx) => ({ section, idx }))
    .filter(({ section }) => Boolean(section.code));

  if (sectionsWithCode.length === 0) return;

  const files = {};
  const folders = [];
  const openTabs = [];

  for (const { section, idx } of sectionsWithCode) {
    const numLabel = `${chapter.number}-${idx + 1}`;
    const folderSlug = `${numLabel}-${slugifyName(section.title, 28)}`;
    const fileSlug = `${numLabel}-${slugifyName(section.title, 32)}`;
    const title = `${chapter.number}.${idx + 1} · ${section.title}`;

    folders.push(folderSlug);

    const built = buildExampleFiles({
      code: section.code,
      lang: section.lang || "html",
      previewHtml: section.previewHtml,
      cssCode: section.cssCode,
      slugBase: fileSlug,
      title,
      folder: folderSlug,
    });

    Object.assign(files, built.files);
    if (built.tabs[0] && openTabs.length < 6) {
      openTabs.push(built.tabs[0]);
    }
  }

  const projectName = `Capítol ${chapter.number} · ${chapter.title}`;
  const projectId = `capitol-${chapter.slug}`;

  saveAndOpenProject({
    id: projectId,
    name: projectName,
    files,
    activeFile: openTabs[0] || Object.keys(files)[0] || null,
    openTabs,
    folders,
  });
}
