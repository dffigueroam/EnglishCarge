// exporter-node.js
// Exporta cards con protección de correo, ubicación y MAC address (solo Node.js)
// Uso: node exporter-node.js

const fs = require('fs');
const os = require('os');
const path = require('path');
// Dependencia: readline-sync
let readline;
try {
  readline = require('readline-sync');
} catch (e) {
  console.log('\nInstalando dependencia readline-sync...');
  const { execSync } = require('child_process');
  try {
    execSync('npm install readline-sync', { stdio: 'inherit' });
    readline = require('readline-sync');
    console.log('readline-sync instalado correctamente.\n');
  } catch (err) {
    console.error('No se pudo instalar readline-sync automáticamente. Ejecuta: npm install readline-sync');
    process.exit(1);
  }
}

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
  console.log('=== EXPORTADOR PROTEGIDO DE CARDS (Node.js) ===');
  console.log('Este script genera un archivo protegido con correo, ubicación y MAC.');
  console.log('Solo funcionará en la máquina y carpeta donde se ejecute.');
  console.log('');
  console.log('Si ves algún error de dependencias, solo necesitas Node.js (https://nodejs.org)');
  console.log('');
  // ---
  // Leer cards desde archivo o entrada
  let cardsFile = readline.question('Archivo JSON con las cards a exportar: ');
  if (!cardsFile) {
    console.error('Debes indicar el archivo de cards.');
    process.exit(1);
  }
  let cards;
  try {
    cards = JSON.parse(fs.readFileSync(cardsFile, 'utf8'));
  } catch (e) {
    console.error('No se pudo leer o parsear el archivo de cards:', e.message);
    process.exit(1);
  }
  if (!Array.isArray(cards) || !cards.length) {
    console.error('El archivo debe ser un arreglo plano de cards.');
    process.exit(1);
  }
  // Solicitar correo
  let userEmail = '';
  while (!userEmail || !/^\S+@\S+\.\S+$/.test(userEmail)) {
    userEmail = readline.question('Correo electrónico para certificar y proteger el archivo: ');
  }
  // Ubicación
  const fileLocation = path.resolve(process.cwd());
  // MAC
  const mac = getMacAddress();
  if (!mac) {
    console.error('No se pudo obtener la dirección MAC.');
    process.exit(1);
  }
  // Nombre de archivo
  let nombreBase = readline.question('Nombre base para el archivo exportado (sin extensión): ');
  if (!nombreBase) nombreBase = 'practice-cards-export';
  const now = new Date();
  const fecha = now.toISOString().slice(0,10).replace(/-/g, '');
  const hora = now.toTimeString().slice(0,8).replace(/:/g, '');
  const exportData = {
    archivoInteractivo: cardsFile,
    fechaExport: `${fecha}_${hora}`,
    cards,
    certificado: {
      email: userEmail,
      ubicacion: fileLocation,
      mac
    }
  };
  const outFile = `${nombreBase}.json`;
  fs.writeFileSync(outFile, JSON.stringify(exportData, null, 2));
  console.log('Archivo exportado y protegido en:', outFile);
}

if (typeof window !== 'undefined') {
  throw new Error('Este exportador solo puede ejecutarse desde Node.js, no desde el navegador.');
}

main();