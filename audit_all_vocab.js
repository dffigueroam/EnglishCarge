const fs = require('fs');
const path = require('path');

const levels = ['A2', 'B1', 'B2', 'C1', 'C2', 'C3'];

console.log('\n=== AUDIT RESULTS ===\n');

levels.forEach(level => {
  const file = path.join(__dirname, `data/vocabulary-data-${level}.json`);
  if(fs.existsSync(file)) {
    try {
      const data = JSON.parse(fs.readFileSync(file, 'utf8'));
      let missing = 0, generic = 0;
      const vocab = data.vocabulary || [];
      
      vocab.forEach(w => {
        if(!w.origin || !w.origin.trim()) missing++;
        if(w.meanings && w.meanings.length > 0) {
          w.meanings.forEach(m => {
            if(m.definition_en && (m.definition_en.includes('Common') || m.definition_en.includes('Used in'))) {
              generic++;
            }
          });
        }
      });
      
      console.log(`${level}: Total=${vocab.length}, Missing origin=${missing} (${(missing/vocab.length*100).toFixed(1)}%), Generic defs=${generic}`);
    } catch(e) {
      console.log(`${level}: Error parsing - ${e.message}`);
    }
  } else {
    console.log(`${level}: FILE NOT FOUND`);
  }
});
