// Prueba del detector de errores de hispanohablantes.
// Uso: npm run probar-detector
// Agrega frases a 'pos' (deben detectarse) o a 'neg' (no deben marcarse).
const path = require('path');
const C = require(path.join(__dirname, '..', 'functions', 'spanish-speaker-check.js'));
const pos = [
  ['I cut my hair at the barbershop yesterday.', 'causative', 'had my hair cut'],
  ['She cuts her hair at the salon every month.', 'causative', 'gets her hair cut'],
  ['We fixed our car at the mechanic.', 'causative', 'had our car fixed'],
  ['I liked it, although.', 'although-end', 'though'],
  ['I have 20 years.', 'age-have', 'I am 20 years old'], ['They have 30 years', 'age-have', 'They are 30 years old'], ['My sister has 25 years', 'age-have', 'My sister is 25 years old'],
  ['My sister has twenty-five years', 'age-have'],
  ["I am agree with you.", 'am-agree', 'agree'],
  ["I'm agree", 'am-agree'],
  ['The people is very friendly.', 'people-is'],
  ['She work in a bank.', 'third-person', 'She works'],
  ['He have a dog.', 'third-person', 'He has'],
  ['My mother watch TV and she study at night.', 'third-person'],
  ["He don't like coffee.", 'he-dont'],
  ['Can you explain me the rule?', 'explain-me'],
  ['She said me the truth.', 'say-me', 'told me'],
  ['Can I make a question?', 'make-question', 'ask a question'],
  ["Let's make a photo.", 'make-question', 'take a photo'],
  ['We make a party on Friday.', 'make-party'],
  ['It depends of the weather.', 'depend-of', 'depends on'],
  ['She is married with Carlos.', 'married-with'],
  ['I think in you every day.', 'think-in'],
  ['This is more better.', 'more-better'],
  ['I live here since three years.', 'since-years', 'for three years'],
  ['We discussed about the plan.', 'discuss-about'],
  ['We arrived to Bogotá.', 'arrive-to'],
  ['According with the news.', 'according-with'],
  ['I go to home at six.', 'go-to-home', 'go home'],
  ['I study in the night.', 'in-the-night'],
  ['I need some informations.', 'uncountable-plural'],
  ['They are differents books.', 'plural-adjective'],
  ['Is very cold today.', 'missing-it', 'It is very'],
  ['I like it. Is very important.', 'missing-it'],
  ["I don't have nothing.", 'double-negative', "I don't have anything"],
  ['Actually I work in Medellín.', 'actually'],
  ['I assist to English classes.', 'assist', 'attend English classes'],
  ["I'm boring at home.", 'bored'],
  ['She is very sensible.', 'sensible'],
  ['I payed the bill.', 'irregular-ed', 'I paid the bill'],
  ['She leaved early.', 'irregular-ed', 'She left early'],
  ['We keeped the change.', 'irregular-ed', 'kept'],
  ['He brough his laptop.', 'irregular-ed', 'brought'],
  ['They buyed a car.', 'irregular-ed', 'bought'],
  ['I have came here before.', 'have-past', 'have come'],
  ['She has drank too much coffee.', 'have-past', 'has drunk'],
  ['I have knew her for years.', 'have-past', 'have known'],
  ["She's never wore that dress.", 'have-past'],
  ['We had already ate.', 'have-past', 'had already eaten'],
  ['I though that it was easy.', 'though-thought', 'I thought that'],
  ['She though about it.', 'though-thought', 'thought about'],
  ['I heart a noise.', 'heart-heard', 'I heard a noise'],
  ['I loss my keys.', 'loss-lost', 'I lost my keys'],
];
const neg = [
  'I liked it, though.',
  'Although it was late, we went out.',
  'It was late, although we were not tired.',
  'I had my hair cut at the barbershop.',
  'She gets her nails done at the salon.',
  'I cut my hair at home.',
  'The barber cut my hair at the barbershop.',
  'I cut the bread.',
  'I am 20 years old.', 'I have lived here for three years.', 'I have two years of experience.', 'Two years ago I moved.',
  'I agree with you.', 'People are friendly.', 'She works in a bank.', 'Does she have a dog?', 'Can he play the guitar?',
  'I want to help her study.', 'Let her go.', 'Why not?', "He doesn't like coffee.", 'Can you explain the rule to me?',
  'Tell me the truth.', 'Can I ask a question?', "Let's take a photo.", 'It depends on the weather.', 'She is married to Carlos.',
  'I think in English now.', 'This is better.', 'I have lived here since 2019.', 'We discussed the plan.', 'We arrived in Bogotá.',
  'According to the news.', 'I go home at six.', 'I study at night.', 'I need some information.', 'They are different books.',
  'It is very cold today.', 'This is very important.', "I don't have anything.", 'I have nothing.', 'Actually, that is wrong.',
  'I attend English classes.', 'Nurses assist doctors.', 'I am bored.', 'The movie is boring.', 'She is sensitive.',
  'What is your name?', 'My name is Ana and I am from Colombia.', 'How do you spell that word?', 'Paddington arrives at a small hotel.',
  'The clerk asks for his name.', 'He spells it slowly.', 'She lives in London and works every day.', 'It is raining.',
  'They have three children.', 'We have twenty minutes.', 'He made me laugh.', 'I saw her dance.',
  'I paid the bill.', 'She left early.', 'I have come here before.', 'She has drunk too much.', 'I have known her for years.',
  'I thought that it was easy.', 'I liked it, though it was long.', 'Even though it rained, we went out.', 'I heard a noise.',
  'My heart is beating fast.', 'The loss was big.', 'I lost my keys.', 'He is broke.', "He's broke.", "She's gone.", 'I went home.', 'She came yesterday.',
  'They had a car.', 'I have a heart of gold.', 'We have a loss this year.',
];
let fail = 0;
for (const [t, id, fix] of pos) {
  const r = C.check(t);
  const hit = r.find(x => x.id === id);
  if (!hit) { console.log('NO DETECTA', id, '|', t, '|', JSON.stringify(r.map(x => x.id))); fail++; continue; }
  if (fix) {
    const corrected = t.slice(0, hit.start) + hit.fix + t.slice(hit.end);
    if (!corrected.includes(fix)) { console.log('ARREGLO RARO', id, '|', t, '->', corrected); fail++; }
  }
}
for (const t of neg) {
  const r = C.check(t);
  if (r.length) { console.log('FALSO POSITIVO', '|', t, '|', JSON.stringify(r.map(x => x.id + ':' + x.text))); fail++; }
}
console.log(fail ? "❌" : "✅", "positivos", pos.length, "negativos", neg.length, "fallas", fail, "reglas", C.rules.length);
if (fail) process.exit(1);
