# 🚀 Guia ràpida: Pàgina d'Exercicis

## Veure la pàgina

### Opció 1: Desenvolupament local
```bash
npm run dev
```
Després obre: `http://localhost:4321/exercicis`

### Opció 2: Compilat
```bash
npm run build
npm run preview
```
Després obre: `http://localhost:4321/exercicis`

## Accedir des del lloc

1. **Des de la capçalera**: Fes clic a "Exercicis" al menú de navegació
2. **Des de l'inici**: Baixa a la secció "Exercicis proposats" i fes clic al botó

## Verificar la implementació

### Comprovar que tot funciona
```bash
# Compilar el projecte
npm run build

# Verificar que la pàgina s'ha generat
ls dist/exercicis/index.html

# Comptar exercicis
# (Aquest script mostra el recompte d'exercicis)
```

### Verificar els 118 exercicis
La pàgina hauria de mostrar:
- 34 exercicis d'HTML (HTML-1 a HTML-34)
- 30 exercicis de CSS (CSS-1 a CSS-30)
- 54 exercicis de JavaScript (JAVASCRIPT-1 a JAVASCRIPT-54)

## Estructura de la pàgina

```
📄 /exercicis
├── 🧡 HTML (34 exercicis)
│   ├── 1. Fonaments de l'HTML
│   ├── 2. Text, color i tipografia
│   ├── 3. Estructures de contingut
│   └── ... (8 seccions en total)
│
├── 💙 CSS (30 exercicis)
│   ├── 1. Fonaments del CSS
│   ├── 2. Model de caixa i tipografia
│   └── ... (5 seccions en total)
│
└── 💛 JavaScript (54 exercicis)
    ├── 1. Fonaments del JavaScript
    ├── 2. Estructures de dades
    └── ... (9 seccions en total)
```

## Característiques principals

✅ **Numeració automàtica**: Cada exercici té un ID únic (HTML-1, CSS-1, etc.)  
✅ **Codis de color**: Taronja per HTML, blau per CSS, groc per JavaScript  
✅ **Enunciats complets**: Amb pistes desplegables quan estan disponibles  
✅ **Enllaços directes**: A cada capítol original  
✅ **Responsive**: Funciona en mòbil, tauleta i escriptori  

## Afegir nous exercicis

Els exercicis s'afegeixen automàticament des dels fitxers de contingut:

```javascript
// A qualsevol src/content/**/part*.js
{
  slug: "nom-capitol",
  title: "Títol del capítol",
  exercise: {
    brief: "Enunciat de l'exercici amb <code>HTML</code>",
    hint: "Pista opcional per ajudar l'alumnat"
  }
}
```

Després de modificar qualsevol fitxer `part*.js`:
```bash
npm run build
```

La pàgina `/exercicis` s'actualitzarà automàticament.

## Solució de problemes

### La pàgina no es genera
```bash
# Netejar i recompilar
rm -rf dist
npm run build
```

### Els exercicis no apareixen
Verifica que els fitxers `part*.js` tenen la propietat `exercise` als capítols:
```javascript
chapters: [
  {
    slug: "...",
    title: "...",
    exercise: { ... }  // ← Això és necessari
  }
]
```

### Error de compilació
Comprova la sintaxi dels fitxers modificats:
```bash
node --check src/lib/exercicis.js
```

## Documentació completa

📖 Consulta `EXERCICIS-INFO.md` per a més detalls tècnics i de manteniment.
