/**
 * Cryptographic service providing genuine AES-256-GCM Authenticated Encryption
 * and HMAC-SHA256 Integrity Verification using the standard Web Crypto API.
 */

// Master keys for demonstration in simulation environment
const DEMO_AES_KEY_RAW = new Uint8Array([
  0x2b, 0x7e, 0x15, 0x16, 0x28, 0xae, 0xd2, 0xa6,
  0xab, 0xf7, 0x15, 0x88, 0x09, 0xcf, 0x4f, 0x3c,
  0x76, 0x2e, 0x71, 0x60, 0xf3, 0x8b, 0x4d, 0xa5,
  0x6a, 0x78, 0x4d, 0x90, 0x45, 0x19, 0x0c, 0xfe
]);

const DEMO_HMAC_KEY_RAW = new Uint8Array([
  0x0b, 0x0b, 0x0b, 0x0b, 0x0b, 0x0b, 0x0b, 0x0b,
  0x0b, 0x0b, 0x0b, 0x0b, 0x0b, 0x0b, 0x0b, 0x0b,
  0x0b, 0x0b, 0x0b, 0x0b, 0x0b, 0x0b, 0x0b, 0x0b,
  0x0b, 0x0b, 0x0b, 0x0b, 0x0b, 0x0b, 0x0b, 0x0b
]);

export function bufToHex(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  return Array.from(bytes)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

export function hexToBuf(hexString: string): Uint8Array {
  const clean = hexString.replace(/[^0-9a-fA-F]/g, '');
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < clean.length; i += 2) {
    bytes[i / 2] = parseInt(clean.substring(i, i + 2), 16);
  }
  return bytes;
}

let cachedAesKey: CryptoKey | null = null;
let cachedHmacKey: CryptoKey | null = null;

async function getAesKey(): Promise<CryptoKey> {
  if (!cachedAesKey) {
    cachedAesKey = await window.crypto.subtle.importKey(
      'raw',
      DEMO_AES_KEY_RAW,
      { name: 'AES-GCM' },
      false,
      ['encrypt', 'decrypt']
    );
  }
  return cachedAesKey;
}

async function getHmacKey(): Promise<CryptoKey> {
  if (!cachedHmacKey) {
    cachedHmacKey = await window.crypto.subtle.importKey(
      'raw',
      DEMO_HMAC_KEY_RAW,
      { name: 'HMAC', hash: { name: 'SHA-256' } },
      false,
      ['sign', 'verify']
    );
  }
  return cachedHmacKey;
}

export interface AesGcmResult {
  ivHex: string;
  ciphertextHex: string; // Pure ciphertext (excluding the 16-byte auth tag)
  tagHex: string;        // 16-byte authentication tag
  combinedHex: string;   // Ciphertext + tag
  keySnippet: string;
}

export interface DecryptionResult {
  success: boolean;
  plaintext: string;
  error?: string;
  authTagVerified: boolean;
}

/**
 * Encrypts plaintext using genuine AES-256-GCM.
 * Generates a random 12-byte (96-bit) IV and a 16-byte (128-bit) authentication tag.
 */
export async function encryptAesGcm(plaintext: string): Promise<AesGcmResult> {
  const key = await getAesKey();
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(plaintext);

  // Web Crypto AES-GCM appends the 16-byte authentication tag to the end of ciphertext
  const encryptedBuf = await window.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv,
      tagLength: 128, // 128-bit auth tag
    },
    key,
    encoded
  );

  const totalBytes = new Uint8Array(encryptedBuf);
  const tagBytes = totalBytes.slice(totalBytes.length - 16);
  const cipherBytes = totalBytes.slice(0, totalBytes.length - 16);

  return {
    ivHex: bufToHex(iv),
    ciphertextHex: bufToHex(cipherBytes),
    tagHex: bufToHex(tagBytes),
    combinedHex: bufToHex(totalBytes),
    keySnippet: bufToHex(DEMO_AES_KEY_RAW.slice(0, 8)) + '...',
  };
}

/**
 * Decrypts AES-256-GCM ciphertext and validates the 128-bit authentication tag.
 * If even a single bit of ciphertext or tag has been tampered with, decryption will fail.
 */
export async function decryptAesGcm(
  ciphertextHex: string,
  ivHex: string,
  tagHex: string
): Promise<DecryptionResult> {
  try {
    const key = await getAesKey();
    const iv = hexToBuf(ivHex);
    const cipherBytes = hexToBuf(ciphertextHex);
    const tagBytes = hexToBuf(tagHex);

    // Combine cipher + tag for Web Crypto subtle decrypt
    const combined = new Uint8Array(cipherBytes.length + tagBytes.length);
    combined.set(cipherBytes, 0);
    combined.set(tagBytes, cipherBytes.length);

    const decryptedBuf = await window.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: iv as BufferSource,
        tagLength: 128,
      },
      key,
      combined as BufferSource
    );

    const plaintext = new TextDecoder().decode(decryptedBuf);
    return {
      success: true,
      plaintext,
      authTagVerified: true,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Authentication tag verification failed';
    return {
      success: false,
      plaintext: '',
      error: `Cryptographic Failure: ${message}. The ciphertext or authentication tag was corrupted or tampered with!`,
      authTagVerified: false,
    };
  }
}

/**
 * Calculates genuine HMAC-SHA256 signature for data integrity verification.
 */
export async function computeHmacSha256(dataString: string): Promise<string> {
  const key = await getHmacKey();
  const encoded = new TextEncoder().encode(dataString);
  const signatureBuf = await window.crypto.subtle.sign('HMAC', key, encoded);
  return bufToHex(signatureBuf);
}

/**
 * Verifies an HMAC-SHA256 signature against payload data.
 */
export async function verifyHmacSha256(dataString: string, signatureHex: string): Promise<boolean> {
  try {
    const key = await getHmacKey();
    const signatureBytes = hexToBuf(signatureHex);
    const encoded = new TextEncoder().encode(dataString);
    return await window.crypto.subtle.verify('HMAC', key, signatureBytes as BufferSource, encoded);
  } catch {
    return false;
  }
}

/**
 * Helper to generate a bit-flipped/tampered string in hex for attack simulation.
 */
export function flipBitsInHex(hex: string, byteIndex: number = 2): string {
  if (hex.length < 4) return hex;
  const bytes = hexToBuf(hex);
  const target = Math.min(byteIndex, bytes.length - 1);
  bytes[target] = bytes[target] ^ 0xff; // Invert all 8 bits of target byte
  return bufToHex(bytes);
}
