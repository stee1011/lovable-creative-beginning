/** Deterministic pseudo-random generator so demo data is identical on server and browser. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
/** Fixed reference "today" for demo records. */
export const REF_DATE = Date.UTC(2026, 11, 6, 9, 0, 0);
export const daysAgo = (d: number, hour = 9) =>
  new Date(REF_DATE - d * 86400000 + (hour - 9) * 3600000).toISOString();
export const pick = <T>(arr: readonly T[], r: number): T =>
  arr[Math.floor(r * arr.length) % arr.length] as T;
