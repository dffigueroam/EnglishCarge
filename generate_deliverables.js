const xlsx = require('xlsx');
const fs = require('fs');
const path = require('path');

function generateDeliverablesFromExcel() {
  const workbook = xlsx.readFile('clientes.xlsx');
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const data = xlsx.utils.sheet_to_json(sheet);

  const outputDir = path.join(__dirname, 'TSend');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir);
  }

  data.forEach((cliente) => {
    if (cliente.MyMemory_API_KEY && cliente.LanguageTool_API_KEY) {
      const content = `
// Archivo personalizado para ${cliente.Nombre}
const MyMemory_API_KEY = "${cliente.MyMemory_API_KEY}";
const LanguageTool_API_KEY = "${cliente.LanguageTool_API_KEY}";
const EMAIL = "${cliente.Correo}";

// Instrucciones: No comparta este archivo con terceros.
`;
      const filePath = path.join(outputDir, `${cliente.Nombre}.js`);
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`Archivo generado: ${filePath}`);
    } else {
      console.log(`Advertencia: El cliente ${cliente.Nombre} no tiene todas las API Keys en el Excel. Archivo no generado.`);
    }
  });
}

console.log("Ejecutando generación de entregables desde Node.js...");
generateDeliverablesFromExcel();
console.log("Generación completada.");