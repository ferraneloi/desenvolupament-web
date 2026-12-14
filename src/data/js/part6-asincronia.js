export default {
  title: "Asincronia i xarxa",
  description:
    "Codi que espera sense bloquejar: promeses, async/await, peticions HTTP amb fetch i comunicació en temps real.",
  chapters: [
    {
      slug: "promeses",
      title: "Promeses i encadenament",
      summary:
        "Un objecte que representa un resultat futur: pendent, resolt o rebutjat.",
      goals: [
        "Crear i consumir promeses.",
        "Encadenar amb <code>then</code> i gestionar errors amb <code>catch</code>.",
        "Fer servir <code>Promise.all</code> i <code>Promise.allSettled</code>.",
      ],
      sections: [
        {
          title: "Estats d'una promesa",
          body: `
            <p>Una promesa comença <strong>pendent</strong> i acaba <strong>resolta</strong> (amb un valor) o <strong>rebutjada</strong> (amb un error). Un cop acabada, no canvia.</p>
            <p><code>then()</code> rep el valor resolt, <code>catch()</code> l'error i <code>finally()</code> s'executa sempre.</p>
          `,
          lang: "js",
          code: `const espera = (ms, valor) =>
  new Promise((resolve) => setTimeout(() => resolve(valor), ms));

espera(100, "dades carregades")
  .then((resultat) => console.log(resultat))
  .finally(() => console.log("fi"));

const falla = new Promise((resolve, reject) => {
  reject(new Error("Alguna cosa ha fallat"));
});

falla.catch((error) => console.log("Error:", error.message));`,
        },
        {
          title: "Encadenar",
          body: `
            <p>Cada <code>then</code> retorna una promesa nova, i el valor que retornis passa al següent. Si retornes una promesa, s'espera automàticament.</p>
            <p>Un sol <code>catch</code> al final captura els errors de tota la cadena.</p>
          `,
          lang: "js",
          code: `const doble = (n) => new Promise((resolve) => setTimeout(() => resolve(n * 2), 50));

doble(2)
  .then((a) => doble(a))
  .then((b) => {
    console.log("Resultat:", b);
    return b + 1;
  })
  .then((final) => console.log("Final:", final))
  .catch((error) => console.log("Error:", error.message));

Promise.resolve(1)
  .then((n) => {
    throw new Error("trencat al segon pas");
  })
  .catch((e) => console.log("Capturat:", e.message));`,
        },
        {
          title: "Diverses alhora",
          body: `
            <p><code>Promise.all()</code> espera totes i falla si una falla. <code>Promise.allSettled()</code> espera totes i retorna l'estat de cadascuna, sense llançar res.</p>
            <p><code>Promise.race()</code> dona la primera que acabi: útil per posar un temps màxim.</p>
          `,
          lang: "js",
          code: `const valor = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

Promise.all([valor(50, "A"), valor(80, "B")]).then((res) =>
  console.log("Totes:", res)
);

Promise.allSettled([
  valor(30, "ok"),
  Promise.reject(new Error("no")),
]).then((res) => console.log(res.map((r) => r.status)));

Promise.race([valor(20, "ràpid"), valor(200, "lent")]).then((r) =>
  console.log("Guanyadora:", r)
);`,
        },
      ],
      exercise: {
        brief:
          "Crea una funció que retorni una promesa que es resolgui al cap d'un segon i una altra que es rebutgi. Encadena-les i gestiona l'error amb un sol <code>catch</code>.",
        hint: "Recorda que un <code>throw</code> dins d'un <code>then</code> equival a retornar una promesa rebutjada.",
      },
    },
    {
      slug: "async-await",
      title: "async/await i asincronia moderna",
      summary:
        "Escriure codi asíncron com si fos seqüencial, sense perdre el control dels errors.",
      goals: [
        "Declarar funcions <code>async</code>.",
        "Esperar amb <code>await</code>.",
        "Gestionar errors amb <code>try/catch</code>.",
      ],
      sections: [
        {
          title: "La sintaxi",
          body: `
            <p>Una funció <code>async</code> sempre retorna una promesa. Dins seu, <code>await</code> atura l'execució <em>d'aquella funció</em> fins que la promesa es resol, sense bloquejar el navegador.</p>
            <p>És equivalent a encadenar <code>then</code>, però es llegeix de dalt a baix.</p>
          `,
          lang: "js",
          code: `const espera = (ms, valor) =>
  new Promise((resolve) => setTimeout(() => resolve(valor), ms));

async function carrega() {
  console.log("Començo");
  const dades = await espera(100, "resultat");
  console.log("Rebut:", dades);
  return dades.toUpperCase();
}

carrega().then((r) => console.log("Retorn:", r));`,
        },
        {
          title: "Errors",
          body: `
            <p>Amb <code>await</code> els errors es capturen amb <code>try/catch</code>, igual que el codi síncron. Si no els captures, la promesa resultant queda rebutjada.</p>
            <p>No barregis <code>await</code> sense <code>try</code> dins d'un bucle si una fallada no ha d'aturar-ho tot.</p>
          `,
          lang: "js",
          code: `async function divideix(a, b) {
  if (b === 0) throw new Error("Divisió per zero");
  return a / b;
}

async function prova() {
  try {
    console.log(await divideix(10, 2));
    console.log(await divideix(10, 0));
  } catch (error) {
    console.log("Capturat:", error.message);
  } finally {
    console.log("Sempre s'executa");
  }
}

prova();`,
        },
        {
          title: "En sèrie o en paral·lel",
          body: `
            <p>Dos <code>await</code> seguits s'executen en sèrie: el segon espera el primer. Si són independents, llança'ls alhora i espera amb <code>Promise.all</code>.</p>
            <p>La diferència pot ser de segons en una pàgina real.</p>
          `,
          lang: "js",
          code: `const valor = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

async function sequencial() {
  const a = await valor(100, "A");
  const b = await valor(100, "B");
  return a + b;
}

async function enParallel() {
  const [a, b] = await Promise.all([valor(100, "A"), valor(100, "B")]);
  return a + b;
}

Promise.all([sequencial(), enParallel()]).then((r) => console.log(r));`,
          note: "Dins d'un <code>forEach</code>, <code>await</code> no espera: el <code>forEach</code> no és asíncron. Fes servir un <code>for...of</code> o <code>Promise.all(map)</code>.",
        },
      ],
      exercise: {
        brief:
          "Escriu una funció asíncrona que esperi dues promeses independents en paral·lel i una tercera que depengui del resultat de les dues.",
        hint: "Combina <code>Promise.all</code> amb un <code>await</code> posterior.",
      },
    },
    {
      slug: "fetch-api",
      title: "Fetch API i peticions HTTP",
      summary:
        "Demanar dades a un servidor, comprovar la resposta i mostrar-ne el resultat.",
      goals: [
        "Fer una petició amb <code>fetch</code>.",
        "Comprovar <code>response.ok</code> abans de llegir.",
        "Mostrar estats de càrrega i error.",
      ],
      sections: [
        {
          title: "Una petició GET",
          body: `
            <p><code>fetch(url)</code> retorna una promesa amb la resposta. Important: <code>fetch</code> <strong>no</strong> rebutja amb un 404 o un 500: cal mirar <code>response.ok</code>.</p>
            <p><code>response.json()</code> llegeix el cos com a JSON i també és una promesa.</p>
          `,
          lang: "js",
          code: `async function carregaUsuaris() {
  const resposta = await fetch("https://jsonplaceholder.typicode.com/users");

  if (!resposta.ok) {
    throw new Error("Error HTTP " + resposta.status);
  }

  const usuaris = await resposta.json();
  console.log(usuaris.length);
  console.log(usuaris[0].name);
}

carregaUsuaris().catch((error) => console.log(error.message));`,
        },
        {
          title: "Enviar dades",
          body: `
            <p>Per enviar dades: <code>method</code>, <code>headers</code> i <code>body</code>. El cos ha de ser text, per això es converteix l'objecte amb <code>JSON.stringify</code>.</p>
            <p>I sempre comprova l'estat de la resposta abans de donar l'operació per bona.</p>
          `,
          lang: "js",
          code: `async function creaUsuari(dades) {
  const resposta = await fetch("https://jsonplaceholder.typicode.com/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dades),
  });

  if (!resposta.ok) throw new Error("No s'ha pogut crear");

  return resposta.json();
}

creaUsuari({ name: "Ada", email: "ada@escola.cat" })
  .then((u) => console.log("Creat:", u.name))
  .catch((e) => console.log(e.message));`,
        },
        {
          title: "Carregar i mostrar",
          body: `
            <p>El flux complet té tres estats: carregant, error i dades. Pinta sempre els tres: una pàgina en blanc mentre espera sembla trencada.</p>
          `,
          lang: "html",
          code: `<button id="carrega">Carrega usuaris</button>
<p id="estat"></p>
<ul id="llista"></ul>

<script>
  const estat = document.getElementById("estat");
  const llista = document.getElementById("llista");

  document.getElementById("carrega").addEventListener("click", async () => {
    estat.textContent = "Carregant…";
    llista.replaceChildren();

    try {
      const resposta = await fetch("https://jsonplaceholder.typicode.com/users");
      if (!resposta.ok) throw new Error("Error " + resposta.status);

      const usuaris = await resposta.json();
      estat.textContent = usuaris.length + " usuaris";

      usuaris.slice(0, 5).forEach((u) => {
        const li = document.createElement("li");
        li.textContent = u.name;
        llista.append(li);
      });
    } catch (error) {
      estat.textContent = "No s'han pogut carregar: " + error.message;
    }
  });
</script>`,
        },
      ],
      exercise: {
        brief:
          "Carrega una llista de dades d'una API pública i mostra-la, amb missatge de càrrega i missatge d'error si falla la petició.",
        hint: "Comprova <code>response.ok</code> i embolcalla-ho tot en un <code>try/catch</code>.",
      },
    },
    {
      slug: "temps-real",
      title: "Comunicació en temps real: WebSockets i SSE",
      summary:
        "Quan no n'hi ha prou amb demanar dades amb <code>fetch</code>: connexions persistents amb <code>EventSource</code> i <code>WebSocket</code>.",
      goals: [
        "Entendre la diferència entre peticions HTTP puntuals i connexions en temps real.",
        "Rebre actualitzacions del servidor amb Server-Sent Events (<code>EventSource</code>).",
        "Obrir una connexió bidireccional amb <code>WebSocket</code>.",
      ],
      sections: [
        {
          title: "Server-Sent Events (SSE) amb EventSource",
          body: `
            <p>Amb <code>fetch</code> és el client qui sempre inicia la conversa. Amb <strong>Server-Sent Events (SSE)</strong>, el servidor manté oberta una connexió HTTP i envia esdeveniments al navegador cada vegada que hi ha novetats (per exemple, un comptador en directe, notificacions o cotitzacions).</p>
            <p>La informació viatja en una sola direcció (servidor ➜ client) i l'API nativa del navegador és <code>EventSource</code>, que fins i tot es reconnecta sola si cau la xarxa.</p>
          `,
          lang: "js",
          code: `const font = new EventSource("https://exemple.cat/api/esdeveniments");

font.addEventListener("message", (event) => {
  console.log("Dada rebuda del servidor:", event.data);
});

font.addEventListener("error", () => {
  console.log("S'ha perdut la connexió SSE (reintentant...)");
});

// Quan ja no calgui escoltar més:
// font.close();`,
        },
        {
          title: "WebSockets: comunicació bidireccional",
          body: `
            <p>A diferència de SSE, <strong>WebSocket</strong> (<code>ws://</code> o <code>wss://</code>) obre un canal permanent i <strong>bidireccional</strong>: tant el servidor com el client poden enviar missatges en qualsevol moment.</p>
            <p>És la tecnologia ideal per a xats en temps real, edició col·laborativa o jocs multijugador.</p>
          `,
          lang: "js",
          code: `const socket = new WebSocket("wss://ws.postman-echo.com/raw"); // servidor d'eco de proves

socket.addEventListener("open", () => {
  console.log("Connexió WebSocket oberta");
  socket.send(JSON.stringify({ usuari: "Ada", missatge: "Hola a tothom!" }));
});

socket.addEventListener("message", (event) => {
  console.log("Missatge rebut:", event.data);
});

socket.addEventListener("error", (err) => {
  console.error("Error al WebSocket:", err);
});

socket.addEventListener("close", () => {
  console.log("Connexió tancada");
});`,
        },
      ],
      exercise: {
        brief:
          "Explica en quins casos escolliries <code>fetch</code>, quan <code>EventSource</code> (SSE) i quan <code>WebSocket</code>, i escriu el client mínim per subscriure's a un canal de notificacions.",
        hint: "Pensa en si el client només escolta (SSE), si només demana un cop (<code>fetch</code>) o si envia i rep contínuament (<code>WebSocket</code>).",
      },
    },
  ],
};