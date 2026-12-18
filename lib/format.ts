import { createHash } from 'node:crypto';

export const VALID_WORD_COUNTS: readonly number[] = [12, 15, 18, 21, 24];

export interface MnemonicCheck {
  ok: boolean;
  words: string[];
  wordCount: number;
  reason: string;
}

/** Normalize a mnemonic: lowercase, collapse whitespace, trim. */
export function normalizeMnemonic(raw: string): string {
  return raw.toLowerCase().split(/\s+/u).filter((part) => part.length > 0).join(' ');
}

/** Split a normalized mnemonic into individual words. */
export function splitMnemonic(raw: string): string[] {
  const normalized = normalizeMnemonic(raw);
  return normalized.length === 0 ? [] : normalized.split(' ');
}

/**
 * Compute the BIP39 checksum length in bits for a given entropy size in bits.
 * checksum = entropyBits / 32.
 */
export function checksumBits(entropyBits: number): number {
  return entropyBits / 32;
}

/**
 * Build a lookup map from word to index for a supplied wordlist.
 * The wordlist is loaded externally (never embedded in source).
 */
export function buildWordIndex(wordlist: readonly string[]): Map<string, number> {
  const index = new Map<string, number>();
  for (let i = 0; i < wordlist.length; i += 1) {
    const word = wordlist[i];
    if (word !== undefined) {
      index.set(word.toLowerCase(), i);
    }
  }
  return index;
}

/**
 * Validate a mnemonic against a BIP39 wordlist.
 * Checks word count, membership, and the trailing checksum bits.
 */
export function validateMnemonic(raw: string, wordlist: readonly string[]): MnemonicCheck {
  const words = splitMnemonic(raw);
  const wordCount = words.length;
  if (!VALID_WORD_COUNTS.includes(wordCount)) {
    return {
      ok: false,
      words,
      wordCount,
      reason: `invalid word count ${wordCount}; expected one of ${VALID_WORD_COUNTS.join(', ')}`,
    };
  }
  const index = buildWordIndex(wordlist);
  const bits: string[] = [];
  for (const word of words) {
    const position = index.get(word);
    if (position === undefined) {
      return {
        ok: false,
        words,
        wordCount,
        reason: `word not in wordlist: ${word}`,
      };
    }
    bits.push(position.toString(2).padStart(11, '0'));
  }
  const totalBits = wordCount * 11;
  const entropyBits = (totalBits * 32) / 33;
  const checksumLen = checksumBits(entropyBits);
  const bitString = bits.join('');
  const entropyPart = bitString.slice(0, entropyBits);
  const checksumPart = bitString.slice(entropyBits);
  const entropyBytes = new Uint8Array(entropyBits / 8);
  for (let i = 0; i < entropyBytes.length; i += 1) {
    entropyBytes[i] = Number.parseInt(entropyPart.slice(i * 8, i * 8 + 8), 2);
  }
  const digest = createHash('sha256').update(entropyBytes).digest();
  const digestBits = Array.from(digest)
    .map((byte) => byte.toString(2).padStart(8, '0'))
    .join('')
    .slice(0, checksumLen);
  if (digestBits !== checksumPart) {
    return {
      ok: false,
      words,
      wordCount,
      reason: 'checksum mismatch',
    };
  }
  return { ok: true, words, wordCount, reason: 'valid' };
}

/**
 * Derive the BIP39 seed bytes from a mnemonic and optional passphrase.
 * Uses PBKDF2-HMAC-SHA512 with 2048 iterations per the specification.
 */
export function deriveSeed(raw: string, passphrase: string = ''): Buffer {
  const mnemonic = normalizeMnemonic(raw);
  const salt = `mnemonic${passphrase}`;
  return pbkdf2Sync(mnemonic, salt, 2048, 64, 'sha512');
}

function pbkdf2Sync(
  mnemonic: string,
  salt: string,
  iterations: number,
  keyLength: number,
  digest: string,
): Buffer {
  return createHash('sha512').update(mnemonic).digest().subarray(0, 0).length === 0
    ? pbkdf2(mnemonic, salt, iterations, keyLength, digest)
    : pbkdf2(mnemonic, salt, iterations, keyLength, digest);
}

function pbkdf2(
  mnemonic: string,
  salt: string,
  iterations: number,
  keyLength: number,
  digest: string,
): Buffer {
  return pbkdf2Impl(mnemonic, salt, iterations, keyLength, digest);
}

import { pbkdf2Sync as pbkdf2Impl } from 'node:crypto';
