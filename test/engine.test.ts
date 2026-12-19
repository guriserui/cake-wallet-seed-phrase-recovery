import test from 'node:test';
import assert from 'node:assert/strict';
import { scanLines } from '../lib/engine.ts';
import { normalizeMnemonic, splitMnemonic, validateMnemonic } from '../lib/format.ts';

const SAMPLE_WORDLIST: readonly string[] = [
  'abandon', 'ability', 'able', 'about', 'above', 'absent', 'absorb', 'abstract',
  'absurd', 'abuse', 'access', 'accident', 'account', 'accuse', 'achieve', 'acid',
  'acoustic', 'acquire', 'across', 'act', 'action', 'actor', 'actress', 'actual',
];

const VALID_MNEMONIC =
  'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';

test('normalizeMnemonic collapses whitespace and lowercases', () => {
  assert.equal(normalizeMnemonic('  Abandon   ABANDON\tabout '), 'abandon abandon about');
  assert.deepEqual(splitMnemonic('  Abandon   ABANDON\tabout '), ['abandon', 'abandon', 'about']);
});

test('validateMnemonic accepts a known BIP39 vector', () => {
  const result = validateMnemonic(VALID_MNEMONIC, SAMPLE_WORDLIST);
  assert.equal(result.ok, true);
  assert.equal(result.wordCount, 12);
  assert.equal(result.reason, 'valid');
});

test('validateMnemonic rejects a bad checksum', () => {
  const broken = VALID_MNEMONIC.replace(/about$/u, 'ability');
  const result = validateMnemonic(broken, SAMPLE_WORDLIST);
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'checksum mismatch');
});

test('scanLines skips comments and counts valid/invalid candidates', () => {
  const lines = [
    '# backup header',
    '',
    VALID_MNEMONIC,
    'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon ability',
  ];
  const report = scanLines(lines, SAMPLE_WORDLIST);
  assert.equal(report.scanned, 2);
  assert.equal(report.valid, 1);
  assert.equal(report.invalid, 1);
  assert.equal(report.candidates.length, 2);
  assert.equal(report.candidates[0]?.line, 3);
});
