export interface StrengthResult {
  score: number; // 0-4
  entropy: number;
  combinations: number;
  calcTimeFastText: string;
  calcTimeSlowText: string;
  isLowVariety: boolean;
}

function getPoolSize(password: string): number {
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(password)) pool += 32; // 基本的な記号類
  return pool === 0 ? 1 : pool;
}

function formatTime(seconds: number, lang: 'ja' | 'en' = 'ja'): string {
  if (seconds === Infinity) return lang === 'ja' ? '実質解読不可' : 'Uncrackable';
  if (seconds < 1) return lang === 'ja' ? '瞬時' : 'Instantly';

  const minutes = seconds / 60;
  const hours = minutes / 60;
  const days = hours / 24;
  const years = days / 365.25;

  if (lang === 'ja') {
    if (minutes < 1) return `約${Math.floor(seconds)}秒`;
    if (hours < 1) return `約${Math.floor(minutes)}分`;
    if (days < 1) return `約${Math.floor(hours)}時間`;
    if (years < 1) return `約${Math.floor(days)}日`;
    if (years < 10000) return `約${Math.floor(years).toLocaleString()}年`;
    if (years < 1e8) return `約${Math.floor(years / 10000).toLocaleString()}万年`;
    if (years < 1e12) return `約${Math.floor(years / 1e8).toLocaleString()}億年`;
    if (years < 1e16) return `約${Math.floor(years / 1e12).toLocaleString()}兆年`;
    if (years < 1e20) return `約${Math.floor(years / 1e16).toLocaleString()}京年`;
    if (years < 1e24) return `約${Math.floor(years / 1e20).toLocaleString()}垓年`;
    if (years < 1e28) return `約${Math.floor(years / 1e24).toLocaleString()}𥝱（じょ）年`;
    return '実質解読不可';
  } else {
    if (minutes < 1) return `${Math.floor(seconds)} seconds`;
    if (hours < 1) return `${Math.floor(minutes)} minutes`;
    if (days < 1) return `${Math.floor(hours)} hours`;
    if (years < 1) return `${Math.floor(days)} days`;
    if (years < 1000) return `~${Math.floor(years).toLocaleString()} years`;
    if (years < 1e6) return `~${Math.floor(years / 1000).toLocaleString()}k years`;
    if (years < 1e9) return `~${Math.floor(years / 1e6).toLocaleString()} million years`;
    if (years < 1e12) return `~${Math.floor(years / 1e9).toLocaleString()} billion years`;
    if (years < 1e15) return `~${Math.floor(years / 1e12).toLocaleString()} trillion years`;
    if (years < 1e18) return `~${Math.floor(years / 1e15).toLocaleString()} quadrillion years`;
    return 'Uncrackable';
  }
}

function calculateEntropyPenalty(password: string): number {
  let penalty = 0;
  const lowerPass = password.toLowerCase();

  // 1. 繰り返し文字列 ("aaaa", "111")
  const repeatMatch = password.match(/(.)\1{2,}/g);
  if (repeatMatch) {
    repeatMatch.forEach(m => {
      penalty += m.length * 4;
    });
  }

  // 2. キーボード/アルファベット/数字のシーケンス
  const sequences = ['01234567890', 'abcdefghijklmnopqrstuvwxyz', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  const allSeq = [...sequences, ...sequences.map(s => s.split('').reverse().join(''))];

  for (let i = 0; i < lowerPass.length - 2; i++) {
    const chunk3 = lowerPass.substring(i, i + 3);
    const chunk4 = lowerPass.substring(i, i + 4);
    for (const seq of allSeq) {
      if (seq.includes(chunk4)) {
        penalty += 8;
        break;
      } else if (seq.includes(chunk3)) {
        penalty += 4;
        break;
      }
    }
  }

  // 3. 一般的な安直な頻出単語
  const commonWords = [
    'password', 'pass', 'admin', 'qwerty', 'login', 'root', 'welcome',
    'test', 'user', '123456', '12345678', '111111'
  ];
  for (const word of commonWords) {
    if (lowerPass.includes(word)) {
      penalty += word.length * 5; // ex: 'password' (8文字) = 40ペナルティ
    }
  }

  // 4. フォーマット推測 (例: 単語 + 記号 + 数字 "Password.123")
  if (/^[A-Z][a-z]+[^a-zA-Z0-9][0-9]{1,4}$/.test(password)) {
    penalty += 15;
  }

  // 5. 文字種の多様性不足に対するペナルティ
  let typesCount = 0;
  if (/[a-z]/.test(password)) typesCount++;
  if (/[A-Z]/.test(password)) typesCount++;
  if (/[0-9]/.test(password)) typesCount++;
  if (/[^a-zA-Z0-9]/.test(password)) typesCount++;

  if (typesCount === 1) {
    penalty += 15; // 1種類のみ（例：小文字のみ）は大幅減算
  } else if (typesCount === 2) {
    penalty += 5;  // 2種類もまだ不十分な場合が多い
  }

  return penalty;
}

export function evaluateStrength(password: string, lang: 'ja' | 'en' = 'ja'): StrengthResult {
  if (!password) {
    return {
      score: 0,
      entropy: 0,
      combinations: 0,
      calcTimeFastText: lang === 'ja' ? '瞬時' : 'Instantly',
      calcTimeSlowText: lang === 'ja' ? '瞬時' : 'Instantly',
      isLowVariety: true
    };
  }

  const poolSize = getPoolSize(password);
  const rawEntropy = password.length * Math.log2(poolSize);
  const penalty = calculateEntropyPenalty(password);

  // ペナルティを引いた実質的なエントロピー (最低0)
  const entropy = Math.max(0, rawEntropy - penalty);

  // エントロピーから組み合わせ数を逆算 (実質的な強さ)
  const combinations = Math.pow(2, entropy);

  // 計算速度の仮定
  // fast: 100億回/秒 (MD5等, GPUクラスタ想定)
  // slow: 1万回/秒 (bcrypt, Argon2等)
  const HASHES_PER_SEC_FAST = 1e10;
  const HASHES_PER_SEC_SLOW = 1e4;

  const secondsFast = combinations / HASHES_PER_SEC_FAST;
  const secondsSlow = combinations / HASHES_PER_SEC_SLOW;

  let score = 0;
  if (entropy >= 100) score = 4;
  else if (entropy >= 70) score = 3;
  else if (entropy >= 50) score = 2;
  else if (entropy >= 30) score = 1;

  let typesCount = 0;
  if (/[a-z]/.test(password)) typesCount++;
  if (/[A-Z]/.test(password)) typesCount++;
  if (/[0-9]/.test(password)) typesCount++;
  if (/[^a-zA-Z0-9]/.test(password)) typesCount++;

  return {
    score,
    entropy,
    combinations,
    calcTimeFastText: formatTime(secondsFast, lang),
    calcTimeSlowText: formatTime(secondsSlow, lang),
    isLowVariety: typesCount < 3 // 3種類未満なら警告対象とする
  };
}
