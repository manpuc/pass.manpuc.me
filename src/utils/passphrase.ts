import { getSecureRandomInt, getSecureRandomChar } from './crypto';

// In an Astro app we can import the raw text like this if Vite ?raw is configured,
// but for standard TS modules, it's safer to pass the wordlist from the UI,
// or we can just fetch it asynchronously. Since we want an offline PWA,
// bundling the text via an import is optimal for performance and offline cache.

import wordlistText from '../data/bip39_en.txt?raw';
const words = wordlistText.split('\n').map(w => w.trim()).filter(w => w.length > 0);

export interface PassphraseOptions {
  wordsCount: number;
  separator: string;
  capitalize: boolean;
  includeNumber: boolean;
  includeSymbol: boolean;
}

export function generatePassphrase(options: PassphraseOptions): string {
  if (options.wordsCount <= 0) return '';
  if (words.length === 0) throw new Error('wordlist_empty');

  const selectedWords: string[] = [];
  for (let i = 0; i < options.wordsCount; i++) {
    const idx = getSecureRandomInt(0, words.length - 1);
    let word = words[idx];
    if (options.capitalize) {
      word = word.charAt(0).toUpperCase() + word.slice(1);
    }
    selectedWords.push(word);
  }

  let finalPhrase = selectedWords.join(options.separator);

  // Append a number and/or symbol if requested
  if (options.includeNumber) {
    finalPhrase += getSecureRandomChar('0123456789');
  }
  if (options.includeSymbol) {
    finalPhrase += getSecureRandomChar('!@#$%^&*()_+-=[]{}|;:",./<>?');
  }

  return finalPhrase;
}
