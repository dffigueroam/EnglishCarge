// Tokeniza texto y aplica colores según tipo gramatical
function tokenizeToPreview(text, previewId) {
  const preview = document.getElementById(previewId);
  if (!preview) return;
  preview.innerHTML = "";
  if (!text.trim()) return;

  // Procesar por líneas para respetar saltos de línea
  const lines = text.split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (!line.trim()) {
      // Si la línea está vacía, solo agrega un salto de línea
      preview.appendChild(document.createElement("br"));
      return;
    }
    const doc = nlp(line);
    const terms = doc.terms().json();
    let tokens = [];
    let i = 0;
    while (i < terms.length) {
      const phrasal = detectPhrasal(terms, i);
      if (phrasal) {
        tokens.push({ type: "phrasal", text: phrasal.text });
        i += phrasal.jump;
        continue;
      }
      const current = terms[i];
      tokens.push({ type: mapTag(current.terms[0].tags, current.text), text: current.text });
      i++;
    }
    tokens.forEach((token, idx) => {
      const word = cleanWord(token.text);
      // Special handling for 'a': only render as token if surrounded by English words
      if (word === "a") {
        // Check previous and next tokens
        const prev = tokens[idx - 1] ? cleanWord(tokens[idx - 1].text) : null;
        const next = tokens[idx + 1] ? cleanWord(tokens[idx + 1].text) : null;
        const prevIsEnglish = prev && !isLikelySpanishWord(prev) && /^[a-zA-Z]+$/.test(prev);
        const nextIsEnglish = next && !isLikelySpanishWord(next) && /^[a-zA-Z]+$/.test(next);
        if (!prevIsEnglish && !nextIsEnglish) {
          preview.appendChild(document.createTextNode(token.text + " "));
          return;
        }
        // Force rendering as token if surrounded by English words
        const span = document.createElement("span");
        span.className = "token article";
        span.textContent = token.text;
        let meaning = null;
        if (typeof getMeaning === 'function') {
          meaning = getMeaning(word);
        }
        if (meaning) {
          span.title = meaning;
        } else {
          span.title = "Article";
        }
        preview.appendChild(span);
        preview.appendChild(document.createTextNode(" "));
        return;
      }
      // Always render English contractions like I'm, I've, you're, we'll, etc.
      const contractionPattern = /^[a-zA-Z]+['’][a-zA-Z]+$/;
      if (contractionPattern.test(token.text) && !isLikelySpanishWord(word)) {
        const span = document.createElement("span");
        span.className = "token contraction";
        span.textContent = token.text;
        let meaning = null;
        if (typeof getMeaning === 'function') {
          meaning = getMeaning(word);
        }
        if (meaning) {
          span.title = meaning;
        } else {
          span.title = "Contraction";
        }
        preview.appendChild(span);
        preview.appendChild(document.createTextNode(" "));
        return;
      }
      // Only render as token if it's a valid English word (not Spanish, not punctuation, not number).
      // Un phrasal verb tiene espacios ("get up"): antes ese espacio lo descartaba y nunca se coloreaba.
      const lettersOnly = token.type === "phrasal" ? word.replace(/\s+/g, "") : word;
      if (!shouldRenderToken(token.text, token.type) || /[^a-zA-Z]/.test(lettersOnly) || isLikelySpanishWord(word) || word === "") {
        preview.appendChild(document.createTextNode(token.text + " "));
        return;
      }
      const span = document.createElement("span");
      span.className = "token " + token.type;
      span.textContent = token.text;
      let meaning = null;
      if (typeof getMeaning === 'function') {
        meaning = getMeaning(word);
      }
      if (!meaning && token.type === "phrasal" && typeof findPhrasalVerb === 'function') {
        const entry = findPhrasalVerb(word);
        if (entry) meaning = entry.definition_es || entry.definition || null;
      }
      if (meaning) {
        span.title = meaning;
      } else {
        span.title = token.type.charAt(0).toUpperCase() + token.type.slice(1);
      }
      preview.appendChild(span);
      preview.appendChild(document.createTextNode(" "));
    });
    // Si no es la última línea, agregar salto de línea
    if (idx < lines.length - 1) {
      preview.appendChild(document.createElement("br"));
    }
  });
}

// Exponer tokenizeToPreview globalmente
window.tokenizeToPreview = tokenizeToPreview;

// ==============================
// TOKENIZER - ChargeLearn
// Versión estable optimizada
// ==============================

// ==============================
// CONFIGURACIÓN GLOBAL
// ==============================

let phrasalSet = new Set();
let phrasalBase = null;
// Índice forma → entrada: búsqueda instantánea por la base o por cualquier forma
let phrasalIndex = new Map();

// Verbos modales
const modalVerbs = ["can", "could", "may", "might", "must", "shall", "should", "will", "would", "ought"];

// Interjecciones
const interjections = ["hello", "hi", "hey", "well", "wow", "oh", "ah", "oops", "thank", "thanks", "cheers", "blast", "damn", "hell", "goodness", "gracious", "yay", "hooray", "hurray", "alas", "bye", "goodbye", "gosh", "huh", "hmm", "shh", "psst", "ouch", "ow", "ugh", "yuck", "phew", "whew"];

// Conjunciones
const conjunctions = ["and", "or", "but", "nor", "yet", "so", "because", "unless", "until", "while", "since", "although", "though", "whereas", "if", "where"];
let currentPhrasalLevel = 'A1';

async function loadPhrasalData(level = 'A1') {
  try {
    currentPhrasalLevel = level;
    const filePath = `./data/phrasal-data-${level}.json`;
    console.log(`Cargando phrasal verbs para nivel: ${level} desde ${filePath}`);
    
    const response = await fetch(filePath);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    phrasalBase = await response.json();
    buildPhrasalSet();
    console.log(`Phrasal data cargado para ${level}`);
  } catch (error) {
    console.error(`Error cargando phrasal-data-${level}.json:`, error);
    phrasalBase = { phrasal_verbs: [] };
    buildPhrasalSet();
  }
}

// Exponer globalmente para poder recargar según nivel
window.loadPhrasalData = loadPhrasalData;

// Exposición global de phrasalBase para acceso desde el HTML
Object.defineProperty(window, 'phrasalBase', {
  get() {
    return phrasalBase;
  },
  set(value) {
    phrasalBase = value;
  }
});

// Busca un phrasal verb por su base o por cualquiera de sus formas
// ("woke up" encuentra "wake up"). Usa el índice armado al cargar el nivel.
function findPhrasalVerb(phrase) {
  if (!phrasalBase || !phrasalBase.phrasal_verbs) return null;
  const search = (phrase || '').toLowerCase().trim().replace(/\s+/g, ' ');
  if (!search) return null;
  return phrasalIndex.get(search) || null;
}

// Exponer función de búsqueda globalmente
window.findPhrasalVerb = findPhrasalVerb;

// No cargar automáticamente aquí - se llama desde index.html
// cuando el nivel está listo
// loadPhrasalData('A1');

function buildPhrasalSet(){
  phrasalSet.clear();
  phrasalIndex = new Map();

  if(!phrasalBase || !phrasalBase.phrasal_verbs) return;

  const norm = (v) => String(v || '').toLowerCase().trim().replace(/\s+/g, ' ');
  // Primero las bases, para que una base nunca quede tapada por la forma de otra entrada
  phrasalBase.phrasal_verbs.forEach(entry => {
    if (!entry) return;
    const base = norm(entry.base);
    if (base && !phrasalIndex.has(base)) phrasalIndex.set(base, entry);
  });
  phrasalBase.phrasal_verbs.forEach(entry => {
    if (!entry || !Array.isArray(entry.variants)) return;
    entry.variants.forEach(v => {
      const form = norm(v);
      if (!form) return;
      phrasalSet.add(form);
      if (!phrasalIndex.has(form)) phrasalIndex.set(form, entry);
    });
  });

  console.log("Phrasal verbs cargados:", phrasalSet.size);
}

// ==============================
// UTILIDADES
// ==============================

function cleanWord(word){
  return (word || "")
    .toLowerCase()
    .trim()
    .replace(/^[\s"'`“”‘’¿¡()\[\]{}<>.,!?;:]+/, "")
    .replace(/[\s"'`“”‘’¿¡()\[\]{}<>.,!?;:]+$/, "");
}
function mapVocabularyPosToTokenType(pos) {
  const normalized = (pos || "").toLowerCase().trim();
  if (!normalized) return null;

  if (normalized === "phrasal verbs" || normalized === "phrasal") return "phrasal";
  if (normalized === "noun") return "noun";
  if (normalized === "verb") return "verb";
  if (normalized === "adjective") return "adjective";
  if (normalized === "adverb") return "adverb";
  if (normalized === "pronoun") return "pronoun";
  if (normalized === "preposition") return "preposition";
  if (normalized === "modal") return "modal";
  if (normalized === "interrogative") return "interrogative";
  if (normalized === "quantifier") return "quantifier";
  if (normalized === "demonstrative") return "demonstrative";
  if (normalized === "article") return "article";
  if (normalized === "interjection") return "interjection";
  if (normalized === "conjunction") return "conjunction";
  return null;
}

function inferTokenTypeFromVocabulary(word) {
  if (!word) return null;
  if (typeof window.findVocabularyEntry !== "function" || typeof window.detectWordType !== "function") {
    return null;
  }

  const entry = window.findVocabularyEntry(word);
  if (!entry) return null;

  const detectedPos = window.detectWordType(word, entry) || entry.pos || "";
  return mapVocabularyPosToTokenType(detectedPos);
}

const spanishStopWords = new Set([
  "de","la","que","el","en","y","a","los","del","se","las","por","un","para","con","no","una","su","al","lo",
  "como","mas","pero","sus","le","ya","o","este","si","porque","esta","entre","cuando","muy","sin","sobre","tambien",
  "me","hasta","hay","donde","quien","desde","todo","nos","durante","todos","uno","les","ni","contra","otros","ese",
  "eso","ante","ellos","e","esto","mi","antes","algunos","como","donde","cuando","hola","adios","gracias","buenos",
  "dias","buenas","tardes","noches","porfavor","favor","entonces","aunque","mientras","ademas","solo","mis","tus",
  "nuestro","nuestra","vuestro","vuestra","estoy","estas","esta","estamos","estan","fue","fueron","era","eran",
  "ser","estar","tener","hacer","decir","poder","quiero","puedo","debo"
]);

const spanishSuffixes = [
  "cion","ciones","sion","siones","dad","dades","mente","anza","eza","amiento","imientos","imiento",
  "adora","ador","adores","adoras","acion","aciones","oso","osa","osos","osas","ico","ica","icos","icas"
];

function isLikelySpanishWord(word) {
  if (!word) return false;

  // Caracteres tipicos del espanol
  if (/[áéíóúñü¿¡]/i.test(word)) return true;

  // Coincidencia exacta por stopwords
    if (spanishStopWords.has(word)) return true;

  // Lista ampliada de palabras comunes en español
    const extraSpanishWords = new Set([
      "estudiante", "cansado", "doctora", "felices", "feliz", "profesor", "profesora", "escuela", "trabajo", "amigo", "amiga", "familia", "ciudad", "país", "médico", "médica", "cansada", "estudiantes", "doctores", "felicidad", "cansancio",
      // Pronombres y básicos
      "yo", "soy", "ella", "es", "tú", "él", "nosotros", "nosotras", "vosotros", "vosotras", "ellos", "ellas", "usted", "ustedes", "ser", "estar", "fui", "fue", "eres", "somos", "sois", "son", "estoy", "estás", "está", "estamos", "estáis", "están",
      // Verbos comunes
      "estudiar", "trabajar", "vivir", "comer", "beber", "leer", "escribir", "hablar", "escuchar", "aprender", "enseñar", "ayudar", "buscar", "encontrar", "usar", "hacer", "tener", "ir", "venir", "ver", "mirar", "decir", "pensar", "sentir", "querer", "necesitar", "gustar", "llamar", "llevar", "dejar", "tomar", "dar", "poner", "salir", "entrar", "volver", "empezar", "terminar", "abrir", "cerrar", "comprar", "vender", "pagar", "cambiar", "seguir", "recordar", "olvidar", "esperar", "contar", "caminar", "correr", "jugar", "dormir", "despertar", "viajar", "quedarse", "sentarse", "levantarse", "caer", "subir", "bajar", "girar", "parar", "continuar", "mostrar", "explicar", "preguntar", "responder",
      // User requested Spanish words
      "estaba", "fondo", "mujer", "organizando", "antiguos", "mirada",
      "raro", "libro", "buscando", "tarde", "hombre", "tranquila", "mostrador", "acercó", "sonrió", "señaló", "estantería", "miró", "alrededor", "tienda",
      "momento", "sonrisa", "dijo", "mano", "extendiendo",
      "respondió", "La", "asintió", "una", "al",
      "estructura", "tiene", "tres", "partes"
    ]);
  if (extraSpanishWords.has(word)) return true;

  // Heuristica por sufijos frecuentes en espanol
  if (word.length >= 5 && spanishSuffixes.some(suffix => word.endsWith(suffix))) {
    return true;
  }

  return false;
}

function shouldRenderToken(tokenText, tokenType) {
  const cleaned = cleanWord(tokenText);
  if (!cleaned) return false;

  // Si no conocemos el tipo, no tokenizamos.
  if (tokenType === "other" || tokenType === "unknown") return false;

  // En frases multi-palabra, si alguna palabra parece espanol, no tokenizar.
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.some(isLikelySpanishWord)) return false;

  return true;
}

// ==============================
// DETECCIÓN DE PHRASAL VERBS
// ==============================

function detectPhrasal(terms, i) {
  let w1 = cleanWord(terms[i]?.text);
  let w2 = cleanWord(terms[i+1]?.text);
  let w3 = cleanWord(terms[i+2]?.text);

  // --- 3 palabras ---
  if (w1 && w2 && w3) {
    let phrase3 = w1 + " " + w2 + " " + w3;
    if (phrasalSet.has(phrase3)) {
      return { 
        text: terms[i].text + " " + terms[i+1].text + " " + terms[i+2].text, 
        jump: 3 
      };
    }
  }

  // --- 2 palabras ---
  if (w1 && w2) {
    let phrase2 = w1 + " " + w2;
    if (phrasalSet.has(phrase2)) {
      return { 
        text: terms[i].text + " " + terms[i+1].text, 
        jump: 2 
      };
    }
  }

  return null;
}

// ==============================
// MAPEO DE TAGS NLP
// ==============================

function mapTag(tags, word) {

  word = cleanWord(word);
  if (!tags) tags = [];

  const interrogatives = [
    "what","why","which","who","whom","whose","when","where","how"
  ];

  // Pronouns list (subject, object, possessive, reflexive)
  const pronouns = [
    "i","you","he","she","it","we","they",
    "me","him","her","us","them",
    "my","your","his","her","its","our","their",
    "mine","yours","hers","ours","theirs",
    "myself","yourself","himself","herself","itself","ourselves","yourselves","themselves"
  ];

  // Check high-priority categories FIRST (before NLP tags)
  if(interrogatives.includes(word)){
    return "interrogative";
  }
  
  if (interjections.includes(word)) return "interjection";
  
  if (conjunctions.includes(word)) return "conjunction";
  
  const demonstratives = ["that","these","this","those"];
  if (demonstratives.includes(word)) return "demonstrative";

  // Then check NLP tags
  if (tags.includes("Verb")) {
    if (modalVerbs && modalVerbs.includes(word)) return "modal";
    return "verb";
  }

  if (tags.includes("Pronoun") || pronouns.includes(word)) return "pronoun";
  if (tags.includes("Noun")) return "noun";
  if (tags.includes("Adverb")) return "adverb";
  if (tags.includes("Adjective")) return "adjective";
  if (tags.includes("Preposition")) return "preposition";
  
  if (tags.includes("Determiner")) {
    if (["the","a","an"].includes(word)) return "article";
    // Determinantes cuantificadores
    if (["some","any","much","many","few","little","several","all","both","each","every","either","neither","no","enough","less","more","most","none","plenty","such"].includes(word)) return "quantifier";
    return "other";
  }

  // Fallback: si la palabra existe en el vocabulario cargado, usar su POS detectado.
  const vocabType = inferTokenTypeFromVocabulary(word);
  if (vocabType) return vocabType;

  return "other";
}

// ==============================
// TOKENIZADOR PRINCIPAL
// ==============================

function tokenize(){

  const preview = document.getElementById("preview");
  preview.innerHTML = "";

  const text = document.getElementById("paragraph").value;
  const lines = text.split("\n");

  lines.forEach(line => {

    if(line.trim() === ""){
      preview.appendChild(document.createElement("br"));
      return;
    }

    const doc = nlp(line);
    const terms = doc.terms().json();

    let tokens = [];
    let i = 0;

    while(i < terms.length){

      // 1️⃣ Detectar phrasal
      const phrasal = detectPhrasal(terms, i);
      if(phrasal){
        tokens.push({
          type: "phrasal",
          text: phrasal.text
        });
        i += phrasal.jump;
        continue;
      }

      const current = terms[i];
      const next = terms[i+1];
      const w1 = cleanWord(current?.text);

      // 2️⃣ Detectar estructura verbal compuesta
      if(
        next &&
        ["am","is","are","was","were","have","has","had"].includes(w1) &&
        next.terms &&
        next.terms[0].tags.includes("Verb")
      ){
        tokens.push({
          type: "verb-structure",
          text: current.text + " " + next.text
        });
        i += 2;
        continue;
      }


      // Debug: log tags for each word
      console.log('TOKEN DEBUG:', {
        word: current.text,
        tags: current.terms[0].tags
      });

      // 3️⃣ Fallback obligatorio
      tokens.push({
        type: mapTag(current.terms[0].tags, current.text),
        text: current.text
      });

      i++;
    }

    // DEBUG opcional
    console.log("DEBUG tokens:", tokens);

    // ==============================
    // RENDER
    // ==============================


    window.lastTokens = tokens;
    tokens.forEach(token => {
      const word = cleanWord(token.text);

      if (!shouldRenderToken(token.text, token.type)) {
        preview.appendChild(document.createTextNode(token.text + " "));
        return;
      }

      if(!isEnabled || !isEnabled(token.type)){
        preview.appendChild(document.createTextNode(token.text + " "));
        return;
      }

      const span = document.createElement("span");
      span.className = "token " + token.type;
      span.textContent = token.text;


      // Tooltip: solo si está en vocabulario
      let meaning = null;
      if (typeof getMeaning === 'function') {
        meaning = getMeaning(word);
      }
      if (meaning) {
        span.title = meaning;
      } else {
        span.title = token.type.charAt(0).toUpperCase() + token.type.slice(1);
      }

      // Click: open side panel (future)
      span.onclick = function() {
        alert('Tipo: ' + token.type + '\nTexto: ' + token.text);
      };

      preview.appendChild(span);
      preview.appendChild(document.createTextNode(" "));
    });

    preview.appendChild(document.createElement("br"));
  });
}