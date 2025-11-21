// This is a simple AES encryption utility for the browser (demo only)
// In production, use HTTPS and never decrypt passwords on the server (hash only)

const ENCRYPTION_KEY = '0123456789abcdef0123456789abcdef'; // 32 chars, must match backend
const IV_LENGTH = 16;

function str2ab(str) {
  const buf = new ArrayBuffer(str.length);
  const bufView = new Uint8Array(buf);
  for (let i = 0, strLen = str.length; i < strLen; i++) {
    bufView[i] = str.charCodeAt(i);
  }
  return buf;
}

async function encrypt(text) {
  const iv = window.crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const key = await window.crypto.subtle.importKey(
    'raw',
    str2ab(ENCRYPTION_KEY),
    'AES-CBC',
    false,
    ['encrypt']
  );
  const encrypted = await window.crypto.subtle.encrypt(
    { name: 'AES-CBC', iv },
    key,
    new TextEncoder().encode(text)
  );
  const ivHex = Array.from(iv).map(b => b.toString(16).padStart(2, '0')).join('');
  const encryptedHex = Array.from(new Uint8Array(encrypted)).map(b => b.toString(16).padStart(2, '0')).join('');
  return ivHex + ':' + encryptedHex;
}

export default { encrypt };
