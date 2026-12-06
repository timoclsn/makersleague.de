import { cx } from "cva";
import { format as formatDfns } from "date-fns";
import { de } from "date-fns/locale";

const NEXT_PUBLIC_VERCEL_ENV = process.env.NEXT_PUBLIC_VERCEL_ENV;
const NEXT_PUBLIC_VERCEL_URL = process.env.NEXT_PUBLIC_VERCEL_URL;
const PORT = process.env.PORT;

export const isProductionDeployment = NEXT_PUBLIC_VERCEL_ENV === "production";

export const getBaseUrl = () => {
  if (isProductionDeployment) return "https://makersleague.de";
  if (NEXT_PUBLIC_VERCEL_URL) return `https://${NEXT_PUBLIC_VERCEL_URL}`;
  return `http://localhost:${PORT ?? 3000}`;
};

export const formatDate = (date: number | Date, format: string) =>
  formatDfns(date, format, { locale: de });

/**
 * Wait for a specified amount of time.
 * @param ms - The number of milliseconds to wait.
 * @returns A promise that resolves after the specified time has elapsed.
 */
export const wait = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export const cn = cx;

/**
 * Shuffle a copy of an array in an order that only changes once a day.
 *
 * Pages are regenerated (ISR) every hour. Vercel only bills an ISR write when
 * the regenerated page differs from the cached one, so a truly random order
 * makes every regeneration a paid write. A daily order keeps the variety but
 * lets unchanged pages regenerate for free.
 *
 * @param array - The array to shuffle (not modified).
 * @param key - Extra seed so different sections/pages get different orders.
 * @param date - Day that picks the order (defaults to today, UTC).
 * @returns A new array in a pseudo-random order that is stable for the day.
 */
export const dailyShuffle = <T>(
  array: ReadonlyArray<T>,
  key = "",
  date: Date = new Date(),
): Array<T> => {
  const random = seededRandom(`${date.toISOString().slice(0, 10)}:${key}`);
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

/** Deterministic PRNG (mulberry32) seeded from a string hash (FNV-1a). */
const seededRandom = (seed: string) => {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash = Math.imul(hash ^ seed.charCodeAt(i), 16777619);
  }
  let state = hash >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/**
 * Checks if a given date is today's birthday (comparing only month and day)
 * @param birthDate - The birth date to check
 * @param today - Optional reference date (defaults to current date)
 * @returns boolean indicating if it's the birthday
 */
export const isBirthday = (
  birthDate: Date,
  today: Date = new Date(),
): boolean => {
  return (
    today.getDate() === birthDate.getDate() &&
    today.getMonth() === birthDate.getMonth()
  );
};
