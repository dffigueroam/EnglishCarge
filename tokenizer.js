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
    tokens.forEach(token => {
      const word = cleanWord(token.text);
      const span = document.createElement("span");
      span.className = "token " + token.type;
      span.textContent = token.text;
      let meaning = null;
      if (typeof getMeaning === 'function') {
        meaning = getMeaning(word);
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
// ==============================
// TOKENIZER - ChargeLearn
// Versión estable optimizada
// ==============================

// ==============================
// CONFIGURACIÓN GLOBAL
// ==============================

let phrasalSet = new Set();
let phrasalBase = null;

// Verbos modales
const modalVerbs = ["can", "could", "may", "might", "must", "shall", "should", "will", "would", "ought"];

// Interjecciones
const interjections = ["hello", "hi", "hey", "wow", "oh", "ah", "oops", "thank", "thanks", "cheers", "blast", "damn", "hell", "goodness", "gracious", "yay", "hooray", "hurray", "alas", "bye", "goodbye", "gosh", "huh", "hmm", "shh", "psst", "ouch", "ow", "ugh", "yuck", "phew", "whew"];

// Cargar phrasal-data.json por nivel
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

// Función para buscar phrasal verb por base
function findPhrasalVerb(phrase) {
  if (!phrasalBase || !phrasalBase.phrasal_verbs) return null;
  
  const search = (phrase || '').toLowerCase().trim();
  
  // Buscar coincidencia exacta en base
  const found = phrasalBase.phrasal_verbs.find(pv => 
    (pv.base || '').toLowerCase() === search
  );
  
  return found || null;
}

// Exponer función de búsqueda globalmente
window.findPhrasalVerb = findPhrasalVerb;

// No cargar automáticamente aquí - se llama desde index.html
// cuando el nivel está listo
// loadPhrasalData('A1');

function buildPhrasalSet(){
  phrasalSet.clear();

  if(!phrasalBase || !phrasalBase.phrasal_verbs) return;

  phrasalBase.phrasal_verbs.forEach(entry => {
    entry.variants.forEach(v => {
      phrasalSet.add(v.toLowerCase().trim());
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
    .replace(/[.,!?;:]/g,"")
    .trim();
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
  
  const demonstratives = ["that","these","this","those"];
  if (demonstratives.includes(word)) return "demonstrative";

  // Then check NLP tags
  if (tags.includes("Verb")) {
    if (modalVerbs && modalVerbs.includes(word)) return "modal";
    return "verb";
  }

  if (tags.includes("Noun")) return "noun";
  if (tags.includes("Pronoun") || pronouns.includes(word)) return "pronoun";
  if (tags.includes("Adverb")) return "adverb";
  if (tags.includes("Adjective")) return "adjective";
  if (tags.includes("Preposition")) return "preposition";
  
  if (tags.includes("Determiner")) {
    if (["the","a","an"].includes(word)) return "article";
    // Determinantes cuantificadores
    if (["some","any","much","many","few","little","several","all","both","each","every","either","neither","no","enough","less","more","most","none","plenty","such"].includes(word)) return "quantifier";
    return "other";
  }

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
      if (
        spanishWords.includes(word) &&
        !spanishExceptions.includes(word)
      ) {
        // Mark Spanish words with strikethrough
        const span = document.createElement("span");
        span.className = "token strikethrough";
        span.textContent = token.text;
        preview.appendChild(span);
        preview.appendChild(document.createTextNode(" "));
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