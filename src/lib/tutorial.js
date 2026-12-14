import html1 from "../data/part1-fonaments.js";
import html2 from "../data/part2-text.js";
import html3 from "../data/part3-contingut.js";
import html4 from "../data/part4-enllacos.js";
import html5 from "../data/part5-multimedia-formularis.js";
import html6 from "../data/part6-html-modern.js";
import html7 from "../data/part7-incrustacio-semantica.js";
import html8 from "../data/part8-accessibilitat-seo.js";
import css1 from "../data/css/part1-fonaments.js";
import css2 from "../data/css/part2-caixa-text.js";
import css3 from "../data/css/part3-efectes.js";
import css4 from "../data/css/part4-avancat.js";
import css5 from "../data/css/part5-modern.js";
import js1 from "../data/js/part1-fonaments.js";
import js2 from "../data/js/part2-dades.js";
import js3 from "../data/js/part3-funcions.js";
import js4 from "../data/js/part4-control.js";
import js5 from "../data/js/part5-dom.js";
import js6 from "../data/js/part6-asincronia.js";
import js7 from "../data/js/part7-oop.js";
import js8 from "../data/js/part8-avancat.js";
import js9 from "../data/js/part9-eines-modernes.js";
import practica1 from "../data/practica/part1-eines.js";
import practica2 from "../data/practica/part2-projectes.js";

/**
 * @typedef {{ slug: string, title: string, summary?: string, exercise?: { brief: string, hint?: string, solution?: string }, sections?: any[], [key: string]: any }} RawChapter
 * @typedef {RawChapter & { number: number, partTitle: string, partIndex: number, course: string, courseLabel: string }} Chapter
 * @typedef {{ index: number, title: string, description?: string, chapters: Chapter[] }} Part
 * @typedef {{ title: string, description?: string, chapters: RawChapter[] }} Source
 * @typedef {{ slug: string, label: string, name: string, tagline: string, description: string, parts: Part[], chapters: Chapter[], total: number }} Course
 */

/**
 * @param {{ slug: string, label: string, name: string, tagline: string, description: string, sources: Source[] }} config
 * @returns {Course}
 */
function buildCourse(config) {
  const chapters = [];

  const parts = config.sources.map((source, index) => {
    const numbered = source.chapters.map((chapter) => {
      const enriched = {
        ...chapter,
        number: chapters.length + 1,
        partTitle: source.title,
        partIndex: index + 1,
        course: config.slug,
        courseLabel: config.label,
      };
      chapters.push(enriched);
      return enriched;
    });

    return {
      index: index + 1,
      title: source.title,
      description: source.description,
      chapters: numbered,
    };
  });

  const { sources, ...meta } = config;
  return { ...meta, parts, chapters, total: chapters.length };
}

export const courses = [
  buildCourse({
    slug: "html",
    label: "HTML",
    name: "Tutorial d'HTML",
    tagline: "L'estructura de la pàgina",
    description:
      "Des del primer document fins als elements semàntics d'HTML5: text, llistes, taules, imatges, formularis, multimèdia i accessibilitat.",
    sources: [html1, html2, html3, html4, html5, html6, html7, html8],
  }),
  buildCourse({
    slug: "css",
    label: "CSS",
    name: "Tutorial de CSS",
    tagline: "L'aspecte i la disposició",
    description:
      "Colors, caixes, tipografia, Flexbox, Grid, responsivitat i animacions: tot el que converteix una estructura en un disseny.",
    sources: [css1, css2, css3, css4, css5],
  }),
  buildCourse({
    slug: "javascript",
    label: "JavaScript",
    name: "Tutorial de JavaScript",
    tagline: "El comportament",
    description:
      "Variables, funcions, objectes, el DOM, esdeveniments i asincronia: el llenguatge que fa que la pàgina respongui.",
    sources: [js1, js2, js3, js4, js5, js6, js7, js8, js9],
  }),
  buildCourse({
    slug: "practica",
    label: "Projectes",
    name: "Desenvolupament Web Pràctic",
    tagline: "Eines, projectes reals i desplegament",
    description:
      "Git, GitHub, VS Code, DevTools, APIs i projectes complets: landing page, portafolis, formulari validat, aplicació de tasques i desplegament a Vercel i GitHub Pages.",
    sources: [practica1, practica2],
  }),
];

/** @type {Record<string, Course>} */
export const courseBySlug = courses.reduce((acc, course) => {
  acc[course.slug] = course;
  return acc;
}, /** @type {Record<string, Course>} */ ({}));

export const totalChapters = courses.reduce((sum, course) => sum + course.total, 0);

/** @param {string} slug */
export function getCourse(slug) {
  return courseBySlug[slug] || null;
}

/** @param {string} courseSlug @param {string} chapterSlug */
export function getChapter(courseSlug, chapterSlug) {
  const course = getCourse(courseSlug);
  if (!course) return null;
  return course.chapters.find((chapter) => chapter.slug === chapterSlug) || null;
}

/** @param {string} courseSlug @param {string} chapterSlug */
export function getNeighbours(courseSlug, chapterSlug) {
  const course = getCourse(courseSlug);
  if (!course) return { prev: null, next: null };

  const index = course.chapters.findIndex((chapter) => chapter.slug === chapterSlug);
  return {
    prev: index > 0 ? course.chapters[index - 1] : null,
    next: index >= 0 && index < course.chapters.length - 1 ? course.chapters[index + 1] : null,
  };
}

/** @param {string} courseSlug @param {string[]} [doneSlugs] */
export function getNextPending(courseSlug, doneSlugs = []) {
  const course = getCourse(courseSlug);
  if (!course) return null;
  return course.chapters.find((chapter) => !doneSlugs.includes(chapter.slug)) || null;
}

// ---------------------------------------------------------------------------
// Versions reduïdes per a les illes de React.
// Astro serialitza dins l'HTML totes les props que rep un component amb
// `client:*`. Si li passem el curs sencer, cada pàgina inclou el contingut de
// tots els capítols. Aquestes funcions retornen només el que cal per pintar.
// ---------------------------------------------------------------------------

/** Enllaç mínim a un capítol (navegació, anterior/següent). */
/** @param {Chapter | null} chapter */
export function toChapterLink(chapter) {
  if (!chapter) return null;
  return { slug: chapter.slug, number: chapter.number, title: chapter.title };
}

/** Dades per a la targeta d'un curs a la portada. */
/** @param {Course} course */
export function toCourseSummary(course) {
  return {
    slug: course.slug,
    label: course.label,
    name: course.name,
    tagline: course.tagline,
    description: course.description,
    total: course.total,
    partsCount: course.parts.length,
  };
}

/** Estructura del curs per a la barra lateral (sense el contingut dels capítols). */
/** @param {Course} course */
export function toCourseNav(course) {
  return {
    slug: course.slug,
    name: course.name,
    parts: course.parts.map((part) => ({
      index: part.index,
      title: part.title,
      chapters: part.chapters.map(toChapterLink),
    })),
  };
}

/** Enllaços de la capçalera del lloc. */
export const navCourses = courses.map(({ slug, label }) => ({ slug, label }));
