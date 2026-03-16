// encripta.js - Encriptación simple sin dependencias externas

// Función de encriptación básica (XOR)
function encriptar(texto, clave) {
    let xorArr = new Uint8Array(texto.length);
    for (let i = 0; i < texto.length; i++) {
        xorArr[i] = (texto.charCodeAt(i) ^ clave.charCodeAt(i % clave.length)) & 0xFF;
    }
    // Convert Uint8Array to binary string
    let binStr = '';
    for (let i = 0; i < xorArr.length; i++) {
        binStr += String.fromCharCode(xorArr[i]);
    }
    return btoa(binStr); // Codifica en base64
}

// Función de desencriptación básica (XOR)
function desencriptar(textoEncriptado, clave) {
    let texto = atob(textoEncriptado); // Decodifica base64
    let resultado = '';
    for (let i = 0; i < texto.length; i++) {
        resultado += String.fromCharCode(texto.charCodeAt(i) ^ clave.charCodeAt(i % clave.length));
    }
    return resultado;
}

// Exporta como objeto global
window.encripta = {
    encriptar,
    desencriptar
};