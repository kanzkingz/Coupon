export type Satang = number;

const SATANG_PER_BAHT = 100;
const BASIS_POINTS_PER_WHOLE = 10_000;

export const toSatang = (baht: number): Satang =>
  Math.round(baht * SATANG_PER_BAHT);

export const toBaht = (satang: Satang): number => satang / SATANG_PER_BAHT;

export const wholeBahtWithinPercent = (
  amount: Satang,
  percentage: number,
): Satang =>
  Math.floor((amount * percentage) / (100 * SATANG_PER_BAHT)) * SATANG_PER_BAHT;

export const mulDivRounded = (a: number, b: number, c: number): number => {
  const divisor = BigInt(c);
  return Number((2n * BigInt(a) * BigInt(b) + divisor) / (2n * divisor));
};

export const percentOf = (amount: Satang, percentage: number): Satang =>
  mulDivRounded(amount, Math.round(percentage * 100), BASIS_POINTS_PER_WHOLE);
