/**
 * Extreu tots els exercicis dels cursos d'HTML, CSS i JavaScript
 * i els organitza per curs i capítol amb numeració consistent.
 */

// Importar els mòduls de contingut d'HTML
import htmlPart1 from '../content/part1-fonaments.js';
import htmlPart2 from '../content/part2-text.js';
import htmlPart3 from '../content/part3-contingut.js';
import htmlPart4 from '../content/part4-enllacos.js';
import htmlPart5 from '../content/part5-multimedia-formularis.js';
import htmlPart6 from '../content/part6-html-modern.js';
import htmlPart7 from '../content/part7-incrustacio-semantica.js';
import htmlPart8 from '../content/part8-accessibilitat-seo.js';

// Importar els mòduls de contingut de CSS
import cssPart1 from '../content/css/part1-fonaments.js';
import cssPart2 from '../content/css/part2-caixa-text.js';
import cssPart3 from '../content/css/part3-efectes.js';
import cssPart4 from '../content/css/part4-avancat.js';
import cssPart5 from '../content/css/part5-modern.js';

// Importar els mòduls de contingut de JavaScript
import jsPart1 from '../content/js/part1-fonaments.js';
import jsPart2 from '../content/js/part2-dades.js';
import jsPart3 from '../content/js/part3-funcions.js';
import jsPart4 from '../content/js/part4-control.js';
import jsPart5 from '../content/js/part5-dom.js';
import jsPart6 from '../content/js/part6-asincronia.js';
import jsPart7 from '../content/js/part7-oop.js';
import jsPart8 from '../content/js/part8-avancat.js';
import jsPart9 from '../content/js/part9-eines-modernes.js';

/**
 * Extreu els exercicis d'un mòdul de contingut
 * @param {Object} part - Mòdul de contingut amb capítols
 * @returns {Array} Capítols amb exercicis
 */
function extractExercises(part) {
  const content = part.default || part;
  return content.chapters
    .filter(chapter => chapter.exercise)
    .map(chapter => ({
      slug: chapter.slug,
      title: chapter.title,
      exercise: chapter.exercise
    }));
}

/**
 * Obté el títol d'un mòdul
 * @param {Object} part - Mòdul de contingut
 * @returns {string} Títol del mòdul
 */
function getTitle(part) {
  return (part.default || part).title;
}

/**
 * Estructura de cursos amb els seus exercicis
 */
export const cursosAmbExercicis = [
  {
    id: 'html',
    name: 'HTML',
    color: 'orange',
    parts: [
      { title: getTitle(htmlPart1), chapters: extractExercises(htmlPart1) },
      { title: getTitle(htmlPart2), chapters: extractExercises(htmlPart2) },
      { title: getTitle(htmlPart3), chapters: extractExercises(htmlPart3) },
      { title: getTitle(htmlPart4), chapters: extractExercises(htmlPart4) },
      { title: getTitle(htmlPart5), chapters: extractExercises(htmlPart5) },
      { title: getTitle(htmlPart6), chapters: extractExercises(htmlPart6) },
      { title: getTitle(htmlPart7), chapters: extractExercises(htmlPart7) },
      { title: getTitle(htmlPart8), chapters: extractExercises(htmlPart8) },
    ]
  },
  {
    id: 'css',
    name: 'CSS',
    color: 'blue',
    parts: [
      { title: getTitle(cssPart1), chapters: extractExercises(cssPart1) },
      { title: getTitle(cssPart2), chapters: extractExercises(cssPart2) },
      { title: getTitle(cssPart3), chapters: extractExercises(cssPart3) },
      { title: getTitle(cssPart4), chapters: extractExercises(cssPart4) },
      { title: getTitle(cssPart5), chapters: extractExercises(cssPart5) },
    ]
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    color: 'yellow',
    parts: [
      { title: getTitle(jsPart1), chapters: extractExercises(jsPart1) },
      { title: getTitle(jsPart2), chapters: extractExercises(jsPart2) },
      { title: getTitle(jsPart3), chapters: extractExercises(jsPart3) },
      { title: getTitle(jsPart4), chapters: extractExercises(jsPart4) },
      { title: getTitle(jsPart5), chapters: extractExercises(jsPart5) },
      { title: getTitle(jsPart6), chapters: extractExercises(jsPart6) },
      { title: getTitle(jsPart7), chapters: extractExercises(jsPart7) },
      { title: getTitle(jsPart8), chapters: extractExercises(jsPart8) },
      { title: getTitle(jsPart9), chapters: extractExercises(jsPart9) },
    ]
  }
];

/**
 * Compta el total d'exercicis de tots els cursos
 */
export function getTotalExercises() {
  return cursosAmbExercicis.reduce((total, curs) => {
    const exercicisDelCurs = curs.parts.reduce((sum, part) => sum + part.chapters.length, 0);
    return total + exercicisDelCurs;
  }, 0);
}
