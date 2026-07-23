export type ZodiacKey =
  | "aries"
  | "taurus"
  | "gemini"
  | "cancer"
  | "leo"
  | "virgo"
  | "libra"
  | "scorpio"
  | "sagittarius"
  | "capricorn"
  | "aquarius"
  | "pisces";

const MASTER_NUMBERS = [11, 22, 33];

function sumDigits(value: number): number {
  return String(value)
    .split("")
    .reduce((acc, d) => acc + Number(d), 0);
}

/** Reduces a number to a single digit, preserving master numbers 11, 22, 33. */
function reduceToLifePathDigit(value: number): number {
  let n = value;
  while (n > 9 && !MASTER_NUMBERS.includes(n)) {
    n = sumDigits(n);
  }
  return n;
}

/** Calculates the numerology Life Path number from a "YYYY-MM-DD" date string. */
export function calculateLifePathNumber(dateStr: string): number {
  const digitsSum = dateStr
    .replace(/-/g, "")
    .split("")
    .reduce((acc, d) => acc + Number(d), 0);
  return reduceToLifePathDigit(digitsSum);
}

const ZODIAC_RANGES: { key: ZodiacKey; start: [number, number]; end: [number, number] }[] = [
  { key: "aries", start: [3, 21], end: [4, 19] },
  { key: "taurus", start: [4, 20], end: [5, 20] },
  { key: "gemini", start: [5, 21], end: [6, 20] },
  { key: "cancer", start: [6, 21], end: [7, 22] },
  { key: "leo", start: [7, 23], end: [8, 22] },
  { key: "virgo", start: [8, 23], end: [9, 22] },
  { key: "libra", start: [9, 23], end: [10, 22] },
  { key: "scorpio", start: [10, 23], end: [11, 21] },
  { key: "sagittarius", start: [11, 22], end: [12, 21] },
  { key: "capricorn", start: [12, 22], end: [1, 19] },
  { key: "aquarius", start: [1, 20], end: [2, 18] },
  { key: "pisces", start: [2, 19], end: [3, 20] },
];

/** Calculates the zodiac sign key from a "YYYY-MM-DD" date string. */
export function calculateZodiacSign(dateStr: string): ZodiacKey {
  const [, monthStr, dayStr] = dateStr.split("-");
  const month = Number(monthStr);
  const day = Number(dayStr);
  const value = month * 100 + day;

  for (const range of ZODIAC_RANGES) {
    const start = range.start[0] * 100 + range.start[1];
    const end = range.end[0] * 100 + range.end[1];
    if (start <= end) {
      if (value >= start && value <= end) return range.key;
    } else if (value >= start || value <= end) {
      return range.key;
    }
  }
  return "capricorn";
}
