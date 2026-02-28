// ==============================
// TOKENIZER - ChargeLearn
// Versión estable optimizada
// ==============================

// ==============================
// CONFIGURACIÓN GLOBAL
// ==============================

let phrasalSet = new Set();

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

  if(interrogatives.includes(word)){
    return "interrogative";
  }

  if (tags.includes("Verb")) {
    if (modalVerbs && modalVerbs.includes(word)) return "modal";
    return "verb";
  }

  if (tags.includes("Noun")) return "noun";
  if (tags.includes("Pronoun") || pronouns.includes(word)) return "pronoun";
  if (tags.includes("Adverb")) return "adverb";
  if (tags.includes("Adjective")) return "adjective";
  if (tags.includes("Preposition")) return "preposition";


  // Always treat demonstratives as 'demonstrative'
  const demonstratives = ["that","these","this","those"];
  if (demonstratives.includes(word)) return "demonstrative";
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

    tokens.forEach(token => {

      if(!isEnabled || !isEnabled(token.type)){
        preview.appendChild(document.createTextNode(token.text + " "));
        return;
      }

      const span = document.createElement("span");
      span.className = "token " + token.type;
      span.textContent = token.text;

      preview.appendChild(span);
      preview.appendChild(document.createTextNode(" "));
    });

    preview.appendChild(document.createElement("br"));
  });
}