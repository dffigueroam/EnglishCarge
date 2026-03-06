/**
 * FLUJO COMPLETO: Guardado y Recuperación de Credenciales
 * 
 * Este archivo muestra:
 * 1. Guardar credenciales de usuario (primera vez)
 * 2. Recuperar credenciales guardadas (siguientes veces)
 * 3. Usar APIs con credenciales recuperadas
 * 4. Actualizar credenciales y guardarlas
 */

const apiConfig = require('./api-config.js');

console.log('\n' + '='.repeat(70));
console.log('FLUJO DE CREDENCIALES: GUARDAR Y RECUPERAR');
console.log('='.repeat(70) + '\n');

// ============================================================
// PASO 1: PRIMERA VEZ - REGISTRAR Y GUARDAR CREDENCIALES
// ============================================================
console.log('📝 [PASO 1] REGISTRANDO NUEVOS USUARIOS...\n');

try {
  // Usuario 1: Con credenciales completas
  apiConfig.registerUser('alice_admin', {
    email: 'alice@empresa.com',
    myMemoryApiKey: 'alice_mymemory_secret_123',
    languageToolApiKey: 'alice_languagetool_secret_456',
    maxChunkSize: 500,
    delayBetweenRequests: 120,
    language: 'en-US'
  });

  // Usuario 2: Con credenciales parciales
  apiConfig.registerUser('bob_user', {
    email: 'bob@empresa.com',
    myMemoryApiKey: 'bob_mymemory_secret_789',
    // Sin languageToolApiKey
    maxChunkSize: 400,
    delayBetweenRequests: 150,
    language: 'en-US'
  });

  console.log('✅ Usuarios registrados y credenciales GUARDADAS en:\n');
  console.log(`   📁 ${apiConfig.getCredentialsFilePath()}\n`);

} catch (error) {
  console.error('❌ Error:', error.message);
}

// ============================================================
// PASO 2: VER ESTRUCTURA DEL ARCHIVO GUARDADO
// ============================================================
console.log('📄 [PASO 2] CREDENCIALES GUARDADAS EN ARCHIVO:\n');

const fs = require('fs');
const credPath = apiConfig.getCredentialsFilePath();

if (fs.existsSync(credPath)) {
  const content = fs.readFileSync(credPath, 'utf8');
  console.log('Contenido del archivo:');
  console.log(content);
  console.log('');
} else {
  console.log('⚠️ Archivo no existe aún\n');
}

// ============================================================
// PASO 3: SIMULAR NUEVO INICIO - CARGAR CREDENCIALES
// ============================================================
console.log('🔄 [PASO 3] SIMULANDO NUEVO INICIO - CARGANDO CREDENCIALES...\n');

try {
  // Limpiar usuarios en memoria (simular cierre de sesión)
  console.log('   🔴 Cerrando sesión actual...');
  apiConfig.logout();
  
  console.log('   ⏳ Cargando credenciales desde archivo...\n');
  
  // Cargar credenciales guardadas
  const loadedUsers = apiConfig.loadAllSavedUsers();
  
  console.log(`   ✅ ${loadedUsers.length} usuarios cargados\n`);

} catch (error) {
  console.error('❌ Error:', error.message);
}

// ============================================================
// PASO 4: USAR CREDENCIALES CARGADAS
// ============================================================
console.log('👤 [PASO 4] USANDO CREDENCIALES CARGADAS...\n');

try {
  // Iniciar sesión con usuario recuperado
  apiConfig.setCurrentUser('alice_admin');
  
  const aliceUser = apiConfig.getCurrentUser();
  console.log(`   Sesión iniciada: ${aliceUser.username}`);
  console.log(`   📧 Email: ${aliceUser.email}`);
  console.log(`   🔑 MyMemory API Key: ${aliceUser.apiKeys.myMemory.apiKey ? '✓ Configurada' : '✗ No configurada'}`);
  console.log(`   🔑 LanguageTool API Key: ${aliceUser.apiKeys.languageTool.apiKey ? '✓ Configurada' : '✗ No configurada'}`);
  console.log(`   ⏱️ Delay: ${aliceUser.preferences.delayBetweenRequests}ms`);
  console.log(`   📏 Max chunk: ${aliceUser.preferences.maxChunkSize} chars`);
  console.log('');

} catch (error) {
  console.error('❌ Error:', error.message);
}

// ============================================================
// PASO 5: ACTUALIZAR CREDENCIALES
// ============================================================
console.log('🔄 [PASO 5] ACTUALIZANDO CREDENCIALES...\n');

try {
  // Cambiar API key
  apiConfig.updateUserApiKey('alice_admin', 'myMemory', 'alice_mymemory_secret_NEW_456');
  
  // Cambiar preferencia
  apiConfig.updateUserPreference('alice_admin', 'delayBetweenRequests', 200);
  
  console.log('\n✅ Cambios guardados en archivo automáticamente\n');

} catch (error) {
  console.error('❌ Error:', error.message);
}

// ============================================================
// PASO 6: VER TODOS LOS USUARIOS GUARDADOS
// ============================================================
console.log('📊 [PASO 6] LISTADO DE USUARIOS EN SESIÓN:\n');

const usersInSession = apiConfig.listAllUsers();
usersInSession.forEach(user => {
  console.log(`   👤 ${user.username}`);
  console.log(`      📧 Email: ${user.email}`);
  console.log(`      💾 Guardado en archivo: ${user.hasSavedCredentials ? '✓' : '✗'}`);
  console.log(`      📝 Traducción: ${user.stats.translationRequests} requests`);
  console.log('');
});

// ============================================================
// PASO 7: VER USUARIOS EN ARCHIVO
// ============================================================
console.log('💾 [PASO 7] LISTADO DE USUARIOS GUARDADOS EN ARCHIVO:\n');

const savedUsers = apiConfig.listSavedUsers();
savedUsers.forEach(user => {
  console.log(`   👤 ${user.username}`);
  console.log(`      📧 Email: ${user.email}`);
  console.log(`      📅 Creado: ${user.created}`);
  console.log(`      🔄 Actualizado: ${user.updated}`);
  console.log(`      🔑 MyMemory: ${user.hasMyMemoryKey ? '✓' : '✗'}`);
  console.log(`      🔑 LanguageTool: ${user.hasLanguageToolKey ? '✓' : '✗'}`);
  console.log('');
});

// ============================================================
// INFORMACIÓN IMPORTANTE
// ============================================================
console.log('='.repeat(70));
console.log('ℹ️  INFORMACIÓN IMPORTANTE:\n');

console.log('📁 UBICACIÓN DE CREDENCIALES:');
console.log(`   ${apiConfig.getCredentialsFilePath()}\n`);

console.log('⚠️  SEGURIDAD:');
console.log('   • Las credenciales se guardan en JSON plano');
console.log('   • ⚠️ NO subas este archivo a GitHub');
console.log('   • ⚠️ Agrégalo a .gitignore');
console.log('   • Para producción, encripta este archivo\n');

console.log('✅ FLUJO DE USO:');
console.log('   1. Primera vez: apiConfig.registerUser()');
console.log('      → Se guarda automáticamente en credentials/users-credentials.json');
console.log('   2. Siguiente vez: apiConfig.loadAllSavedUsers()');
console.log('      → Carga desde archivo');
console.log('   3. Usar: apiConfig.setCurrentUser()');
console.log('      → Inicia sesión con credenciales guardadas\n');

console.log('='.repeat(70) + '\n');
