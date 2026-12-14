/**
 * Recull tots els exercicis dels cursos d'HTML, CSS i JavaScript
 * i els organitza per curs i bloc amb numeració consistent.
 *
 * Reutilitza l'estructura de `tutorial.js`, així que no cal mantenir
 * una segona llista d'imports quan s'afegeix un fitxer de contingut.
 */
import { getCourse } from './tutorial.js';

/** Cursos que surten a la pàgina /exercicis, amb el color de cada un. */
const CURSOS = [
  { id: 'html', name: 'HTML', color: 'orange' },
  { id: 'css', name: 'CSS', color: 'blue' },
  { id: 'javascript', name: 'JavaScript', color: 'yellow' },
];

export const cursosAmbExercicis = CURSOS.map(({ id, name, color }) => {
  const course = getCourse(id);
  if (!course) throw new Error(`Curs desconegut: ${id}`);
  return {
    id,
    name,
    color,
    parts: course.parts.map((part) => ({
      title: part.title,
      // Només els capítols que tenen exercici.
      chapters: part.chapters.flatMap((chapter) =>
        chapter.exercise
          ? [{ slug: chapter.slug, title: chapter.title, exercise: chapter.exercise }]
          : [],
      ),
    })),
  };
});

/** Compta el total d'exercicis de tots els cursos. */
export function getTotalExercises() {
  return cursosAmbExercicis.reduce(
    (total, curs) => total + curs.parts.reduce((sum, part) => sum + part.chapters.length, 0),
    0,
  );
}
