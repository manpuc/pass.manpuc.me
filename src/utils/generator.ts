import { getSecureRandomChar, secureShuffle, getSecureRandomInt } from './crypto';

export interface GeneratorOptions {
  length: number;
  useUpper: boolean;
  useLower: boolean;
  useNumbers: boolean;
  useSymbols: boolean;
  excludeSymbols: string;
  customChars: string;
  requireString: string;
}

const CHAR_SETS = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{}|;:",./<>?'
};

export function generatePassword(options: GeneratorOptions): string {
  if (options.length <= 0) return '';

  let availableSymbols = CHAR_SETS.symbols;
  if (options.excludeSymbols) {
    availableSymbols = availableSymbols.split('').filter(c => !options.excludeSymbols.includes(c)).join('');
  }

  let fullPool = '';
  if (options.useUpper) fullPool += CHAR_SETS.upper;
  if (options.useLower) fullPool += CHAR_SETS.lower;
  if (options.useNumbers) fullPool += CHAR_SETS.numbers;
  if (options.useSymbols) fullPool += availableSymbols;
  if (options.customChars) fullPool += options.customChars;

  fullPool = Array.from(new Set(fullPool.split(''))).join('');

  if (fullPool.length === 0) {
    throw new Error('pool_empty');
  }

  // 最低1文字保証のピックアップ
  const guarantees: string[] = [];
  if (options.useUpper) guarantees.push(getSecureRandomChar(CHAR_SETS.upper));
  if (options.useLower) guarantees.push(getSecureRandomChar(CHAR_SETS.lower));
  if (options.useNumbers) guarantees.push(getSecureRandomChar(CHAR_SETS.numbers));
  if (options.useSymbols) {
    if (availableSymbols.length === 0) {
      throw new Error('symbols_empty');
    }
    guarantees.push(getSecureRandomChar(availableSymbols));
  }

  const requiredStrings = options.requireString
    ? options.requireString.split(' ').filter(s => s.length > 0)
    : [];
  const reqLen = requiredStrings.reduce((acc, str) => acc + str.length, 0);

  if (guarantees.length + reqLen > options.length) {
    throw new Error('constraints_too_strict');
  }

  // 通常の一文字ずつのリストを作る
  const charsCount = options.length - reqLen;
  const chars: string[] = [];
  for (const char of guarantees) {
    chars.push(char);
  }
  while (chars.length < charsCount) {
    chars.push(getSecureRandomChar(fullPool));
  }

  // 1文字ずつのリストをシャッフル
  const shuffledChars = secureShuffle(chars);

  // requireStringの各文字列を、個別の塊としてシャッフルされたリストのランダムな位置に挿入
  for (const reqStr of requiredStrings) {
    const insertIndex = getSecureRandomInt(0, shuffledChars.length);
    shuffledChars.splice(insertIndex, 0, reqStr);
  }

  return shuffledChars.join('');
}
