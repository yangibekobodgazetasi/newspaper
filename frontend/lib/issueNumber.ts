import type { Issue } from '@/types';

// Sof funksiyalar (API chaqiruvisiz) — client komponentlarda ham ishlatiladi.

/** "43" yoki qo'shma son uchun "43-44" */
export function formatIssueNumber(issue: Pick<Issue, 'number' | 'numberEnd'>): string {
  return issue.numberEnd ? `${issue.number}-${issue.numberEnd}` : String(issue.number);
}

/** Sonlar soni: qo'shma son (43-44) ikkita son sifatida hisoblanadi. */
export function countIssueNumbers(issues: Pick<Issue, 'number' | 'numberEnd'>[]): number {
  return issues.reduce((sum, i) => sum + (i.numberEnd ? i.numberEnd - i.number + 1 : 1), 0);
}
