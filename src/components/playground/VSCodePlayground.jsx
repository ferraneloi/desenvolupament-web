import { useState, useEffect, useRef, useCallback } from "react";
import Editor from "@monaco-editor/react";
import {
  Play, RotateCcw, Download, Plus, Trash2, FileText, FileCode,
  ChevronRight, ChevronDown, Maximize2, Minimize2,
  RefreshCw, X, PanelLeftClose, PanelLeftOpen, Moon, Sun,
  FolderPlus, Upload, Code, Columns2, Eye, Music,
  Palette, CopyX, FolderX
} from "lucide-react";
import JSZip from "jszip";

// ─── Constants ────────────────────────────────────────────────
const STORAGE_KEY = "aula-playground-projects";
const ACTIVE_KEY  = "aula-playground-active";
const UI_THEME_KEY = "aula-playground-ui-theme";

// ─── UI Themes ────────────────────────────────────────────────
// Only affect the chrome (top bar, sidebar, tabs, status bar).
// Monaco editor and preview iframe are intentionally untouched.
const THEMES = {
  dark: {
    label: "VS Code",
    // main surfaces
    bg:          "#1a1f23",
    bgSecondary: "#21262b",
    bgInput:     "#2c3339",
    bgConsole:   "#0d1117",
    bgDropdown:  "#1e2529",
    // borders
    border:      "#2f363b",
    // text
    text:        "#c9d1cd",
    textMuted:   "#9aa3a0",
    textAccent:  "#9dd0b5",
    // interactive
    hover:       "rgba(255,255,255,0.08)",
    activeFile:  "#2c3339",
    activeTab:   "#1e1e1e",
    activeText:  "#ffffff",
    // tab active border indicator
    tabBorder:   "#b85c3a",
    // drop zone
    dropBorder:  "#2f363b",
    dropText:    "#64748b",
  },
  web: {
    label: "Web",
    // main surfaces — warm cream matching the site's --background / --secondary
    bg:          "#f0ece2",
    bgSecondary: "#f8f5ef",
    bgInput:     "#e6e1d5",
    bgConsole:   "#ede9de",
    bgDropdown:  "#ece7dc",
    // borders — near --border hsl(40 25% 86%)
    border:      "#d9d3c8",
    // text — matches --foreground / --muted-foreground
    text:        "#222d26",
    textMuted:   "#7a7064",
    textAccent:  "#1f7a52",   // --accent (forest green)
    // interactive
    hover:       "rgba(0,0,0,0.05)",
    activeFile:  "#e0d9cc",
    activeTab:   "#ffffff",
    activeText:  "#222d26",
    // tab active border indicator
    tabBorder:   "#b85c3a",   // same primary (terracotta)
    // drop zone
    dropBorder:  "#d9d3c8",
    dropText:    "#9a9289",
  },
};

const DEFAULT_FILES = {
  "index.html": {
    name: "index.html",
    path: "index.html",
    language: "html",
    content: `<!DOCTYPE html>
<html lang="ca">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="styles.css">
  <script src="script.js" defer><\/script>
  <title>El meu projecte</title>
</head>
<body>
  <h1>Hola, món!</h1>
  <p>Edita els fitxers i mira el resultat a la dreta.</p>
  <button id="boto">Prem-me</button>
</body>
</html>`,
  },
  "styles.css": {
    name: "styles.css",
    path: "styles.css",
    language: "css",
    content: `body {
  font-family: Arial, sans-serif;
  padding: 30px;
  color: #23302b;
}

h1 {
  color: royalblue;
}

button {
  margin-top: 16px;
  padding: 8px 18px;
  background: royalblue;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 15px;
}

button:hover {
  background: #1a5bbf;
}`,
  },
  "script.js": {
    name: "script.js",
    path: "script.js",
    language: "javascript",
    content: `const boto = document.querySelector('#boto');

boto.addEventListener('click', () => {
  alert('Hola des de JavaScript!');
});`,
  },
};

const DEFAULT_PROJECT = {
  id: "default",
  name: "El meu projecte",
  files: DEFAULT_FILES,
  activeFile: "index.html",
  openTabs: ["index.html", "styles.css", "script.js"],
  folders: [],
};

// ─── Helpers ──────────────────────────────────────────────────
// Icones pròpies per a l'explorador de fitxers (SVG de 16×16).
// Cada tipus té una forma i un color reconeixibles d'un cop d'ull.
const ICON_FONT = "ui-sans-serif, system-ui, sans-serif";

function IconSvg({ children, title }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" className="shrink-0" aria-hidden="true" focusable="false">
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

// Full de paper amb la cantonada doblegada i una etiqueta de color a sota
function DocIcon({ color, label, labelColor = "#fff", textSize = 5 }) {
  return (
    <IconSvg>
      <path d="M3.5 1.5h6l3 3v10h-9z" fill="#e8edf2" stroke="#9aa6b2" strokeWidth="0.8" strokeLinejoin="round" />
      <path d="M9.5 1.5v3h3" fill="#cfd7df" stroke="#9aa6b2" strokeWidth="0.8" strokeLinejoin="round" />
      <rect x="1" y="8.5" width="12" height="6.5" rx="1.6" fill={color} />
      <text x="7" y="13.4" textAnchor="middle" fontSize={textSize} fontWeight="800" fill={labelColor} fontFamily={ICON_FONT}>{label}</text>
    </IconSvg>
  );
}

const FILE_ICONS = {
  html: () => (
    <IconSvg>
      <rect x="1" y="1" width="14" height="14" rx="3" fill="#e8692c" />
      <path d="M6 5 3.5 8 6 11M10 5l2.5 3-2.5 3" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </IconSvg>
  ),
  css: () => (
    <IconSvg>
      <rect x="1" y="1" width="14" height="14" rx="3" fill="#3b82f6" />
      <path d="M6.6 4 5.6 12M10.4 4l-1 8M4.2 6.6h7.8M3.8 9.4h7.8" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
    </IconSvg>
  ),
  js: () => (
    <IconSvg>
      <rect x="1" y="1" width="14" height="14" rx="3" fill="#f0c419" />
      <text x="8.2" y="12.2" textAnchor="middle" fontSize="7" fontWeight="800" fill="#2b2b2b" fontFamily={ICON_FONT}>JS</text>
    </IconSvg>
  ),
  json: () => (
    <IconSvg>
      <rect x="1" y="1" width="14" height="14" rx="3" fill="#2f9e6f" />
      <path d="M6 3.8c-1.3 0-1.4.7-1.4 1.6v1c0 .8-.4 1.3-1.2 1.6.8.3 1.2.8 1.2 1.6v1c0 .9.1 1.6 1.4 1.6M10 3.8c1.3 0 1.4.7 1.4 1.6v1c0 .8.4 1.3 1.2 1.6-.8.3-1.2.8-1.2 1.6v1c0 .9-.1 1.6-1.4 1.6" fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" />
    </IconSvg>
  ),
  image: () => (
    <IconSvg>
      <rect x="1" y="2" width="14" height="12" rx="2.5" fill="#14b8a6" />
      <circle cx="5.2" cy="5.8" r="1.5" fill="#fef3c7" />
      <path d="M1.8 12.6 6 8.4l2.6 2.6 2-2 3.6 3.6" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round" />
    </IconSvg>
  ),
  svg: () => (
    <IconSvg>
      <rect x="1" y="1" width="14" height="14" rx="3" fill="#f59e0b" />
      <circle cx="4.5" cy="11.5" r="1.4" fill="#fff" />
      <circle cx="11.5" cy="4.5" r="1.4" fill="#fff" />
      <path d="M4.5 11.5C5 7 8 5 11.5 4.5" fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" />
    </IconSvg>
  ),
  audio: () => (
    <IconSvg>
      <rect x="1" y="1" width="14" height="14" rx="3" fill="#8b5cf6" />
      <path d="M6.5 11V4.6l5-1.2V10" fill="none" stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" />
      <circle cx="5.2" cy="11.2" r="1.5" fill="#fff" />
      <circle cx="10.2" cy="10.2" r="1.5" fill="#fff" />
    </IconSvg>
  ),
  video: () => (
    <IconSvg>
      <rect x="1" y="2.5" width="14" height="11" rx="2.5" fill="#ec4899" />
      <path d="M6.5 5.5v5l4.2-2.5z" fill="#fff" />
    </IconSvg>
  ),
  font: () => <DocIcon color="#dc2626" label="Aa" textSize={5.2} />,
  md: () => <DocIcon color="#475569" label="MD" />,
  txt: () => <DocIcon color="#64748b" label="TXT" textSize={4.2} />,
  pdf: () => <DocIcon color="#dc2626" label="PDF" textSize={4.2} />,
  other: () => (
    <IconSvg>
      <path d="M3.5 1.5h6l3 3v10h-9z" fill="#e8edf2" stroke="#9aa6b2" strokeWidth="0.8" strokeLinejoin="round" />
      <path d="M9.5 1.5v3h3" fill="#cfd7df" stroke="#9aa6b2" strokeWidth="0.8" strokeLinejoin="round" />
      <path d="M5.5 8h5M5.5 10h5M5.5 12h3" stroke="#9aa6b2" strokeWidth="0.9" strokeLinecap="round" />
    </IconSvg>
  ),
};

function fileKind(name) {
  const ext = name.toLowerCase().split(".").pop();
  if (ext === "html" || ext === "htm") return "html";
  if (ext === "css") return "css";
  if (["js", "mjs", "cjs", "jsx", "ts", "tsx"].includes(ext)) return "js";
  if (ext === "json") return "json";
  if (ext === "svg") return "svg";
  if (["png", "jpg", "jpeg", "gif", "webp", "ico", "bmp", "avif"].includes(ext)) return "image";
  if (["mp3", "wav", "ogg", "m4a", "aac", "flac"].includes(ext)) return "audio";
  if (["mp4", "webm", "mov", "m4v"].includes(ext)) return "video";
  if (["woff", "woff2", "ttf", "otf"].includes(ext)) return "font";
  if (ext === "md") return "md";
  if (ext === "txt") return "txt";
  if (ext === "pdf") return "pdf";
  return "other";
}

function getFileIcon(name) {
  const Icon = FILE_ICONS[fileKind(name)];
  return <Icon />;
}

// Carpetes: el color depèn del nom, perquè es reconeguin a l'instant
const FOLDER_COLORS = [
  [/^(css|styles?|estils)$/i, "#3b82f6"],
  [/^(js|scripts?|src|lib)$/i, "#eab308"],
  [/^(img|imgs|images?|imatges|fotos|assets)$/i, "#14b8a6"],
  [/^(audio|so|sons|music|musica|video|videos)$/i, "#8b5cf6"],
  [/^(fonts?|tipografies)$/i, "#dc2626"],
  [/^(pages|pagines|components)$/i, "#e8692c"],
];

function FolderIcon({ name = "", open = false }) {
  const base = (FOLDER_COLORS.find(([re]) => re.test(name)) || [null, "#d6a23b"])[1];
  return open ? (
    <IconSvg>
      <path d="M1.5 4a1 1 0 0 1 1-1h3.6l1.4 1.5h5.9a1 1 0 0 1 1 1V7H4.2z" fill={base} opacity="0.75" />
      <path d="M2.2 7h12.6l-1.6 6.2a1 1 0 0 1-1 .8H2.6a1 1 0 0 1-1-1.2z" fill={base} />
    </IconSvg>
  ) : (
    <IconSvg>
      <path d="M1.5 4a1 1 0 0 1 1-1h3.6l1.4 1.5h5.9a1 1 0 0 1 1 1V12.5a1 1 0 0 1-1 1h-10.9a1 1 0 0 1-1-1z" fill={base} />
      <path d="M1.5 6.2h13" stroke="#000" strokeOpacity="0.12" strokeWidth="0.8" />
    </IconSvg>
  );
}

function getLanguage(filename) {
  if (filename.endsWith(".html")) return "html";
  if (filename.endsWith(".css"))  return "css";
  if (filename.endsWith(".js"))   return "javascript";
  if (filename.endsWith(".json")) return "json";
  return "plaintext";
}

function isBinaryFile(filename, mimeType = "") {
  const ext = filename.split(".").pop().toLowerCase();
  const binaryExts = [
    "png", "jpg", "jpeg", "gif", "webp", "ico", "bmp", "avif",
    "mp3", "wav", "ogg", "m4a", "aac", "flac",
    "mp4", "webm", "ogv",
    "pdf", "woff", "woff2", "ttf", "eot", "zip"
  ];
  if (binaryExts.includes(ext)) return true;
  if (mimeType.startsWith("image/") && ext !== "svg") return true;
  if (mimeType.startsWith("audio/") || mimeType.startsWith("video/")) return true;
  return false;
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

function normPath(p) { return p.replace(/\\/g, "/").replace(/^\/+/, ""); }
function folderOf(path) { const i = path.lastIndexOf("/"); return i === -1 ? "" : path.slice(0, i + 1); }
function basename(path) { return path.split("/").pop(); }

// ─── Build virtual filesystem preview ────────────────────────
function buildPreview(files, activeFile, openTabs) {
  // Create Blob URLs for every file
  const blobMap = {};
  for (const [path, file] of Object.entries(files)) {
    if (file.isBinary && file.dataUrl) {
      try {
        const [header, base64] = file.dataUrl.split(",");
        const mime = header.match(/:(.*?);/)?.[1] || "application/octet-stream";
        const byteCharacters = atob(base64);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: mime });
        blobMap[path] = URL.createObjectURL(blob);
      } catch {
        blobMap[path] = file.dataUrl;
      }
    } else {
      const mime =
        path.endsWith(".html") ? "text/html; charset=utf-8" :
        path.endsWith(".css")  ? "text/css; charset=utf-8"  :
        path.endsWith(".js")   ? "text/javascript; charset=utf-8" :
        path.endsWith(".svg")  ? "image/svg+xml; charset=utf-8" :
        "text/plain; charset=utf-8";
      const blob = new Blob([file.content || ""], { type: mime });
      blobMap[path] = URL.createObjectURL(blob);
    }
  }

  const openHtmls = (openTabs || []).filter((k) => k.endsWith(".html") && files[k]);
  if (openHtmls.length === 0) {
    return "";
  }

  const activeFolder = activeFile ? folderOf(activeFile) : "";
  const htmlKey =
    (activeFile && activeFile.endsWith(".html") && openHtmls.includes(activeFile) ? activeFile : null) ||
    openHtmls.find((k) => folderOf(k) === activeFolder) ||
    (openHtmls.includes("index.html") ? "index.html" : null) ||
    openHtmls[0];
  let doc = files[htmlKey]?.content || "<p>Cap fitxer HTML</p>";
  const htmlFolder = htmlKey ? folderOf(htmlKey) : "";

  // Replace relative references to known file paths with their Blob URLs
  for (const [path, blobUrl] of Object.entries(blobMap)) {
    const candidates = [path];
    if (htmlFolder && path.startsWith(htmlFolder)) {
      candidates.push(path.slice(htmlFolder.length));
    }
    for (const refPath of candidates) {
      if (!refPath) continue;
      const escaped = refPath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      doc = doc
        .replace(new RegExp(`(href|src)=["']${escaped}["']`, "g"), `$1="${blobUrl}"`)
        .replace(new RegExp(`url\\(['"]?${escaped}['"]?\\)`, "g"), `url('${blobUrl}')`);
    }
  }

  // Els exemples dels capítols fan servir rutes relatives (images/foto.jpg).
  // Si el fitxer no és dins del projecte, es carrega de les carpetes
  // públiques del web (images/, audio/, video/, docs/).
  const SITE_ASSETS = "(?:\\./)?((?:images|audio|video|docs)/)";
  doc = doc
    .replace(new RegExp(`\\b(src|href|poster|data)=(["'])${SITE_ASSETS}`, "g"), "$1=$2/$3")
    .replace(new RegExp(`url\\((['"]?)${SITE_ASSETS}`, "g"), "url($1/$2")
    .replace(/\b(srcset|imagesrcset)=(["'])([^"']*)\2/g, (_match, attr, q, list) =>
      `${attr}=${q}${list.replace(/(^|,)(\s*)(?:\.\/)?((?:images|audio|video|docs)\/)/g, "$1$2/$3")}${q}`);

  // Inject navigation interceptor + console relay
  const helperScript = `<script>
(function(){
  var blobMap = ${JSON.stringify(blobMap)};
  // Intercept link clicks to relative HTML files
  document.addEventListener('click', function(e){
    var a = e.target.closest('a');
    if(!a) return;
    var href = a.getAttribute('href');
    if(!href || href.startsWith('http') || href.startsWith('#') || href.startsWith('blob') || href.startsWith('mailto')) return;
    var target = href.replace(/^\\.\\//,'');
    if(blobMap[target]){ e.preventDefault(); location.href = blobMap[target]; }
  }, true);
  // Relay console to parent
  ['log','warn','error'].forEach(function(l){
    var orig = console[l].bind(console);
    console[l] = function(){
      var text = Array.from(arguments).map(function(v){
        try{ return typeof v==='string'?v:JSON.stringify(v); }catch(e){ return String(v); }
      }).join(' ');
      window.parent.postMessage({type:'console',level:l,text:text},'*');
      orig.apply(console,arguments);
    };
  });
})();
<\/script>`;

  if (doc.includes("</head>")) {
    doc = doc.replace("</head>", helperScript + "\n</head>");
  } else {
    doc = helperScript + doc;
  }

  return doc;
}

// ─── LocalStorage ─────────────────────────────────────────────
function readProjects() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw).map((p) => {
        const fileKeys = Object.keys(p.files || {});
        const openTabs = Array.isArray(p.openTabs)
          ? p.openTabs.filter((t) => p.files?.[t])
          : (fileKeys.length ? [p.activeFile && p.files?.[p.activeFile] ? p.activeFile : fileKeys[0]] : []);
        return {
          ...p,
          folders: p.folders || [],
          openTabs,
          files: Object.fromEntries(
            Object.entries(p.files || {}).map(([k, f]) => [k, { ...f, path: f.path || k }])
          ),
        };
      });
    }
  } catch {}
  return [DEFAULT_PROJECT];
}

function saveProjects(projects) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(projects)); } catch {}
}

// ─── Build nested tree from flat files map ────────────────────
function buildTree(files, folders) {
  const tree = { __files: [], __folders: {} };

  // Explicitly created folders (may be empty)
  for (const f of (folders || [])) {
    const parts = f.split("/").filter(Boolean);
    let node = tree;
    for (const part of parts) {
      if (!node.__folders[part]) node.__folders[part] = { __files: [], __folders: {} };
      node = node.__folders[part];
    }
  }

  for (const [path, file] of Object.entries(files)) {
    const parts = path.split("/");
    let node = tree;
    for (let i = 0; i < parts.length - 1; i++) {
      const p = parts[i];
      if (!node.__folders[p]) node.__folders[p] = { __files: [], __folders: {} };
      node = node.__folders[p];
    }
    node.__files.push(file);
  }
  return tree;
}

// ─── Recursive FileTree renderer (with drag-and-drop) ────────
function FileTreeNode({
  node, prefix, activeFile, onSelect,
  onRename, onDelete, renaming, renameValue, setRenameValue,
  onRenameCommit, onRenameCancel, collapsed, toggleCollapse,
  onAddFile, onDeleteFolder,
  dragItem, dropTarget, onDragStart, onDragEnd, onDragOver, onDrop,
  th,
}) {
  const T = th || { bg:"#1a1f23", bgInput:"#2c3339", border:"#2f363b", text:"#c9d1cd", textMuted:"#9aa3a0", hover:"rgba(255,255,255,0.08)", activeFile:"#2c3339" };
  const folderNames = Object.keys(node.__folders).sort();
  const files = [...node.__files].sort((a, b) => a.path.localeCompare(b.path));

  return (
    <>
      {folderNames.map((folderName) => {
        const folderPath = prefix ? `${prefix}/${folderName}` : folderName;
        const isOpen = !collapsed[folderPath];
        const isDropTarget = dropTarget === folderPath;
        // Prevent dropping a folder into itself or a descendant
        const isSelf = dragItem?.type === "folder" &&
          (dragItem.path === folderPath || folderPath.startsWith(dragItem.path + "/"));
        return (
          <div key={folderPath}>
            <div
              draggable
              className={`group flex cursor-grab items-center gap-1 px-2 py-0.5 transition-colors
                ${isDropTarget && !isSelf ? "bg-blue-500/20 outline outline-1 outline-blue-400/50" : ""}`}
              style={!(isDropTarget && !isSelf) ? { color: T.text } : {}}
              onMouseEnter={e => { if (!(isDropTarget && !isSelf)) e.currentTarget.style.background = T.hover; }}
              onMouseLeave={e => { if (!(isDropTarget && !isSelf)) e.currentTarget.style.background = "transparent"; }}
              onClick={() => toggleCollapse(folderPath)}
              onDragStart={(e) => { e.stopPropagation(); onDragStart(e, "folder", folderPath); }}
              onDragEnd={onDragEnd}
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (e.dataTransfer?.types?.includes("Files")) {
                  e.dataTransfer.dropEffect = "copy";
                  onDragOver(folderPath);
                } else if (!isSelf) {
                  e.dataTransfer.dropEffect = "move";
                  onDragOver(folderPath);
                }
              }}
              onDragLeave={(e) => { e.stopPropagation(); if (!e.currentTarget.contains(e.relatedTarget)) onDragOver(null); }}
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (e.dataTransfer?.files?.length > 0 || !isSelf) {
                  onDrop(e, folderPath);
                }
              }}
            >
              {isOpen
                ? <ChevronDown size={11}  style={{ color: T.textMuted }} className="shrink-0" />
                : <ChevronRight size={11} style={{ color: T.textMuted }} className="shrink-0" />}
              <FolderIcon name={folderName} open={isOpen} />
              <span className="flex-1 font-mono text-xs truncate">{folderName}</span>
              <div className="hidden gap-0.5 group-hover:flex">
                <button
                  className="rounded p-0.5 hover:bg-red-500/30 hover:text-red-400"
                  style={{ color: T.textMuted }}
                  title="Nou fitxer dins"
                  onClick={(e) => { e.stopPropagation(); onAddFile(folderPath + "/"); }}
                >
                  <Plus size={10} />
                </button>
                <button
                  className="rounded p-0.5 hover:bg-red-500/30 hover:text-red-400"
                  style={{ color: T.textMuted }}
                  title="Elimina carpeta"
                  onClick={(e) => { e.stopPropagation(); onDeleteFolder(folderPath); }}
                >
                  <Trash2 size={10} />
                </button>
              </div>
            </div>
            {isOpen && (
              <div className="pl-3 ml-3 border-l" style={{ borderColor: T.border + "60" }}>
                <FileTreeNode
                  node={node.__folders[folderName]}
                  prefix={folderPath}
                  activeFile={activeFile}
                  onSelect={onSelect}
                  onRename={onRename}
                  onDelete={onDelete}
                  renaming={renaming}
                  renameValue={renameValue}
                  setRenameValue={setRenameValue}
                  onRenameCommit={onRenameCommit}
                  onRenameCancel={onRenameCancel}
                  collapsed={collapsed}
                  toggleCollapse={toggleCollapse}
                  onAddFile={onAddFile}
                  onDeleteFolder={onDeleteFolder}
                  dragItem={dragItem}
                  dropTarget={dropTarget}
                  onDragStart={onDragStart}
                  onDragEnd={onDragEnd}
                  onDragOver={onDragOver}
                  onDrop={onDrop}
                  th={th}
                />
              </div>
            )}
          </div>
        );
      })}
      {files.map((file) => {
        const isDropTarget = dropTarget === ("__file__" + file.path);
        const isActive = activeFile === file.path;
        return (
          <div
            key={file.path}
            draggable
            title={file.path}
            className={`group flex cursor-grab items-center gap-1.5 px-3 py-0.5 transition-colors ${
              isDropTarget ? "bg-blue-500/20 outline outline-1 outline-blue-400/50" : ""
            }`}
            style={!isDropTarget ? {
              background: isActive ? T.activeFile : "transparent",
              color: isActive ? T.activeText : T.text,
            } : {}}
            onMouseEnter={e => { if (!isActive && !isDropTarget) e.currentTarget.style.background = T.hover; }}
            onMouseLeave={e => { if (!isActive && !isDropTarget) e.currentTarget.style.background = "transparent"; }}
            onClick={() => onSelect(file.path)}
            onDragStart={(e) => { e.stopPropagation(); onDragStart(e, "file", file.path); }}
            onDragEnd={onDragEnd}
            onDragOver={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (e.dataTransfer?.types?.includes("Files")) {
                e.dataTransfer.dropEffect = "copy";
              } else {
                e.dataTransfer.dropEffect = "move";
              }
              onDragOver("__file__" + file.path);
            }}
            onDragLeave={(e) => { e.stopPropagation(); onDragOver(null); }}
            onDrop={(e) => { e.preventDefault(); e.stopPropagation(); onDrop(e, prefix); }}
          >
            {getFileIcon(file.name)}
            {renaming === file.path ? (
              <input
                autoFocus
                type="text"
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") onRenameCommit(file.path, renameValue);
                  if (e.key === "Escape") onRenameCancel();
                }}
                onBlur={() => onRenameCommit(file.path, renameValue)}
                className="flex-1 rounded px-1 font-mono text-xs outline-none"
                style={{ background: T.bgInput, color: T.text }}
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <span className="flex-1 font-mono text-xs truncate">{file.name}</span>
            )}
            <div className="hidden gap-0.5 group-hover:flex">
              <button
                className="rounded p-0.5 hover:bg-blue-500/20"
                style={{ color: T.textMuted }}
                onClick={(e) => { e.stopPropagation(); onRename(file.path); }}
                title="Reanomena"
              >
                <FileText size={10} />
              </button>
              <button
                className="rounded p-0.5 hover:bg-red-500/30 hover:text-red-400"
                style={{ color: T.textMuted }}
                onClick={(e) => { e.stopPropagation(); onDelete(file.path); }}
                title="Elimina"
              >
                <Trash2 size={10} />
              </button>
            </div>
          </div>
        );
      })}
    </>
  );
}

// ─── Main Component ───────────────────────────────────────────
export default function VSCodePlayground({ initialFiles = null }) {
  const [projects, setProjects]           = useState(() => readProjects());
  const [activeProjectId, setActiveProjectId] = useState(
    () => localStorage.getItem(ACTIVE_KEY) || "default"
  );
  const [sidebarOpen, setSidebarOpen]         = useState(true);
  const [viewMode, setViewMode]               = useState("split"); // "split" | "editor" | "preview"
  const [isDark, setIsDark]                   = useState(false);
  const [uiTheme, setUiTheme]                 = useState(() => localStorage.getItem(UI_THEME_KEY) || "dark");
  const [previewDoc, setPreviewDoc]       = useState("");
  const [consoleMessages, setConsoleMessages] = useState([]);
  const [autoRefresh, setAutoRefresh]     = useState(true);
  const [isDirty, setIsDirty]             = useState(false);

  // New item (file or folder)
  const [newItemTarget, setNewItemTarget] = useState("");
  const [newItemName, setNewItemName]     = useState("");
  const [newItemType, setNewItemType]     = useState("file");
  const [showNewItem, setShowNewItem]     = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [clearAllProjects, setClearAllProjects] = useState(false);

  // Rename
  const [renaming, setRenaming]           = useState(null);
  const [renameValue, setRenameValue]     = useState("");

  // Folder collapse
  const [collapsed, setCollapsed]         = useState({});
  const [projectMenuOpen, setProjectMenuOpen] = useState(false);

  // Drag-and-drop
  const dragItem    = useRef(null);  // { type: "file"|"folder", path: string }
  const [dropTarget, setDropTarget] = useState(null); // folder path, "__file__path", "__root__", or null

  const iframeRef      = useRef(null);
  const debounceRef    = useRef(null);
  const folderInputRef = useRef(null);
  const mainPaneRef    = useRef(null);
  const previewPaneRef = useRef(null);

  // Resizable panels
  const [sidebarWidth, setSidebarWidth]   = useState(224);
  const [editorPercent, setEditorPercent] = useState(50);
  const [consoleHeight, setConsoleHeight] = useState(130);
  const [resizing, setResizing]           = useState(null); // null | "sidebar" | "split" | "console"

  useEffect(() => {
    if (!resizing) return;
    function onMouseMove(e) {
      if (resizing === "sidebar") {
        const next = Math.min(480, Math.max(150, e.clientX));
        setSidebarWidth(next);
      } else if (resizing === "split" && mainPaneRef.current) {
        const rect = mainPaneRef.current.getBoundingClientRect();
        if (rect.width > 0) {
          const pct = ((e.clientX - rect.left) / rect.width) * 100;
          setEditorPercent(Math.min(80, Math.max(20, pct)));
        }
      } else if (resizing === "console" && previewPaneRef.current) {
        const rect = previewPaneRef.current.getBoundingClientRect();
        if (rect.height > 0) {
          const maxH = Math.max(140, rect.height - 100);
          const next = Math.min(maxH, Math.max(60, rect.bottom - e.clientY));
          setConsoleHeight(next);
        }
      }
    }
    function onMouseUp() {
      setResizing(null);
    }
    document.body.style.cursor = resizing === "console" ? "row-resize" : "col-resize";
    document.body.style.userSelect = "none";
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [resizing]);

  const project     = projects.find((p) => p.id === activeProjectId) || projects[0];
  const files       = project?.files || DEFAULT_FILES;
  const folders     = project?.folders || [];
  const openTabs    = project?.openTabs || (Object.keys(files).length ? [Object.keys(files)[0]] : []);
  const activeFile  = project?.activeFile !== undefined ? project.activeFile : (openTabs.length ? openTabs[0] : null);
  const currentFile = activeFile ? files[activeFile] : null;

  // ── Load tutorial files
  useEffect(() => {
    if (!initialFiles) return;
    setProjects((prev) => {
      const idx = prev.findIndex((p) => p.id === "tutorial");
      const fileKeys = Object.keys(initialFiles);
      const tpl = {
        id: "tutorial",
        name: "Tutorial",
        files: initialFiles,
        activeFile: fileKeys[0] || null,
        openTabs: fileKeys.slice(0, 4),
        folders: [],
      };
      if (idx >= 0) return prev.map((p) => (p.id === "tutorial" ? tpl : p));
      return [tpl, ...prev];
    });
    setActiveProjectId("tutorial");
  }, [initialFiles]);

  // ── Build preview
  const refresh = useCallback(() => {
    if (!project) return;
    setPreviewDoc(buildPreview(project.files, activeFile, openTabs));
    setIsDirty(false);
    setConsoleMessages([]);
  }, [project, activeFile, openTabs]);

  useEffect(() => {
    if (autoRefresh) {
      clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(refresh, 600);
    } else {
      setIsDirty(true);
    }
    return () => clearTimeout(debounceRef.current);
  }, [files, autoRefresh, refresh]);

  // ── Console relay
  useEffect(() => {
    function onMessage(e) {
      if (e.data?.type === "console") {
        setConsoleMessages((m) => [...m.slice(-49), e.data]);
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // ── Persist
  useEffect(() => { saveProjects(projects); }, [projects]);
  useEffect(() => { localStorage.setItem(ACTIVE_KEY, activeProjectId); }, [activeProjectId]);

  // ── Sync when another tab/window imports a snippet into the Playground
  useEffect(() => {
    function syncFromStorage() {
      const storedProjects = readProjects();
      const storedActive = localStorage.getItem(ACTIVE_KEY);
      if (storedProjects && storedProjects.length) {
        setProjects(storedProjects);
      }
      if (storedActive) {
        setActiveProjectId(storedActive);
      }
    }
    function onStorage(e) {
      if (e.key === STORAGE_KEY || e.key === ACTIVE_KEY) {
        syncFromStorage();
      }
    }
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", syncFromStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", syncFromStorage);
    };
  }, []);

  // ─── File mutations ──────────────────────────────────────────
  function updateFile(path, content) {
    setProjects((prev) =>
      prev.map((p) =>
        p.id !== activeProjectId ? p :
        { ...p, files: { ...p.files, [path]: { ...p.files[path], content } } }
      )
    );
  }

  function openFile(path) {
    if (!files[path]) return;
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== activeProjectId) return p;
        const currentTabs = p.openTabs || [];
        const nextTabs = currentTabs.includes(path) ? currentTabs : [...currentTabs, path];
        return { ...p, openTabs: nextTabs, activeFile: path };
      })
    );
  }

  function closeTab(path, e) {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== activeProjectId) return p;
        const currentTabs = p.openTabs || [];
        const tabIndex = currentTabs.indexOf(path);
        const nextTabs = currentTabs.filter((t) => t !== path);

        let nextActive = p.activeFile;
        if (p.activeFile === path) {
          if (nextTabs.length > 0) {
            const newIndex = Math.min(Math.max(0, tabIndex), nextTabs.length - 1);
            nextActive = nextTabs[newIndex];
          } else {
            nextActive = null;
          }
        }
        return { ...p, openTabs: nextTabs, activeFile: nextActive };
      })
    );
  }

  function closeAllTabs() {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProjectId ? { ...p, openTabs: [], activeFile: null } : p
      )
    );
  }

  // Buida l'explorador: treu tots els fitxers i carpetes del projecte actiu.
  // Amb `alsoProjects`, a més esborra tots els projectes del desplegable
  // i en deixa només un de buit.
  function clearProject(alsoProjects = false) {
    if (alsoProjects) {
      setProjects([
        { ...DEFAULT_PROJECT, files: {}, folders: [], openTabs: [], activeFile: null },
      ]);
      setActiveProjectId(DEFAULT_PROJECT.id);
      setProjectMenuOpen(false);
    } else {
      setProjects((prev) =>
        prev.map((p) =>
          p.id === activeProjectId
            ? { ...p, files: {}, folders: [], openTabs: [], activeFile: null }
            : p
        )
      );
    }
    setClearAllProjects(false);
    setCollapsed({});
    setShowNewItem(false);
    setRenaming(null);
    setConfirmClearAll(false);
  }

  function openAddItem(type, folderPrefix = "") {
    setNewItemType(type);
    setNewItemTarget(folderPrefix);
    setNewItemName("");
    setShowNewItem(true);
  }

  function commitNewItem() {
    const rawName = newItemName.trim();
    if (!rawName) { setShowNewItem(false); return; }
    const path = normPath(newItemTarget + rawName);

    if (newItemType === "folder") {
      setProjects((prev) =>
        prev.map((p) =>
          p.id !== activeProjectId ? p :
          { ...p, folders: [...(p.folders || []).filter((f) => f !== path), path] }
        )
      );
    } else {
      if (files[path]) { setShowNewItem(false); return; }
      const language = getLanguage(path);
      const content =
        language === "html" ? '<!DOCTYPE html>\n<html lang="ca">\n<head>\n  <meta charset="UTF-8">\n  <title>Nova pàgina</title>\n</head>\n<body>\n  \n</body>\n</html>'
        : language === "css" ? "/* Estils */\n"
        : language === "javascript" ? "// Codi JavaScript\n"
        : "";
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== activeProjectId) return p;
          const nextTabs = (p.openTabs || []).includes(path) ? p.openTabs : [...(p.openTabs || []), path];
          return {
            ...p,
            files: { ...p.files, [path]: { name: basename(path), path, language, content } },
            openTabs: nextTabs,
            activeFile: path,
          };
        })
      );
    }
    setNewItemName("");
    setShowNewItem(false);
  }

  function deleteFile(path) {
    if (Object.keys(files).length <= 1) return;
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== activeProjectId) return p;
        const newFiles = { ...p.files };
        delete newFiles[path];
        const nextTabs = (p.openTabs || []).filter((t) => t !== path);
        const nextActive = p.activeFile === path ? (nextTabs[0] || Object.keys(newFiles)[0] || null) : p.activeFile;
        return { ...p, files: newFiles, openTabs: nextTabs, activeFile: nextActive };
      })
    );
  }

  function deleteFolder(folderPath) {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== activeProjectId) return p;
        const newFolders = (p.folders || []).filter(
          (f) => f !== folderPath && !f.startsWith(folderPath + "/")
        );
        const newFiles = {};
        for (const [k, v] of Object.entries(p.files)) {
          if (!k.startsWith(folderPath + "/")) newFiles[k] = v;
        }
        const nextTabs = (p.openTabs || []).filter((t) => !t.startsWith(folderPath + "/"));
        const newActive = newFiles[p.activeFile] ? p.activeFile : (nextTabs[0] || Object.keys(newFiles)[0] || null);
        return { ...p, folders: newFolders, files: newFiles, openTabs: nextTabs, activeFile: newActive };
      })
    );
  }

  function renameFileCommit(oldPath, newName) {
    if (!newName || oldPath === newName || files[newName]) { setRenaming(null); return; }
    const folder  = folderOf(oldPath);
    const newPath = normPath(folder + newName);
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== activeProjectId) return p;
        const newFiles = {};
        for (const [k, v] of Object.entries(p.files)) {
          if (k === oldPath) {
            newFiles[newPath] = { ...v, name: basename(newPath), path: newPath, language: getLanguage(newPath) };
          } else {
            newFiles[k] = v;
          }
        }
        const nextTabs = (p.openTabs || []).map((t) => (t === oldPath ? newPath : t));
        return { ...p, files: newFiles, openTabs: nextTabs, activeFile: p.activeFile === oldPath ? newPath : p.activeFile };
      })
    );
    setRenaming(null);
  }

  // ─── Project mutations ───────────────────────────────────────
  function newProject() {
    const id = `project-${Date.now()}`;
    const p = {
      id,
      name: "Projecte nou",
      files: { ...DEFAULT_FILES },
      activeFile: "index.html",
      openTabs: ["index.html", "styles.css", "script.js"],
      folders: [],
    };
    setProjects((prev) => [...prev, p]);
    setActiveProjectId(id);
  }

  function closeProject(id) {
    if (projects.length <= 1) return; // cal mantenir almenys un projecte
    const remaining = projects.filter((p) => p.id !== id);
    setProjects(remaining);
    if (activeProjectId === id) {
      setActiveProjectId(remaining[0]?.id || "default");
    }
  }

  function resetProject() {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProjectId
          ? {
              ...DEFAULT_PROJECT,
              id: activeProjectId,
              name: p.name,
              openTabs: ["index.html", "styles.css", "script.js"],
            }
          : p
      )
    );
  }

  // ─── Load local folder ───────────────────────────────────────
  async function handleFolderUpload(e) {
    const inputFiles = Array.from(e.target.files);
    if (!inputFiles.length) return;
    const newFiles  = {};
    const newFolders = new Set();
    for (const f of inputFiles) {
      const relativePath = normPath(f.webkitRelativePath || f.name);
      const isBin = isBinaryFile(f.name, f.type);
      let content = "";
      let dataUrl = "";
      if (isBin) {
        try {
          dataUrl = await readFileAsDataUrl(f);
          content = dataUrl;
        } catch {}
      } else {
        try {
          content = await readFileAsText(f);
        } catch {}
      }
      newFiles[relativePath] = {
        name: basename(relativePath),
        path: relativePath,
        language: getLanguage(relativePath),
        content,
        isBinary: isBin,
        dataUrl: isBin ? dataUrl : undefined,
      };
      const parts = relativePath.split("/");
      for (let i = 1; i < parts.length; i++) newFolders.add(parts.slice(0, i).join("/"));
    }
    const rootName = inputFiles[0].webkitRelativePath?.split("/")[0] || "Carpeta carregada";
    const id = `project-${Date.now()}`;
    const addedKeys = Object.keys(newFiles);
    const initialTabs = newFiles["index.html"]
      ? ["index.html", ...addedKeys.filter((k) => k !== "index.html").slice(0, 3)]
      : addedKeys.slice(0, 4);
    const p  = {
      id, name: rootName, files: newFiles,
      activeFile: newFiles["index.html"] ? "index.html" : Object.keys(newFiles)[0],
      openTabs: initialTabs,
      folders: [...newFolders],
    };
    setProjects((prev) => [...prev, p]);
    setActiveProjectId(id);
    e.target.value = "";
  }

  // ─── Download ZIP with folder structure ──────────────────────
  async function downloadZip() {
    const zip = new JSZip();
    for (const [path, file] of Object.entries(files)) {
      if (file.isBinary && file.dataUrl) {
        const base64Data = file.dataUrl.split(",")[1];
        if (base64Data) {
          zip.file(path, base64Data, { base64: true });
        } else {
          zip.file(path, file.content || "");
        }
      } else {
        zip.file(path, file.content || "");
      }
    }
    const blob = await zip.generateAsync({ type: "blob" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url;
    a.download = `${project.name.replace(/\s+/g, "-")}.zip`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function toggleCollapse(path) {
    setCollapsed((c) => ({ ...c, [path]: !c[path] }));
  }

  // ─── Drag-and-drop handlers ──────────────────────────────────
  function handleDragStart(e, type, path) {
    dragItem.current = { type, path };
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", path); // needed for Firefox
  }

  function handleDragEnd() {
    dragItem.current = null;
    setDropTarget(null);
  }

  function handleDragOver(target) {
    setDropTarget(target);
  }

  async function handleExternalFilesDrop(fileList, targetFolder) {
    const rawFiles = Array.from(fileList || []);
    if (!rawFiles.length) return;

    // Normalize dest
    const dest = typeof targetFolder === "string" && targetFolder.startsWith("__file__")
      ? folderOf(targetFolder.slice("__file__".length)).replace(/\/$/, "")
      : (targetFolder === "__root__" ? "" : targetFolder ?? "");

    const newEntries = {};
    let lastActive = null;

    for (const f of rawFiles) {
      const name = f.name;
      const targetPath = normPath(dest ? `${dest}/${name}` : name);
      const isBin = isBinaryFile(name, f.type);
      let content = "";
      let dataUrl = "";

      if (isBin) {
        try {
          dataUrl = await readFileAsDataUrl(f);
          content = dataUrl;
        } catch (err) {
          console.error("Error llegint fitxer binari:", err);
          continue;
        }
      } else {
        try {
          content = await readFileAsText(f);
        } catch {
          content = "";
        }
      }

      newEntries[targetPath] = {
        name,
        path: targetPath,
        language: getLanguage(name),
        content,
        isBinary: isBin,
        dataUrl: isBin ? dataUrl : undefined,
        mimeType: f.type || undefined,
        size: f.size || undefined,
      };
      lastActive = targetPath;
    }

    if (!Object.keys(newEntries).length) return;

    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== activeProjectId) return p;
        const updatedFiles = { ...p.files, ...newEntries };

        const parentFolders = [];
        for (const filePath of Object.keys(newEntries)) {
          const parts = filePath.split("/");
          for (let i = 1; i < parts.length; i++) {
            parentFolders.push(parts.slice(0, i).join("/"));
          }
        }
        const updatedFolders = [...new Set([...(p.folders || []), ...parentFolders])];

        const addedKeys = Object.keys(newEntries);
        const nextTabs = [...(p.openTabs || [])];
        for (const ak of addedKeys) {
          if (!nextTabs.includes(ak)) nextTabs.push(ak);
        }

        return {
          ...p,
          files: updatedFiles,
          folders: updatedFolders,
          openTabs: nextTabs,
          activeFile: lastActive || p.activeFile,
        };
      })
    );

    // Obrir la carpeta de destí per mostrar els nous fitxers
    if (dest) {
      const parts = dest.split("/");
      const toOpen = {};
      for (let i = 1; i <= parts.length; i++) {
        toOpen[parts.slice(0, i).join("/")] = false;
      }
      setCollapsed((c) => ({ ...c, ...toOpen }));
    }
  }

  // targetFolder: '' = root, 'css' = inside css/, etc.
  function handleDrop(e, targetFolder) {
    setDropTarget(null);

    // 1. Fitxers externs del sistema operatiu (imatges, àudios, documents)
    if (e?.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      handleExternalFilesDrop(e.dataTransfer.files, targetFolder);
      return;
    }

    // 2. Arrossegament intern de fitxers o carpetes del playground
    const item = dragItem.current;
    if (!item) return;

    // Normalize targetFolder (strip sentinel prefix if file was drop target)
    const dest = typeof targetFolder === "string" && targetFolder.startsWith("__file__")
      ? folderOf(targetFolder.slice("__file__".length)).replace(/\/$/, "")
      : (targetFolder === "__root__" ? "" : targetFolder ?? "");

    if (item.type === "file") {
      moveFile(item.path, dest);
    } else if (item.type === "folder") {
      moveFolder(item.path, dest);
    }
    dragItem.current = null;
  }

  function moveFile(oldPath, destFolder) {
    const name = basename(oldPath);
    const newPath = normPath(destFolder ? `${destFolder}/${name}` : name);
    if (newPath === oldPath || files[newPath]) return; // already there or conflict
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== activeProjectId) return p;
        const newFiles = { ...p.files };
        newFiles[newPath] = { ...newFiles[oldPath], path: newPath, name };
        delete newFiles[oldPath];
        const newActive = p.activeFile === oldPath ? newPath : p.activeFile;
        // Auto-register parent folder
        const parentFolders = [];
        const parts = newPath.split("/");
        for (let i = 1; i < parts.length; i++) parentFolders.push(parts.slice(0, i).join("/"));
        const newFolders = [...new Set([...(p.folders || []), ...parentFolders])];
        const nextTabs = (p.openTabs || []).map((t) => (t === oldPath ? newPath : t));
        return { ...p, files: newFiles, activeFile: newActive, folders: newFolders, openTabs: nextTabs };
      })
    );
  }

  function moveFolder(oldFolderPath, destParent) {
    // Prevent moving into self or descendant
    if (destParent === oldFolderPath || destParent.startsWith(oldFolderPath + "/")) return;
    const folderName = basename(oldFolderPath);
    const newFolderPath = normPath(destParent ? `${destParent}/${folderName}` : folderName);
    if (newFolderPath === oldFolderPath) return;

    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== activeProjectId) return p;

        // Rename files
        const newFiles = {};
        for (const [k, v] of Object.entries(p.files)) {
          if (k === oldFolderPath || k.startsWith(oldFolderPath + "/")) {
            const relativePart = k.slice(oldFolderPath.length); // includes leading /
            const newKey = normPath(newFolderPath + relativePart);
            newFiles[newKey] = { ...v, path: newKey, name: basename(newKey) };
          } else {
            newFiles[k] = v;
          }
        }

        // Rename folder entries
        const newFoldersList = (p.folders || []).map((f) => {
          if (f === oldFolderPath || f.startsWith(oldFolderPath + "/")) {
            return normPath(newFolderPath + f.slice(oldFolderPath.length));
          }
          return f;
        });
        // Add new folder path if not already there
        if (!newFoldersList.includes(newFolderPath)) newFoldersList.push(newFolderPath);
        // Add parent folders of newFolderPath
        const parts = newFolderPath.split("/");
        for (let i = 1; i < parts.length; i++) {
          const p2 = parts.slice(0, i).join("/");
          if (!newFoldersList.includes(p2)) newFoldersList.push(p2);
        }

        const newActive = p.activeFile?.startsWith(oldFolderPath + "/")
          ? normPath(newFolderPath + p.activeFile.slice(oldFolderPath.length))
          : p.activeFile;

        const nextTabs = (p.openTabs || []).map((t) => {
          if (t === oldFolderPath || t.startsWith(oldFolderPath + "/")) {
            return normPath(newFolderPath + t.slice(oldFolderPath.length));
          }
          return t;
        });

        return { ...p, files: newFiles, folders: newFoldersList, activeFile: newActive, openTabs: nextTabs };
      })
    );
  }

  const monacoTheme = isDark ? "vs-dark" : "vs";
  const tree = buildTree(files, folders);
  const T = THEMES[uiTheme] || THEMES.dark;

  function cycleUiTheme() {
    const next = uiTheme === "dark" ? "web" : "dark";
    setUiTheme(next);
    localStorage.setItem(UI_THEME_KEY, next);
  }

  return (
    <div
      className={`flex h-screen flex-col ${isDark ? "dark" : ""}`}
      style={{ background: T.bg, color: T.text }}
    >
      {/* Top bar */}
      <div
        className="flex h-10 items-center gap-2 border-b px-3"
        style={{ background: T.bg, borderColor: T.border, color: T.text }}
      >
        <button
          className="rounded p-1 transition-colors"
          style={{ color: T.text }}
          onMouseEnter={e => e.currentTarget.style.background = T.hover}
          onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          onClick={() => setSidebarOpen((v) => !v)}
          title="Explorador"
        >
          {sidebarOpen ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}
        </button>
        <span className="font-mono text-xs" style={{ color: T.textMuted }}>{project?.name || "Playground"}</span>

        {/* Selector de vista: Codi | Dividit | Resultat */}
        <div
          className="hidden sm:flex items-center rounded p-0.5 text-xs ml-2"
          style={{ background: T.bgInput, color: T.textMuted }}
        >
          <button
            type="button"
            className={`flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-mono transition-colors ${
              viewMode === "editor" ? "bg-primary text-white font-medium" : ""
            }`}
            style={viewMode !== "editor" ? { color: T.textMuted } : {}}
            onMouseEnter={e => { if (viewMode !== "editor") e.currentTarget.style.color = T.text; }}
            onMouseLeave={e => { if (viewMode !== "editor") e.currentTarget.style.color = T.textMuted; }}
            onClick={() => setViewMode("editor")}
            title="Maximitza la vista del codi"
          >
            <Code size={12} /> Codi
          </button>
          <button
            type="button"
            className={`flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-mono transition-colors ${
              viewMode === "split" ? "bg-primary text-white font-medium" : ""
            }`}
            style={viewMode !== "split" ? { color: T.textMuted } : {}}
            onMouseEnter={e => { if (viewMode !== "split") e.currentTarget.style.color = T.text; }}
            onMouseLeave={e => { if (viewMode !== "split") e.currentTarget.style.color = T.textMuted; }}
            onClick={() => setViewMode("split")}
            title="Vista dividida (Codi i Resultat)"
          >
            <Columns2 size={12} /> Dividit
          </button>
          <button
            type="button"
            className={`flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-mono transition-colors ${
              viewMode === "preview" ? "bg-primary text-white font-medium" : ""
            }`}
            style={viewMode !== "preview" ? { color: T.textMuted } : {}}
            onMouseEnter={e => { if (viewMode !== "preview") e.currentTarget.style.color = T.text; }}
            onMouseLeave={e => { if (viewMode !== "preview") e.currentTarget.style.color = T.textMuted; }}
            onClick={() => setViewMode("preview")}
            title="Maximitza la vista prèvia"
          >
            <Eye size={12} /> Resultat
          </button>
        </div>

        <div className="ml-auto flex items-center gap-1">
          <label className="flex cursor-pointer items-center gap-1.5 text-xs" style={{ color: T.textMuted }}>
            <input type="checkbox" checked={autoRefresh} onChange={(e) => setAutoRefresh(e.target.checked)} className="rounded" />
            Actualització automàtica
          </label>
          {!autoRefresh && isDirty && (
            <button className="flex items-center gap-1 rounded bg-primary px-2 py-0.5 text-xs font-medium text-white hover:bg-primary/80" onClick={refresh}>
              <Play size={11} /> Executa
            </button>
          )}
          {/* Botó tema UI (Paleta) */}
          <button
            className="rounded p-1 transition-colors"
            style={{ color: T.textMuted }}
            onMouseEnter={e => { e.currentTarget.style.background = T.hover; e.currentTarget.style.color = T.text; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = T.textMuted; }}
            onClick={cycleUiTheme}
            title={`Tema de la interfície: ${T.label} (clic per canviar)`}
          >
            <Palette size={15} />
          </button>
          {/* Botó tema editor Monaco */}
          <button
            className="rounded p-1 transition-colors"
            style={{ color: T.textMuted }}
            onMouseEnter={e => { e.currentTarget.style.background = T.hover; e.currentTarget.style.color = T.text; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = T.textMuted; }}
            onClick={() => setIsDark((d) => !d)}
            title="Mode clar/fosc de l'editor de codi"
          >
            {isDark ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          {/* Load local folder */}
          <button
            className="rounded p-1 transition-colors"
            style={{ color: T.textMuted }}
            onMouseEnter={e => { e.currentTarget.style.background = T.hover; e.currentTarget.style.color = T.text; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = T.textMuted; }}
            title="Carrega carpeta local"
            onClick={() => folderInputRef.current?.click()}
          >
            <Upload size={15} />
          </button>
          <input ref={folderInputRef} type="file" webkitdirectory="" multiple className="hidden" onChange={handleFolderUpload} />
          <button
            className="rounded p-1 transition-colors"
            style={{ color: T.textMuted }}
            onMouseEnter={e => { e.currentTarget.style.background = T.hover; e.currentTarget.style.color = T.text; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = T.textMuted; }}
            onClick={downloadZip}
            title="Descarrega ZIP"
          >
            <Download size={15} />
          </button>
          <button
            className="rounded p-1 transition-colors"
            style={{ color: T.textMuted }}
            onMouseEnter={e => { e.currentTarget.style.background = T.hover; e.currentTarget.style.color = T.text; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = T.textMuted; }}
            onClick={resetProject}
            title="Reinicia projecte"
          >
            <RotateCcw size={15} />
          </button>
          <button
            className="rounded p-1 transition-colors"
            style={{ color: T.textMuted }}
            onMouseEnter={e => { e.currentTarget.style.background = T.hover; e.currentTarget.style.color = T.text; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = T.textMuted; }}
            onClick={newProject}
            title="Nou projecte"
          >
            <Plus size={15} />
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        {sidebarOpen && (
          <>
            <aside
              className="flex shrink-0 flex-col border-r"
              style={{ width: `${sidebarWidth}px`, background: T.bg, borderColor: T.border, color: T.text }}
            >
            {/* Project selector */}
            <div className="relative border-b px-3 py-2" style={{ borderColor: T.border }}>
              <button
                className="flex w-full items-center justify-between gap-1 rounded px-1 py-0.5 font-mono text-xs transition-colors"
                style={{ color: T.text }}
                onMouseEnter={e => e.currentTarget.style.background = T.hover}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                onClick={() => setProjectMenuOpen((v) => !v)}
                title="Canvia de projecte"
              >
                <span className="truncate">{project?.name || "—"}</span>
                <ChevronDown size={12} className={`shrink-0 transition-transform ${projectMenuOpen ? "rotate-180" : ""}`} />
              </button>
              {projectMenuOpen && (
                <div
                  className="absolute left-0 top-full z-50 w-full rounded-b border shadow-xl"
                  style={{ background: T.bgDropdown, borderColor: T.border }}
                  onMouseLeave={() => setProjectMenuOpen(false)}
                >
                  {projects.map((p) => (
                    <div
                      key={p.id}
                      className="group flex items-center gap-1 px-3 py-1.5 font-mono text-xs cursor-pointer transition-colors"
                      style={{
                        background: p.id === activeProjectId ? T.bgInput : "transparent",
                        color: p.id === activeProjectId ? T.textAccent : T.text,
                      }}
                      onMouseEnter={e => { if (p.id !== activeProjectId) e.currentTarget.style.background = T.hover; }}
                      onMouseLeave={e => { if (p.id !== activeProjectId) e.currentTarget.style.background = "transparent"; }}
                    >
                      <span
                        className="flex-1 truncate"
                        onClick={() => { setActiveProjectId(p.id); setProjectMenuOpen(false); }}
                      >{p.name}</span>
                      {projects.length > 1 && (
                        <button
                          className="invisible group-hover:visible rounded p-0.5 hover:bg-red-500/30 hover:text-red-400"
                          style={{ color: T.textMuted }}
                          title={`Tanca "${p.name}"`}
                          onClick={(e) => { e.stopPropagation(); closeProject(p.id); setProjectMenuOpen(false); }}
                        >
                          <X size={11} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Files header */}
            <div className="flex items-center justify-between px-3 py-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: T.textMuted }}>FITXERS</span>
              <div className="flex gap-0.5">
                <button
                  className="rounded p-0.5 transition-colors"
                  style={{ color: T.textMuted }}
                  onMouseEnter={e => { e.currentTarget.style.background = T.hover; e.currentTarget.style.color = T.text; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = T.textMuted; }}
                  onClick={() => openAddItem("file")}
                  title="Nou fitxer"
                >
                  <Plus size={13} />
                </button>
                <button
                  className="rounded p-0.5 transition-colors"
                  style={{ color: T.textMuted }}
                  onMouseEnter={e => { e.currentTarget.style.background = T.hover; e.currentTarget.style.color = T.text; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = T.textMuted; }}
                  onClick={() => openAddItem("folder")}
                  title="Nova carpeta"
                >
                  <FolderPlus size={13} />
                </button>
                {(Object.keys(files).length > 0 || folders.length > 0 || projects.length > 1) && (
                  <button
                    type="button"
                    className="flex items-center gap-1 rounded px-1 py-0.5 text-[10px] transition-colors"
                    style={{ color: T.textMuted }}
                    onMouseEnter={e => { e.currentTarget.style.background = T.hover; e.currentTarget.style.color = T.text; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = T.textMuted; }}
                    onClick={() => setConfirmClearAll(true)}
                    title="Tanca-ho tot: treu tots els fitxers i carpetes de l'explorador"
                    aria-label="Tanca-ho tot"
                  >
                    <FolderX size={13} />
                    <span className="whitespace-nowrap">Tanca-ho tot</span>
                  </button>
                )}
              </div>
            </div>

            {/* Confirmació de "Tanca-ho tot" */}
            {confirmClearAll && (
              <div
                role="alertdialog"
                aria-label="Confirma Tanca-ho tot"
                className="mx-2 mb-2 rounded border p-2 text-[11px] leading-snug"
                style={{ borderColor: T.border, background: T.bgInput, color: T.text }}
              >
                <p>
                  {clearAllProjects ? (
                    <>S'esborraran <strong>tots els projectes</strong> del desplegable, amb tots els seus fitxers i carpetes. Només en quedarà un de buit.</>
                  ) : (
                    <>S'esborraran <strong>tots els fitxers i carpetes</strong> d'aquest projecte.</>
                  )}{" "}
                  Si els vols conservar, descarrega'ls abans en ZIP.
                </p>
                {projects.length > 1 && (
                  <label className="mt-2 flex cursor-pointer items-start gap-1.5">
                    <input
                      type="checkbox"
                      className="mt-0.5"
                      checked={clearAllProjects}
                      onChange={(e) => setClearAllProjects(e.target.checked)}
                    />
                    <span>Esborra també tots els projectes del desplegable ({projects.length})</span>
                  </label>
                )}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    autoFocus
                    className="rounded bg-red-600 px-2 py-0.5 font-medium text-white hover:bg-red-500"
                    onClick={() => clearProject(clearAllProjects && projects.length > 1)}
                  >
                    {clearAllProjects && projects.length > 1 ? "Esborra-ho tot" : "Tanca-ho tot"}
                  </button>
                  <button
                    type="button"
                    className="rounded px-2 py-0.5"
                    style={{ color: T.text }}
                    onClick={downloadZip}
                  >
                    Descarrega ZIP
                  </button>
                  <button
                    type="button"
                    className="rounded px-2 py-0.5"
                    style={{ color: T.textMuted }}
                    onClick={() => { setConfirmClearAll(false); setClearAllProjects(false); }}
                  >
                    Cancel·la
                  </button>
                </div>
              </div>
            )}

            {/* New item input */}
            {showNewItem && (
              <div className="mx-2 mb-1 flex gap-1 items-center">
                {newItemType === "folder"
                  ? <FolderIcon name={newItemName} />
                  : getFileIcon(newItemName || "fitxer")}
                <input
                  autoFocus
                  type="text"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") commitNewItem();
                    if (e.key === "Escape") setShowNewItem(false);
                  }}
                  placeholder={newItemType === "folder" ? "nova-carpeta" : (newItemTarget || "") + "fitxer.html"}
                  className="flex-1 rounded px-2 py-1 font-mono text-xs outline-none"
                  style={{ background: T.bgInput, color: T.text }}
                />
                <button className="rounded bg-primary px-1.5 text-xs text-white" onClick={commitNewItem}>✓</button>
              </div>
            )}

            {/* File tree */}
            <div
              className="flex-1 overflow-y-auto py-1"
              onDragOver={(e) => {
                if (e.dataTransfer?.types?.includes("Files")) {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "copy";
                  if (!dropTarget) handleDragOver("__root__");
                }
              }}
              onDrop={(e) => {
                if (e.dataTransfer?.files?.length > 0 && (!dropTarget || dropTarget === "__root__")) {
                  e.preventDefault();
                  handleDrop(e, "__root__");
                }
              }}
            >
              <FileTreeNode
                node={tree}
                prefix=""
                activeFile={activeFile}
                onSelect={openFile}
                onRename={(path) => { setRenaming(path); setRenameValue(basename(path)); }}
                onDelete={deleteFile}
                renaming={renaming}
                renameValue={renameValue}
                setRenameValue={setRenameValue}
                onRenameCommit={renameFileCommit}
                onRenameCancel={() => setRenaming(null)}
                collapsed={collapsed}
                toggleCollapse={toggleCollapse}
                onAddFile={(prefix) => openAddItem("file", prefix)}
                onDeleteFolder={deleteFolder}
                dragItem={dragItem.current}
                dropTarget={dropTarget}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                th={T}
              />
              {Object.keys(files).length === 0 && folders.length === 0 && (
                <p className="px-3 py-2 text-[11px] leading-snug" style={{ color: T.textMuted }}>
                  L'explorador és buit. Crea un fitxer amb <strong>+</strong>, una carpeta, o
                  arrossega-hi fitxers des de l'ordinador.
                </p>
              )}
              {/* Root drop zone (move to root) */}
              <div
                className={`mt-1 mx-2 h-7 rounded text-[11px] font-mono flex items-center justify-center transition-colors border border-dashed ${
                  dropTarget === "__root__"
                    ? "bg-blue-500/20 text-blue-300 border-blue-400"
                    : ""
                }`}
                style={dropTarget !== "__root__" ? { color: T.dropText, borderColor: "transparent" } : {}}
                onMouseEnter={e => { if (dropTarget !== "__root__") { e.currentTarget.style.borderColor = T.dropBorder; e.currentTarget.style.color = T.textMuted; } }}
                onMouseLeave={e => { if (dropTarget !== "__root__") { e.currentTarget.style.borderColor = "transparent"; e.currentTarget.style.color = T.dropText; } }}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer?.types?.includes("Files")) {
                    e.dataTransfer.dropEffect = "copy";
                  }
                  handleDragOver("__root__");
                }}
                onDragLeave={() => handleDragOver(null)}
                onDrop={(e) => { e.preventDefault(); handleDrop(e, "__root__"); }}
              >
                ↳ Deixa anar a l'arrel
              </div>
            </div>
          </aside>
          <div
            role="separator"
            aria-orientation="vertical"
            title="Arrossega per canviar l'amplada dels fitxers (doble clic per restaurar)"
            onMouseDown={() => setResizing("sidebar")}
            onDoubleClick={() => setSidebarWidth(224)}
            className={`w-1 shrink-0 cursor-col-resize transition-colors ${
              resizing === "sidebar" ? "bg-primary" : "hover:bg-primary/60"
            }`}
            style={{ background: resizing === "sidebar" ? undefined : T.border }}
          />
          </>
        )}

        {/* Editor + Preview */}
        <div ref={mainPaneRef} className="flex flex-1 min-w-0 overflow-hidden">
          {/* Editor */}
          {viewMode !== "preview" && (
            <div
              className={`flex flex-col overflow-hidden min-w-0 ${
                viewMode === "editor" ? "flex-1" : "shrink-0"
              }`}
              style={viewMode === "split" ? { width: `${editorPercent}%` } : undefined}
            >
              {/* Tabs + Actions */}
              <div
                className="flex items-center justify-between border-b"
                style={{ background: T.bg, borderColor: T.border }}
              >
                <div className="flex overflow-x-auto">
                  {openTabs.map((path) => {
                    const file = files[path];
                    if (!file) return null;
                    const isActive = activeFile === path;
                    const tooltipText = project?.name ? `${project.name} • ${file.path}` : file.path;
                    return (
                      <div
                        key={path}
                        className="group flex shrink-0 cursor-pointer items-center gap-1.5 border-r px-3 py-2 font-mono text-xs transition-colors"
                        style={{
                          borderColor: T.border,
                          background: isActive ? T.activeTab : "transparent",
                          color: isActive ? T.activeText : T.textMuted,
                          borderTop: isActive ? `2px solid ${T.tabBorder}` : "2px solid transparent",
                        }}
                        onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = T.hover; e.currentTarget.style.color = T.text; } }}
                        onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = T.textMuted; } }}
                        onClick={() => openFile(path)}
                        title={tooltipText}
                      >
                        {getFileIcon(file.name)}
                        <span className="truncate max-w-[130px]">{file.name}</span>
                        <button
                          type="button"
                          className={`rounded p-0.5 transition-colors ${
                            isActive ? "opacity-70 group-hover:opacity-100" : "opacity-0 group-hover:opacity-70"
                          }`}
                          style={{ color: T.textMuted }}
                          onMouseEnter={e => { e.currentTarget.style.background = T.hover; e.currentTarget.style.color = T.text; }}
                          onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = T.textMuted; }}
                          onClick={(e) => closeTab(path, e)}
                          title="Tanca pestanya"
                        >
                          <X size={11} />
                        </button>
                      </div>
                    );
                  })}
                </div>
                {/* Editor actions: Tancar-ho tot / Maximitzar / Restaurar / Obrir preview */}
                <div className="flex items-center gap-1 px-2 shrink-0">
                  {openTabs.length > 0 && (
                    <button
                      type="button"
                      className="flex items-center gap-1 rounded px-2 py-0.5 text-xs transition-colors"
                      style={{ color: T.textMuted }}
                      onMouseEnter={e => { e.currentTarget.style.background = T.hover; e.currentTarget.style.color = T.text; }}
                      onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = T.textMuted; }}
                      onClick={closeAllTabs}
                      title="Tanca tots els fitxers oberts"
                      aria-label="Tanca tots els fitxers oberts"
                    >
                      <CopyX size={13} />
                      <span className="text-[11px] whitespace-nowrap">Tanca pestanyes</span>
                    </button>
                  )}
                  {viewMode === "editor" && (
                    <button
                      className="flex items-center gap-1 rounded px-2 py-0.5 text-xs transition-colors"
                      style={{ color: T.textMuted }}
                      onMouseEnter={e => { e.currentTarget.style.background = T.hover; e.currentTarget.style.color = T.text; }}
                      onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = T.textMuted; }}
                      onClick={() => setViewMode("split")}
                      title="Obre la vista prèvia"
                    >
                      <Eye size={13} />
                      <span className="hidden md:inline text-[11px]">Resultat</span>
                    </button>
                  )}
                  <button
                    className="rounded p-1 transition-colors"
                    style={{ color: T.textMuted }}
                    onMouseEnter={e => { e.currentTarget.style.background = T.hover; e.currentTarget.style.color = T.text; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = T.textMuted; }}
                    onClick={() => setViewMode((v) => (v === "editor" ? "split" : "editor"))}
                    title={viewMode === "editor" ? "Restaura la vista dividida" : "Maximitza la vista del codi"}
                  >
                    {viewMode === "editor" ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                  </button>
                </div>
              </div>

              {/* Monaco o Visualitzador Multimèdia */}
              <div className="flex-1 overflow-auto bg-[#1e1e1e]">
                {!currentFile ? (
                  <div className="flex h-full flex-col items-center justify-center p-6 text-center text-[#9aa3a0]">
                    <div className="grid h-16 w-16 place-items-center rounded-2xl bg-[#2c3339]/60 text-[#c9d1cd] mb-3">
                      <FileCode size={32} />
                    </div>
                    <p className="font-mono text-sm text-[#c9d1cd]">Cap fitxer obert</p>
                    <p className="text-xs text-[#64748b] mt-1 max-w-xs">
                      Selecciona un fitxer a l'explorador de l'esquerra per visualitzar-lo o editar-lo.
                    </p>
                  </div>
                ) : currentFile.isBinary ? (
                    <div className="flex h-full flex-col items-center justify-center p-6 text-center text-[#c9d1cd]">
                      {/\.(png|jpg|jpeg|gif|webp|svg|ico|bmp|avif)$/i.test(currentFile.name) ? (
                        <div className="flex flex-col items-center gap-4 max-w-lg">
                          <div className="rounded-lg border border-[#2f363b] p-2 bg-[#14181b] shadow-lg max-h-[60vh] max-w-full overflow-hidden flex items-center justify-center">
                            <img
                              src={currentFile.dataUrl || currentFile.content}
                              alt={currentFile.name}
                              className="max-h-[55vh] max-w-full object-contain rounded"
                            />
                          </div>
                          <div className="font-mono text-xs text-[#9aa3a0]">
                            <span className="font-semibold text-white">{currentFile.name}</span>
                            <span className="mx-2">•</span>
                            <span>{currentFile.path}</span>
                          </div>
                          <p className="text-xs text-[#64748b]">
                            Imatge integrada al projecte. Utilitza-la a l'HTML amb <code className="text-[#9dd0b5]">&lt;img src="{currentFile.path}" alt="{currentFile.name}"&gt;</code>.
                          </p>
                        </div>
                      ) : /\.(mp3|wav|ogg|m4a|aac|flac)$/i.test(currentFile.name) ? (
                        <div className="flex flex-col items-center gap-4 max-w-md p-6 rounded-xl border border-[#2f363b] bg-[#14181b] shadow-lg">
                          <div className="grid h-16 w-16 place-items-center rounded-2xl bg-purple-500/20 text-purple-300">
                            <Music size={32} />
                          </div>
                          <div className="font-mono text-xs">
                            <div className="font-semibold text-white text-sm">{currentFile.name}</div>
                            <div className="text-[#9aa3a0] mt-1">{currentFile.path}</div>
                          </div>
                          <audio
                            controls
                            src={currentFile.dataUrl || currentFile.content}
                            className="w-full mt-2"
                          />
                          <p className="text-xs text-[#64748b]">
                            Àudio integrat al projecte. Reprodueix-lo a l'HTML amb <code className="text-[#9dd0b5]">&lt;audio src="{currentFile.path}" controls&gt;&lt;/audio&gt;</code>.
                          </p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-2">
                          <FileText size={48} className="text-[#9aa3a0]" />
                          <span className="font-mono text-sm">{currentFile.name}</span>
                          <span className="text-xs text-[#9aa3a0]">Fitxer binari ({currentFile.path})</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <Editor
                      height="100%"
                      language={currentFile.language}
                      value={currentFile.content}
                      theme={monacoTheme}
                      onChange={(value) => updateFile(activeFile, value ?? "")}
                      options={{
                        fontSize: 13, lineHeight: 1.65,
                        fontFamily: "'JetBrains Mono Variable', 'JetBrains Mono', 'Cascadia Code', Consolas, monospace",
                        minimap: { enabled: false },
                        scrollBeyondLastLine: false,
                        wordWrap: "on", tabSize: 2,
                        automaticLayout: true,
                        bracketPairColorization: { enabled: true },
                        formatOnPaste: true,
                        suggest: { showKeywords: true },
                      }}
                    />
                  )}
              </div>
            </div>
          )}

          {/* Divisor Editor / Preview */}
          {viewMode === "split" && (
            <div
              role="separator"
              aria-orientation="vertical"
              title="Arrossega per canviar l'amplada entre Codi i Resultat (doble clic per restaurar)"
              onMouseDown={() => setResizing("split")}
              onDoubleClick={() => setEditorPercent(50)}
              className={`w-1.5 shrink-0 cursor-col-resize transition-colors ${
                resizing === "split" ? "bg-primary" : "hover:bg-primary/60"
              }`}
              style={{ background: resizing === "split" ? undefined : T.border }}
            />
          )}

          {/* Preview */}
          {viewMode !== "editor" && (
            <div ref={previewPaneRef} className="flex flex-1 min-w-0 flex-col overflow-hidden">
              <div
                className="flex items-center gap-2 border-b px-3 py-2 text-xs"
                style={{ background: T.bg, borderColor: T.border, color: T.text }}
              >
                <span className="font-mono uppercase tracking-wider text-[10px]" style={{ color: T.textMuted }}>Resultat</span>
                {autoRefresh && (
                  <span className="ml-1 inline-flex items-center gap-1 text-[10px]" style={{ color: T.textAccent }}>
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: T.textAccent }} /> en directe
                  </span>
                )}
                {isDirty && !autoRefresh && (
                  <span className="ml-1 inline-flex items-center gap-1 text-[10px] text-yellow-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-yellow-400" /> pendent
                  </span>
                )}
                <div className="ml-auto flex items-center gap-1">
                  {viewMode === "preview" && (
                    <button
                      className="flex items-center gap-1 rounded px-2 py-0.5 text-xs transition-colors mr-1"
                      style={{ color: T.textMuted }}
                      onMouseEnter={e => { e.currentTarget.style.background = T.hover; e.currentTarget.style.color = T.text; }}
                      onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = T.textMuted; }}
                      onClick={() => setViewMode("split")}
                      title="Obre el codi dels fitxers"
                    >
                      <Code size={13} />
                      <span className="hidden md:inline text-[11px]">Codi</span>
                    </button>
                  )}
                  <button
                    className="rounded p-1 transition-colors"
                    style={{ color: T.textMuted }}
                    onMouseEnter={e => { e.currentTarget.style.background = T.hover; e.currentTarget.style.color = T.text; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = T.textMuted; }}
                    onClick={refresh}
                    title="Actualitza"
                  >
                    <RefreshCw size={13} />
                  </button>
                  <button
                    className="rounded p-1 transition-colors"
                    style={{ color: T.textMuted }}
                    onMouseEnter={e => { e.currentTarget.style.background = T.hover; e.currentTarget.style.color = T.text; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = T.textMuted; }}
                    onClick={() => setViewMode((v) => (v === "preview" ? "split" : "preview"))}
                    title={viewMode === "preview" ? "Restaura la vista dividida" : "Maximitza la vista prèvia"}
                  >
                    {viewMode === "preview" ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                  </button>
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-hidden relative">
                {/*
                  `allow-same-origin` és necessari: els exercicis de JavaScript fan servir
                  localStorage i els fitxers del projecte es carreguen com a URL blob:.
                  Contrapartida: el codi de la vista prèvia té accés al localStorage del
                  lloc. Per aïllar-lo del tot caldria servir la vista prèvia des d'un
                  altre domini (p. ex. un subdomini dedicat).
                */}
                <iframe
                  ref={iframeRef}
                  className={`block h-full w-full border-0 bg-white ${resizing ? "pointer-events-none" : ""}`}
                  sandbox="allow-scripts allow-modals allow-forms allow-popups allow-same-origin"
                  srcDoc={previewDoc}
                  title="Vista prèvia del projecte"
                />
              </div>

              {consoleMessages.length > 0 && (
                <>
                  <div
                    role="separator"
                    aria-orientation="horizontal"
                    title="Arrossega per canviar l'alçada de la consola (doble clic per restaurar)"
                    onMouseDown={() => setResizing("console")}
                    onDoubleClick={() => setConsoleHeight(130)}
                    className={`h-1.5 shrink-0 cursor-row-resize transition-colors ${
                      resizing === "console" ? "bg-primary" : "hover:bg-primary/60"
                    }`}
                    style={{ background: resizing === "console" ? undefined : T.border }}
                  />
                  <div
                    className="flex shrink-0 flex-col overflow-hidden"
                    style={{ height: `${consoleHeight}px`, background: T.bgConsole }}
                  >
                    <div
                      className="flex shrink-0 items-center justify-between border-b px-3 py-1"
                      style={{ borderColor: T.border }}
                    >
                      <span className="font-mono text-[10px]" style={{ color: T.textMuted }}>
                        CONSOLA ({consoleMessages.length})
                      </span>
                      <button
                        style={{ color: T.textMuted }}
                        onClick={() => setConsoleMessages([])}
                        title="Neteja la consola"
                      >
                        <X size={11} />
                      </button>
                    </div>
                    <div
                      className="min-h-0 flex-1 overflow-y-auto py-1"
                      style={{ scrollbarWidth: "thin", scrollbarColor: `${T.textMuted} ${T.bgConsole}` }}
                    >
                      {consoleMessages.map((msg, i) => (
                        <div key={i} className={`flex gap-2 px-3 py-0.5 font-mono text-[11px] break-words ${
                          msg.level === "error" ? "text-red-400" : msg.level === "warn" ? "text-yellow-400" : ""
                        }`} style={msg.level === "log" ? { color: T.text } : {}}>
                          <span className="shrink-0" style={{ color: T.textMuted }}>&gt;</span>
                          <span className="min-w-0 whitespace-pre-wrap">{msg.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Status bar */}
      <div className="flex h-6 items-center justify-between border-t border-[#2f363b] bg-primary px-3 font-mono text-[10px] text-primary-foreground">
        <span>Aula HTML Playground</span>
        <span>{currentFile?.language?.toUpperCase() || ""}</span>
      </div>
    </div>
  );
}
