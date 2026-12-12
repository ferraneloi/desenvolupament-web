# Pàgina d'Exercicis

## Descripció

S'ha creat una nova secció al lloc web que recopila **tots els exercicis proposats** als cursos d'HTML, CSS i JavaScript. Aquesta pàgina ofereix una vista consolidada de tots els exercicis, organitzats per curs i secció temàtica, amb numeració consistent.

## Ubicació

- **URL**: `/exercicis`
- **Fitxer**: `src/pages/exercicis.astro`
- **Llibreria**: `src/lib/exercicis.js`

## Característiques

### Recopilació automàtica
- Extreu automàticament tots els exercicis dels mòduls de contingut
- Filtra només els capítols que tenen un objecte `exercise` definit
- Manté la sincronització amb el contingut original

### Organització estructurada
- Agrupació per **curs** (HTML, CSS, JavaScript)
- Subdivisió per **blocs temàtics** (parts)
- Numeració consistent: `HTML-1`, `HTML-2`, `CSS-1`, `JAVASCRIPT-1`, etc.

### Presentació visual
- Codis de color per a cada curs:
  - HTML: **taronja**
  - CSS: **blau**
  - JavaScript: **groc**
- Badge amb el número de cada exercici
- Títol del capítol corresponent
- Enunciat complet de l'exercici
- Pista (desplegable) si està disponible
- Enllaç directe al capítol complet

### Accessibilitat
- Sistema de navegació clar
- Enllaços de retorn a la pàgina principal
- Integració amb el Playground
- Responsive design per a tots els dispositius

## Estadístiques (actualitzades)

```
HTML:        34 exercicis
CSS:         30 exercicis
JavaScript:  54 exercicis
─────────────────────────
TOTAL:      118 exercicis
```

## Integració al lloc

### Navegació
S'ha afegit un enllaç a **Exercicis** a:
- Capçalera del lloc (desktop i mòbil)
- Pàgina principal amb secció destacada

### Fitxers modificats
1. **`src/lib/exercicis.js`** (nou)
   - Importa tots els mòduls de contingut
   - Extreu i organitza els exercicis
   - Exporta l'estructura `cursosAmbExercicis`

2. **`src/pages/exercicis.astro`** (nou)
   - Pàgina principal d'exercicis
   - Renderitza tots els exercicis amb numeració
   - Layout consistent amb el disseny del lloc

3. **`src/pages/index.astro`** (modificat)
   - Afegida secció "Exercicis proposats"
   - Enllaç destacat a la nova pàgina

4. **`src/components/site/SiteHeader.jsx`** (modificat)
   - Enllaç "Exercicis" al menú de navegació
   - Disponible en versió desktop i mòbil

## Ús i manteniment

### Afegir nous exercicis
Els exercicis s'afegeixen automàticament des dels fitxers de contingut:
```javascript
// A qualsevol fitxer part*.js
{
  slug: "nom-capitol",
  title: "Títol del capítol",
  // ... altres propietats
  exercise: {
    brief: "Enunciat de l'exercici",
    hint: "Pista opcional"
  }
}
```

### Actualitzar l'estructura
Si s'afegeixen nous mòduls de contingut (per exemple, `part9-*.js`), cal:
1. Importar el mòdul a `src/lib/exercicis.js`
2. Afegir-lo a l'array `parts` del curs corresponent

### Compilació
```bash
npm run build
```
La pàgina es genera automàticament a `/exercicis/index.html`

## Beneficis

✅ **Vista consolidada**: Tots els exercicis en un sol lloc  
✅ **Navegació fàcil**: Accés ràpid des de qualsevol pàgina  
✅ **Seguiment progressiu**: Numeració clara per a cada curs  
✅ **Pràctica selectiva**: L'alumnat pot triar exercicis segons el nivell  
✅ **Referència ràpida**: Consulta sense haver de navegar per tots els capítols  
✅ **Manteniment automàtic**: S'actualitza automàticament amb el contingut

## Notes tècniques

- Els exercicis es processen en temps de compilació (SSG)
- No hi ha estat de progrés individual d'exercicis (futura millora potencial)
- La numeració es genera de forma seqüencial per cada curs
- Els exercicis sense pista no mostren el desplegable corresponent
