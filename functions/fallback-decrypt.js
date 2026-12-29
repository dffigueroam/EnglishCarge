// fallback-decrypt.js
// Descifrado sin WebCrypto para el archivo exportado.
//
// Chrome solo ofrece crypto.subtle en páginas "seguras" (https, localhost, file://).
// En el celular la lección se abre desde WhatsApp o Archivos con una dirección
// content://, que no lo es, y crypto.subtle no existe. Esta función hace lo mismo
// en JavaScript puro: PBKDF2-HMAC-SHA256 (150.000 vueltas) → AES-256-GCM.
// No verifica la etiqueta GCM (los últimos 16 bytes): solo descifra.
//
// exporter.js la inyecta en el archivo con toString(); no depende de nada externo.
function chargeLearnFallbackDecrypt(secretText, saltBytes, ivBytes, dataBytes, iterations, onProgress) {
  'use strict';
  // Si se pasa onProgress(pct), trabaja por tramos, devuelve una Promise y avisa el avance (0–100).
  // Sin onProgress es síncrona y devuelve el texto (así la prueban los scripts).
  function utf8Encode(str) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str);
    var bin = unescape(encodeURIComponent(str)), out = new Uint8Array(bin.length);
    for (var q = 0; q < bin.length; q++) out[q] = bin.charCodeAt(q);
    return out;
  }
  function utf8Decode(bytes) {
    if (typeof TextDecoder !== 'undefined') return new TextDecoder().decode(bytes);
    var bin = '', CH = 0x8000;
    for (var q = 0; q < bytes.length; q += CH) bin += String.fromCharCode.apply(null, bytes.subarray(q, q + CH));
    return decodeURIComponent(escape(bin));
  }
  // ── SHA-256 ──────────────────────────────────────────────
  var K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2]);
  var IV0 = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  var W = new Uint32Array(64);

  function compress(H, block, off) {
    var i, t1, t2;
    for (i = 0; i < 16; i++) {
      W[i] = (block[off + 4 * i] << 24) | (block[off + 4 * i + 1] << 16) | (block[off + 4 * i + 2] << 8) | block[off + 4 * i + 3];
    }
    for (i = 16; i < 64; i++) {
      var x = W[i - 15], y = W[i - 2];
      var s0 = ((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3);
      var s1 = ((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0;
    }
    var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
    for (i = 0; i < 64; i++) {
      var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      var ch = (e & f) ^ (~e & g);
      t1 = (h + S1 + ch + K[i] + W[i]) | 0;
      var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      var maj = (a & b) ^ (a & c) ^ (b & c);
      t2 = (S0 + maj) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
    H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
  }
  // Hash de "prefijo de 64 bytes ya comprimido en state" + msg
  function finish(state, msg, prefixLen) {
    var H = state.slice();
    var total = prefixLen + msg.length;
    var padLen = ((msg.length + 9 + 63) >> 6) << 6;
    var buf = new Uint8Array(padLen);
    buf.set(msg); buf[msg.length] = 0x80;
    var bits = total * 8;
    buf[padLen - 4] = (bits >>> 24) & 255; buf[padLen - 3] = (bits >>> 16) & 255;
    buf[padLen - 2] = (bits >>> 8) & 255; buf[padLen - 1] = bits & 255;
    buf[padLen - 5] = Math.floor(bits / 4294967296) & 255;
    for (var o = 0; o < padLen; o += 64) compress(H, buf, o);
    var out = new Uint8Array(32);
    for (var i = 0; i < 8; i++) { out[4 * i] = H[i] >>> 24; out[4 * i + 1] = (H[i] >>> 16) & 255; out[4 * i + 2] = (H[i] >>> 8) & 255; out[4 * i + 3] = H[i] & 255; }
    return out;
  }
  function sha256(msg) { return finish(IV0.slice(), msg, 0); }

  // ── PBKDF2-HMAC-SHA256, 32 bytes (un solo bloque) ───────
  var pw = utf8Encode(secretText);
  if (pw.length > 64) pw = sha256(pw);
  var kpad = new Uint8Array(64); kpad.set(pw);
  var ipad = new Uint8Array(64), opad = new Uint8Array(64);
  for (var i = 0; i < 64; i++) { ipad[i] = kpad[i] ^ 0x36; opad[i] = kpad[i] ^ 0x5c; }
  var IS = IV0.slice(); compress(IS, ipad, 0);
  var OS = IV0.slice(); compress(OS, opad, 0);
  function hmac(msg) { return finish(OS, finish(IS, msg, 64), 64); }

  var first = new Uint8Array(saltBytes.length + 4);
  first.set(saltBytes); first[first.length - 1] = 1;
  var u = hmac(first);
  var key = u.slice();
  var it = 1;
  function pbkdfSteps(n) {
    var stop = Math.min(iterations, it + n);
    for (; it < stop; it++) {
      u = hmac(u);
      for (var j = 0; j < 32; j++) key[j] ^= u[j];
    }
    return it >= iterations;
  }

  if (typeof onProgress === 'function') {
    return new Promise(function (resolve, reject) {
      // Tramos de ~40 ms y una pausa de 20 ms entre ellos, para que la pantalla alcance a pintarse
      var chunk = 50;
      function step() {
        try {
          var t0 = Date.now();
          var done = pbkdfSteps(chunk);
          var spent = Date.now() - t0;
          if (spent < 20) chunk = Math.min(chunk * 2, 20000);
          else if (spent > 60) chunk = Math.max(10, Math.floor(chunk / 2));
          onProgress(Math.min(95, Math.floor((it / iterations) * 95)));
          if (!done) { setTimeout(step, 20); return; }
          var text = decryptWithKey();
          onProgress(100);
          resolve(text);
        } catch (err) { reject(err); }
      }
      onProgress(0);
      setTimeout(step, 20);
    });
  }
  pbkdfSteps(iterations);
  return decryptWithKey();

  function decryptWithKey() {

  // ── AES-256 ──────────────────────────────────────────────
  var SBOX = new Uint8Array(256);
  (function () {
    var p = 1, q = 1;
    do {
      p = p ^ ((p << 1) & 255) ^ (p & 0x80 ? 0x1b : 0);
      q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 255; if (q & 0x80) q ^= 0x09;
      var x = q ^ ((q << 1) | (q >>> 7)) ^ ((q << 2) | (q >>> 6)) ^ ((q << 3) | (q >>> 5)) ^ ((q << 4) | (q >>> 4));
      SBOX[p] = (x ^ 0x63) & 255;
    } while (p !== 1);
    SBOX[0] = 0x63;
  })();
  var RK = new Uint8Array(240);
  RK.set(key);
  var rcon = 1;
  for (var n = 32; n < 240; n += 4) {
    var t0 = RK[n - 4], t1b = RK[n - 3], t2b = RK[n - 2], t3 = RK[n - 1];
    if (n % 32 === 0) {
      var tmp = t0; t0 = SBOX[t1b] ^ rcon; t1b = SBOX[t2b]; t2b = SBOX[t3]; t3 = SBOX[tmp];
      rcon = (rcon << 1) ^ (rcon & 0x80 ? 0x11b : 0);
    } else if (n % 32 === 16) {
      t0 = SBOX[t0]; t1b = SBOX[t1b]; t2b = SBOX[t2b]; t3 = SBOX[t3];
    }
    RK[n] = RK[n - 32] ^ t0; RK[n + 1] = RK[n - 31] ^ t1b; RK[n + 2] = RK[n - 30] ^ t2b; RK[n + 3] = RK[n - 29] ^ t3;
  }
  function xt(v) { return ((v << 1) ^ (v & 0x80 ? 0x1b : 0)) & 255; }
  var S = new Uint8Array(16), T = new Uint8Array(16);
  function encryptBlock(inp, out) {
    var r, c;
    for (c = 0; c < 16; c++) S[c] = inp[c] ^ RK[c];
    for (r = 1; r <= 14; r++) {
      for (c = 0; c < 16; c++) T[c] = SBOX[S[c]];
      // ShiftRows (columnas de 4 bytes)
      S[0] = T[0]; S[1] = T[5]; S[2] = T[10]; S[3] = T[15];
      S[4] = T[4]; S[5] = T[9]; S[6] = T[14]; S[7] = T[3];
      S[8] = T[8]; S[9] = T[13]; S[10] = T[2]; S[11] = T[7];
      S[12] = T[12]; S[13] = T[1]; S[14] = T[6]; S[15] = T[11];
      if (r < 14) {
        for (c = 0; c < 16; c += 4) {
          var a0 = S[c], a1 = S[c + 1], a2 = S[c + 2], a3 = S[c + 3], all = a0 ^ a1 ^ a2 ^ a3;
          S[c] ^= all ^ xt(a0 ^ a1); S[c + 1] ^= all ^ xt(a1 ^ a2); S[c + 2] ^= all ^ xt(a2 ^ a3); S[c + 3] ^= all ^ xt(a3 ^ a0);
        }
      }
      for (c = 0; c < 16; c++) S[c] ^= RK[16 * r + c];
    }
    out.set(S);
  }

  // ── GCM (modo contador desde IV||00000002) ──────────────
  var len = Math.max(0, dataBytes.length - 16);
  var plain = new Uint8Array(len);
  var ctr = new Uint8Array(16); ctr.set(ivBytes.subarray(0, 12));
  var ks = new Uint8Array(16);
  var counter = 2;
  for (var pos = 0; pos < len; pos += 16) {
    ctr[12] = (counter >>> 24) & 255; ctr[13] = (counter >>> 16) & 255; ctr[14] = (counter >>> 8) & 255; ctr[15] = counter & 255;
    encryptBlock(ctr, ks);
    var end = Math.min(16, len - pos);
    for (var k = 0; k < end; k++) plain[pos + k] = dataBytes[pos + k] ^ ks[k];
    counter = (counter + 1) >>> 0;
  }
  return utf8Decode(plain);
  }
}

if (typeof module !== 'undefined') module.exports = chargeLearnFallbackDecrypt;
if (typeof window !== 'undefined') window.chargeLearnFallbackDecrypt = chargeLearnFallbackDecrypt;
