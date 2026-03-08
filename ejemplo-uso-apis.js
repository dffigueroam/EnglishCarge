/**
 * EJEMPLO DE USO: Sistema de APIs con Autenticación por Usuario
 * 
 * Este archivo muestra cómo:
 * 1. Registrar usuarios con sus credenciales
 * 2. Hacer llamadas a las APIs con credenciales por usuario
 * 3. Rastrear uso por usuario
 */

const apiConfig = require('./api-config.js');
const translationAPI = require('./api-translation.js');
const grammarAPI = require('./api-grammar.js');

// ============================================================
// EJEMPLO 1: Registrar Usuarios
// ============================================================
console.log('\n📝 ========== REGISTRANDO USUARIOS ==========\n');

try {
  // Registrar usuario 1: Juan con credenciales de MyMemory
  apiConfig.registerUser('juan_perez', {
    email: 'juan@ejemplo.com',
    myMemoryApiKey: 'juan_mymemory_key_12345',  // Opcional
    languageToolApiKey: null,  // No tiene API key
    maxChunkSize: 450,
    delayBetweenRequests: 150,  // 150ms delay para Juan
    language: 'en-US'
  });

  // Registrar usuario 2: María con credenciales diferentes
  apiConfig.registerUser('maria_garcia', {
    email: 'maria@ejemplo.com',
    myMemoryApiKey: 'maria_mymemory_key_67890',
    languageToolApiKey: 'maria_languagetool_key_xyz',
    maxChunkSize: 500,
    delayBetweenRequests: 100,  // 100ms delay para María
    language: 'en-US'
  });

  // Registrar usuario 3: Carlos (sin credenciales, usará públicas)
  apiConfig.registerUser('carlos_lopez', {
    email: 'carlos@ejemplo.com',
    maxChunkSize: 450,
    delayBetweenRequests: 200,  // 200ms delay más conservador
    language: 'en-US'
  });

  console.log('✅ Todos los usuarios registrados exitosamente\n');
} catch (error) {
  console.error('❌ Error al registrar usuario:', error.message);
}

// ============================================================
// EJEMPLO 2: Iniciar Sesión y Usar APIs
// ============================================================
console.log('\n🔐 ========== INICIANDO SESIÓN ==========\n');

try {
  // Juan inicia sesión
  apiConfig.setCurrentUser('juan_perez');
  console.log('✅ Sesión iniciada para Juan\n');
} catch (error) {
  console.error('❌ Error:', error.message);
}

// ============================================================
// EJEMPLO 3: Llamar a API de Traducción (con usuario autenticado)
// ============================================================
console.log('\n🌍 ========== EJEMPLOS DE TRADUCCIÓN ==========\n');

async function demostrarTraduccion() {
  try {
    // Traducción como Juan
    const textToTranslate = "Hola, ¿cómo estás?";
    console.log(`📝 Texto original: "${textToTranslate}"`);
    
    const translated = await translationAPI.translateText(
      'juan_perez',      // Username
      textToTranslate,   // Texto
      'es',              // Desde español
      'en'               // A inglés
    );
    
    console.log(`✅ Traducido: "${translated}"\n`);

    // Cambiar a otra sesión
    apiConfig.setCurrentUser('maria_garcia');
    
    const textToTranslate2 = "Buenos días a todos";
    const translated2 = await translationAPI.translateText(
      'maria_garcia',
      textToTranslate2,
      'es',
      'en'
    );
    
    console.log(`✅ Traducido (María): "${translated2}"\n`);

  } catch (error) {
    console.error('❌ Error en traducción:', error.message);
  }
}

// ============================================================
// EJEMPLO 4: Llamar a API de Gramática (con usuario autenticado)
// ============================================================
console.log('\n🔍 ========== EJEMPLOS DE VALIDACIÓN GRAMATICAL ==========\n');

async function demostrarGramatica() {
  try {
    // Validación como Juan
    const textToCheck = "She have a cat";
    console.log(`📝 Texto a validar: "${textToCheck}"`);
    
    const errors = await grammarAPI.checkGrammarWithLanguageTool(
      'juan_perez',      // Username
      textToCheck
    );
    
    if (errors.length > 0) {
      console.log(`🔴 Se encontraron ${errors.length} error(es):`);
      errors.forEach((err, idx) => {
        console.log(`   ${idx + 1}. ${err.message}`);
        if (err.suggestions.length > 0) {
          console.log(`      💡 Sugerencias: ${err.suggestions.join(', ')}`);
        }
      });
    } else {
      console.log('✅ Texto correcto\n');
    }

    // Cambiar a otra sesión
    apiConfig.setCurrentUser('maria_garcia');
    
    const textToCheck2 = "The dog is running";
    const errors2 = await grammarAPI.checkGrammarWithLanguageTool(
      'maria_garcia',
      textToCheck2
    );
    
    console.log(`\n📝 Validación (María): "${textToCheck2}"`);
    if (errors2.length === 0) {
      console.log('✅ Texto correcto\n');
    }

  } catch (error) {
    console.error('❌ Error en validación gramatical:', error.message);
  }
}

// ============================================================
// EJEMPLO 5: Ver Estadísticas de Usar (TRACKING)
// ============================================================
console.log('\n📊 ========== ESTADÍSTICAS DE USO ==========\n');

async function mostrarEstadisticas() {
  const usuarios = apiConfig.listAllUsers();
  
  usuarios.forEach(usuario => {
    console.log(`👤 Usuario: ${usuario.username}`);
    console.log(`   📧 Email: ${usuario.email}`);
    console.log(`   📅 Registrado: ${usuario.created}`);
    console.log(`   📊 Solicitudes de traducción: ${usuario.stats.translationRequests}`);
    console.log(`   🔍 Solicitudes de gramática: ${usuario.stats.grammarRequests}`);
    console.log(`   📝 Caracteres totales traducidos: ${usuario.stats.totalCharactersTranslated}`);
    console.log(`   ⏰ Último uso: ${usuario.stats.lastUsed}`);
    console.log('');
  });
}

// ============================================================
// EJEMPLO 6: Actualizar Configuración de Usuario
// ============================================================
console.log('\n⚙️ ========== ACTUALIZANDO CONFIGURACIÓN ==========\n');

try {
  // Actualizar API key de Juan
  apiConfig.updateUserApiKey('juan_perez', 'myMemory', 'nueva_api_key_xyz');
  
  // Actualizar delay de María
  apiConfig.updateUserPreference('maria_garcia', 'delayBetweenRequests', 250);
  
  console.log('✅ Configuración actualizada\n');
} catch (error) {
  console.error('❌ Error:', error.message);
}

// ============================================================
// EJECUTAR DEMOSTRACIONES
// ============================================================

async function ejecutarDemo() {
  console.log('\n' + '='.repeat(60));
  console.log('DEMOSTRACION DEL SISTEMA DE APIS CON AUTENTICACION POR USUARIO');
  console.log('='.repeat(60));
  
  // Descomentar para ejecutar demostraciones
  // Nota: Necesita endpoints reales de API
  
  // await demostrarTraduccion();
  // await demostrarGramatica();
  
  mostrarEstadisticas();
  
  console.log('\n' + '='.repeat(60));
  console.log('✅ Demo completada');
  console.log('='.repeat(60) + '\n');
}

// Ejecutar si se llama directamente
if (require.main === module) {
  ejecutarDemo().catch(error => {
    console.error('❌ Error en demo:', error);
    process.exit(1);
  });
}

module.exports = {
  demostrarTraduccion,
  demostrarGramatica,
  mostrarEstadisticas
};
