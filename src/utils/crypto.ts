/**
 * セキュアな乱数(整数)を生成する
 * @param min 最小値(含む)
 * @param max 最大値(含む)
 */
export function getSecureRandomInt(min: number, max: number): number {
  if (min > max) {
    throw new Error('min must be less than or equal to max');
  }
  const range = max - min + 1;
  const maxSafeVal = Math.floor(4294967296 / range) * range;

  const buffer = new Uint32Array(1);
  let randomVal: number;
  do {
    crypto.getRandomValues(buffer);
    randomVal = buffer[0];
  } while (randomVal >= maxSafeVal);

  return min + (randomVal % range);
}

/**
 * 与えられた文字列や配列からランダムに1つの要素を選ぶ
 */
export function getSecureRandomChar(chars: string): string {
  if (chars.length === 0) return '';
  const idx = getSecureRandomInt(0, chars.length - 1);
  return chars[idx];
}

/**
 * 配列をセキュアにシャッフルする(Fisher-Yates)
 */
export function secureShuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = getSecureRandomInt(0, i);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
