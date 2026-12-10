import { api, uploadFile } from './api';
import type { Issue, PdfSpec, UploadedPdf } from '@/types';

/** "43" yoki qo'shma son uchun "43-44" */
export function formatIssueNumber(issue: Pick<Issue, 'number' | 'numberEnd'>): string {
  return issue.numberEnd ? `${issue.number}-${issue.numberEnd}` : String(issue.number);
}

/**
 * "43" yoki "43-44" (tire, uzun tire yoki bo'sh joy bilan) ni ajratadi.
 * Noto'g'ri bo'lsa `null`.
 */
export function parseIssueNumber(raw: string): { number: number; numberEnd: number | null } | null {
  const m = raw.trim().match(/^(\d+)\s*(?:[-–—]\s*(\d+))?$/);
  if (!m) return null;
  const number = Number(m[1]);
  const numberEnd = m[2] ? Number(m[2]) : null;
  if (number < 1 || (numberEnd !== null && numberEnd <= number)) return null;
  return { number, numberEnd };
}

/**
 * PDF chegaralari backenddan olinadi (`types/fileSpecs.ts`) — admin panelda
 * takroriy konstanta yozilmagan, shuning uchun frontend va backend validatsiyasi
 * hech qachon bir-biridan ajralib qolmaydi.
 */
export async function getPdfSpec(): Promise<PdfSpec> {
  return api.get<PdfSpec>('/admin/issues/pdf-spec');
}

export async function uploadIssuePdf(file: File): Promise<UploadedPdf> {
  const form = new FormData();
  form.append('file', file);
  return uploadFile<UploadedPdf>('/admin/issues/upload-pdf', form);
}

/** Sonlar soni: qo'shma son (43-44) ikkita son sifatida hisoblanadi. */
export function countIssueNumbers(issues: Pick<Issue, 'number' | 'numberEnd'>[]): number {
  return issues.reduce((sum, i) => sum + (i.numberEnd ? i.numberEnd - i.number + 1 : 1), 0);
}
