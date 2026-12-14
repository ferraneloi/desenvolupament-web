import { useTotalProgress } from "../../lib/progress.js";
import { useEffect, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { openPlaygroundPopup } from "../../lib/openPlayground.js";

const THEME_KEY = "aula-theme";

function ThemeToggle() {
  // Es llegeix després de muntar per no trencar la hidratació:
  // el servidor no sap quin tema té l'usuari.
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch {
      /* emmagatzematge no disponible */
    }
    setDark(next);
  }

  const label = dark ? "Activa el mode clar" : "Activa el mode fosc";
  return (
    <button
      type="button"
      onClick={toggle}
      className="rounded-lg p-2 text-foreground/70 transition-colors hover:bg-secondary hover:text-foreground"
      aria-label={label}
      title={label}
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

/**
 * @param {{ courses: { slug: string, label: string }[], totalChapters: number }} props
 */
export default function SiteHeader({ courses = [], totalChapters = 0 }) {
  const done = useTotalProgress();
  const [mobileOpen, setMobileOpen] = useState(false);

  const base =
    "rounded-lg px-3 py-1.5 text-sm text-foreground/65 transition-colors hover:bg-secondary hover:text-foreground";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <a href="/" className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary font-mono text-[11px] font-medium text-primary-foreground">
            {"</>"}
          </span>
          <span className="font-heading text-[1.15rem] font-semibold tracking-tight">Desenvolupament Web</span>
        </a>

        {/* Desktop nav */}
        <nav className="ml-auto hidden items-center gap-1 sm:flex" aria-label="Navegació principal">
          <a href="/" className={base}>Inici</a>
          {courses.map((course) => (
            <a key={course.slug} href={`/${course.slug}`} className={base}>
              {course.label}
            </a>
          ))}
          <a href="/exercicis" className={base}>Exercicis</a>
          <a
            href="/playground"
            target="_blank"
            rel="noopener noreferrer"
            className={base}
            onClick={(e) => {
              e.preventDefault();
              openPlaygroundPopup("/playground");
            }}
          >
            Playground
          </a>
          <a href="/#enllacos" className={base}>Enllaços</a>
        </nav>

        {/* Progress badge */}
        <span className="hidden items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground lg:inline-flex">
          <span className="font-mono text-foreground">
            {done}/{totalChapters}
          </span>
          capítols fets
        </span>

        <div className="ml-auto flex items-center gap-1 sm:ml-0">
          <ThemeToggle />
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          className="rounded-lg p-2 text-foreground/70 hover:bg-secondary sm:hidden"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Menú"
          aria-expanded={mobileOpen}
          aria-controls="menu-mobil"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <div id="menu-mobil" className="border-t border-border bg-background px-4 py-3 sm:hidden">
          <nav className="flex flex-col gap-1" aria-label="Navegació principal">
            <a href="/" className={base} onClick={() => setMobileOpen(false)}>Inici</a>
            {courses.map((course) => (
              <a
                key={course.slug}
                href={`/${course.slug}`}
                className={base}
                onClick={() => setMobileOpen(false)}
              >
                {course.label}
              </a>
            ))}
            <a href="/exercicis" className={base} onClick={() => setMobileOpen(false)}>
              Exercicis
            </a>
            <a
              href="/playground"
              target="_blank"
              rel="noopener noreferrer"
              className={base}
              onClick={(e) => {
                e.preventDefault();
                setMobileOpen(false);
                openPlaygroundPopup("/playground");
              }}
            >
              Playground
            </a>
            <a href="/#enllacos" className={base} onClick={() => setMobileOpen(false)}>
              Enllaços
            </a>
          </nav>
          <div className="mt-3 border-t border-border pt-3 text-xs text-muted-foreground">
            <span className="font-mono text-foreground">{done}/{totalChapters}</span> capítols fets
          </div>
        </div>
      )}
    </header>
  );
}

