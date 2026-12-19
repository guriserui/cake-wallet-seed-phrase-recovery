#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { formatReport, loadWordlist, scanFile, scanLines } from '../lib/engine.ts';
import { validateMnemonic } from '../lib/format.ts';

interface ParsedFlags {
  wordlist: string | null;
  file: string | null;
  mnemonic: string | null;
  help: boolean;
}

function parseFlags(argv: readonly string[]): ParsedFlags {
  const flags: ParsedFlags = { wordlist: null, file: null, mnemonic: null, help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === undefined) {
      continue;
    }
    if (arg === '--help' || arg === '-h') {
      flags.help = true;
    } else if (arg === '--wordlist' || arg === '-w') {
      const value = argv[i + 1];
      if (value !== undefined) {
        flags.wordlist = value;
        i += 1;
      }
    } else if (arg === '--file' || arg === '-f') {
      const value = argv[i + 1];
      if (value !== undefined) {
        flags.file = value;
        i += 1;
      }
    } else if (arg === '--mnemonic' || arg === '-m') {
      const value = argv[i + 1];
      if (value !== undefined) {
        flags.mnemonic = value;
        i += 1;
      }
    }
  }
  return flags;
}

function usage(): string {
  return [
    'Usage: cake-wallet-seed [options]',
    '',
    'Options:',
    '  -w, --wordlist <path>   Path to a newline-delimited BIP39 wordlist file',
    '  -m, --mnemonic <text>   Validate a single mnemonic phrase',
    '  -f, --file <path>       Scan a backup file (one candidate per line)',
    '  -h, --help              Show this help text',
  ].join('\n');
}

function main(): number {
  const flags = parseFlags(process.argv.slice(2));
  if (flags.help) {
    process.stdout.write(`${usage()}\n`);
    return 0;
  }
  if (flags.wordlist === null) {
    process.stderr.write('error: --wordlist is required\n');
    return 2;
  }
  let wordlist: string[];
  try {
    wordlist = loadWordlist(flags.wordlist);
  } catch (error) {
    process.stderr.write(`error: cannot read wordlist: ${String(error)}\n`);
    return 2;
  }
  if (flags.mnemonic !== null) {
    const check = validateMnemonic(flags.mnemonic, wordlist);
    process.stdout.write(`${check.ok ? 'VALID' : 'INVALID'}: ${check.reason}\n`);
    return check.ok ? 0 : 1;
  }
  if (flags.file !== null) {
    let report;
    try {
      report = scanFile(flags.file, wordlist);
    } catch (error) {
      process.stderr.write(`error: cannot read backup file: ${String(error)}\n`);
      return 2;
    }
    process.stdout.write(`${formatReport(report)}\n`);
    return report.valid > 0 ? 0 : 1;
  }
  const stdin = readStdin();
  const report = scanLines(stdin.split(/\r?\n/u), wordlist);
  process.stdout.write(`${formatReport(report)}\n`);
  return report.valid > 0 ? 0 : 1;
}

function readStdin(): string {
  try {
    return readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

const exitCode = main();
process.exitCode = exitCode;
