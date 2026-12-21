// import-practice-cards.js
// Uso: node import-practice-cards.js archivo.json
// Requiere Node.js >=12

const fs = require('fs');
const os = require('os');
const path = require('path');

// Intenta obtener la MAC address de la primera interfaz válida
function getMacAddress() {
  const ifaces = os.networkInterfaces();
  for (const name of Object.keys(ifaces)) {
    for (const iface of ifaces[name]) {
      if (!iface.internal && iface.mac && iface.mac !== '00:00:00:00:00:00') {
        return iface.mac;
      }
    }
  }
  return null;
}

function main() {
  const file = process.argv[2];
  if (!file) {
    console.error('Uso: node import-practice-cards.js archivo.json');
    process.exit(1);
  }
  let raw;
  try {
    raw = fs.readFileSync(file, 'utf8');
  } catch (e) {
    console.error('No se pudo leer el archivo:', e.message);
    process.exit(1);
  }
  let data;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    console.error('El archivo no es un JSON válido:', e.message);
    process.exit(1);
  }
  if (!data.certificado || !data.certificado.email || !data.certificado.ubicacion || !data.certificado.mac) {
    console.error('El archivo no tiene certificación de protección.');
    process.exit(1);
  }
  // Validar correo
  const prompt = require('readline-sync');
  const correo = prompt.question('Introduce el correo certificado para abrir este archivo: ');
  if (correo !== data.certificado.email) {
    console.error('Correo incorrecto. No se puede abrir el archivo.');
    process.exit(1);
  }
  // Validar ubicación
  const ubicacionActual = path.resolve(process.cwd());
  if (ubicacionActual !== path.resolve(path.dirname(file))) {
    console.error('Este archivo solo puede abrirse en la carpeta original donde fue generado.');
    process.exit(1);
  }
  // Validar MAC
  const macActual = getMacAddress();
  if (!macActual || macActual.toLowerCase() !== data.certificado.mac.toLowerCase()) {
    console.error('Este archivo solo puede abrirse en la máquina original donde fue generado.');
    process.exit(1);
  }
  // Validar cards
  if (!Array.isArray(data.cards) || !data.cards.length) {
    console.error('No se encontraron cards válidas en el archivo.');
    process.exit(1);
  }
  console.log('¡Archivo validado correctamente! Cards importadas:', data.cards.length);
  // Aquí puedes guardar, mostrar o procesar las cards como desees
  // Ejemplo: guardar en un archivo local
  fs.writeFileSync('cards-importadas.json', JSON.stringify(data.cards, null, 2));
  console.log('Cards guardadas en cards-importadas.json');
}

main();
