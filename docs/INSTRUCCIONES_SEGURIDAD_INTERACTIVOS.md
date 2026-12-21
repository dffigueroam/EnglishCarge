# Instrucciones para Asegurar Archivos Interactivos y Prevenir Clonación

## Objetivo
Asegurar que los archivos interactivos creados con ChargeLearn solo funcionen en las máquinas autorizadas, identificando la MAC address del equipo y evitando su clonación o uso no autorizado.

---

## 1. ¿Por qué proteger los archivos?
- Evita que los archivos exportados sean copiados y usados en equipos no autorizados.
- Permite rastrear el origen y uso de cada archivo interactivo.

## 2. Estrategia de protección
- **Identificación de máquina:** Obtener la MAC address del equipo donde se abre el archivo.
- **Vinculación:** Al crear/exportar el archivo, guardar la MAC address como parte de los metadatos.
- **Verificación:** Al abrir el archivo, comparar la MAC actual con la registrada. Si no coinciden, bloquear el acceso o mostrar advertencia.

## 3. Limitaciones técnicas
- Los navegadores web estándar **NO permiten** acceder directamente a la MAC address por motivos de seguridad y privacidad.
- Solo es posible obtener la MAC address en aplicaciones de escritorio (Electron, Node.js, Python, etc.) o con extensiones/instaladores especiales.

## 4. Alternativas viables en web
- **Fingerprinting avanzado:** Usar técnicas de fingerprinting (combinación de hardware, navegador, SO, IP, etc.) para crear un identificador único, aunque no tan robusto como la MAC.
- **Instalador/Wrapper:** Distribuir los archivos dentro de una app de escritorio (Electron) que sí puede leer la MAC address.
- **Licenciamiento por usuario/correo:** Solicitar correo y validarlo contra un backend al abrir el archivo.

## 5. Ejemplo de implementación (Node.js/Electron)
```js
// Obtener MAC address en Node.js
const os = require('os');
const interfaces = os.networkInterfaces();
let mac = '';
for (const name of Object.keys(interfaces)) {
  for (const iface of interfaces[name]) {
    if (!iface.internal && iface.mac && iface.mac !== '00:00:00:00:00:00') {
      mac = iface.mac;
      break;
    }
  }
}
console.log('MAC address:', mac);
```
- Al exportar, guarda `mac` en los metadatos del archivo.
- Al abrir, verifica que la MAC coincida.

## 6. Ejemplo de fingerprinting en web
```js
// Usar librerías como fingerprintjs2
import Fingerprint2 from 'fingerprintjs2';
Fingerprint2.get(components => {
  const values = components.map(x => x.value);
  const fingerprint = Fingerprint2.x64hash128(values.join(''), 31);
  console.log('Fingerprint:', fingerprint);
});
```
- Guarda el fingerprint al exportar y verifica al abrir.

## 7. Recomendaciones
- Para máxima seguridad, usa una app de escritorio (Electron) o backend propio.
- Informa a los usuarios sobre la recolección de identificadores.
- No confíes solo en la MAC address; combínala con otros factores si es posible.

---
Pasos para proteger tu archivo interactivo
Finaliza y exporta tu archivo interactivo

Asegúrate de que el archivo (por ejemplo, greetings_and_introductions_09_04_2026_1033.html) esté completo y guardado.
Abre la herramienta Protect_contents

Ve a la carpeta Protect_contents.
Haz doble clic en el acceso directo Protect_Contents.lnk para abrir la aplicación protectora.
Selecciona el archivo a proteger

En la interfaz de Protect_contents, busca la opción para seleccionar tu archivo interactivo recién creado.
Carga el archivo HTML exportado.
Configura la protección

Elige el método de protección: por MAC address, fingerprint, correo, etc., según lo permita la herramienta.
Si la herramienta lo solicita, ingresa los datos requeridos (correo, identificador, etc.).
Genera el archivo protegido

Haz clic en el botón para proteger o empaquetar el archivo.
Se generará una versión protegida del archivo, lista para distribuirse solo en las máquinas autorizadas.
Prueba el archivo protegido

Abre el archivo protegido en la máquina autorizada para verificar que funcione correctamente.
Intenta abrirlo en otra máquina para confirmar que la protección funciona.
Distribuye solo el archivo protegido

Comparte únicamente la versión protegida con los usuarios finales



**¿Dudas o necesitas código específico para tu flujo? Abre un issue o contacta al desarrollador.**
