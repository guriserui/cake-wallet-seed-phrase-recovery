import { readFileSync } from 'node:fs';
import { validateMnemonic, type MnemonicCheck } from './format.ts';

export interface ScanCandidate {
  line: number;
  raw: string;
  check: MnemonicCheck;
}

export interface ScanReport {
  scanned: number;
  valid: number;
  invalid: number;
  candidates: ScanCandidate[];
}

/**
 * Scan a batch of candidate mnemonic lines (one per line).
 * Blank lines and comment lines starting with '#' are skipped.
 */
export function scanLines(lines: readonly string[], wordlist: readonly string[]): ScanReport {
  const candidates: ScanCandidate[] = [];
  let valid = 0;
  let invalid = 0;
  let scanned = 0;
  for (let i = 0; i < lines.length; i += 1) {
    const raw = lines[i];
    if (raw === undefined) {
      continue;
    }
    const trimmed = raw.trim();
    if (trimmed.length === 0 || trimmed.startsWith('#')) {
      continue;
    }
    scanned += 1;
    const check = validateMnemonic(trimmed, wordlist);
    if (check.ok) {
      valid += 1;
    } else {
      invalid += 1;
    }
    candidates.push({ line: i + 1, raw: trimmed, check });
  }
  return { scanned, valid, invalid, candidates };
}

/**
 * Read a backup file from disk and scan every line as a candidate mnemonic.
 */
export function scanFile(filePath: string, wordlist: readonly string[]): ScanReport {
  const content = readFileSync(filePath, 'utf8');
  const lines = content.split(/\r?\n/u);
  return scanLines(lines, wordlist);
}

/**
 * Load a BIP39 wordlist from a newline-delimited file.
 * Lines are trimmed; blank lines and '#' comments are ignored.
 */
export function loadWordlist(filePath: string): string[] {
  const content = readFileSync(filePath, 'utf8');
  const words: string[] = [];
  for (const line of content.split(/\r?\n/u)) {
    const trimmed = line.trim();
    if (trimmed.length === 0 || trimmed.startsWith('#')) {
      continue;
    }
    words.push(trimmed.toLowerCase());
  }
  return words;
}

/**
 * Format a scan report as a human-readable summary string.
 */
export function formatReport(report: ScanReport): string {
  const lines: string[] = [];
  lines.push(`scanned=${report.scanned} valid=${report.valid} invalid=${report.invalid}`);
  for (const candidate of report.candidates) {
    const status = candidate.check.ok ? 'VALID' : 'INVALID';
    lines.push(`line ${candidate.line}: ${status} (${candidate.check.reason})`);
  }
  return lines.join('\n');
}
