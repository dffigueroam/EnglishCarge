// empaquetador.js
// Empaqueta exporter-node.js y dependencias en un .exe listo para entregar al usuario final
// Requiere: Node.js y pkg instalado globalmente (npm install -g pkg)

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const ENTRY = 'exporter-node.js';
const OUTPUT = 'exportador-protegido.exe';

if (!fs.existsSync(ENTRY)) {
  console.error('No se encontró exporter-node.js en la carpeta actual.');
  process.exit(1);
}

console.log('Empaquetando exporter-node.js en un .exe...');
try {
  execSync(`pkg ${ENTRY} --output ${OUTPUT} --targets node18-win-x64`, { stdio: 'inherit' });
  console.log(`\n¡Listo! El ejecutable generado es: ${OUTPUT}`);
  console.log('Entrega este archivo .exe junto con los archivos de cards y HTML necesarios.');
} catch (err) {
  console.error('Error al empaquetar:', err.message);
  process.exit(1);
}
