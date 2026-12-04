/**
 * O'zbek lotin yozuvini YANGI alifboga o'tkazish:
 *   o' → ö,  g' → ğ,  sh → ş,  ch → ç   (bosh harflar ham: O' → Ö, Sh/SH → Ş ...)
 *
 * Bazadagi matnlar (yangiliklar, sahifalar) o'zgartirilmaydi — sayt ularni faqat
 * o'zbekcha sahifada ko'rsatishdan oldin shu funksiya orqali o'tkazadi. Shuning
 * uchun admin panelga eski yozuvda kiritilgan matn ham saytda yangi alifboda chiqadi.
 *
 * Tegilmaydigan qismlar: havolalar (http..., www...), e-mail manzillar, HTML teglar
 * va ularning atributlari, ICU o'zgaruvchilari ({count}, {year} ...).
 */

// o' / g' dan keyingi tutuq belgisining barcha ko'rinishlari: ' ‘ ’ ʻ ʼ `
const APOS = "['‘’ʻʼ`]";

const RULES: [RegExp, string][] = [
  [new RegExp(`o${APOS}`, 'g'), 'ö'],
  [new RegExp(`O${APOS}`, 'g'), 'Ö'],
  [new RegExp(`g${APOS}`, 'g'), 'ğ'],
  [new RegExp(`G${APOS}`, 'g'), 'Ğ'],
  [/sh/g, 'ş'],
  [/S[hH]/g, 'Ş'],
  [/ch/g, 'ç'],
  [/C[hH]/g, 'Ç'],
];

function convertPlain(text: string): string {
  let out = text;
  for (const [re, to] of RULES) out = out.replace(re, to);
  return out;
}

// Havola, e-mail, HTML teg yoki ICU o'zgaruvchisi — bular o'z holicha qoladi.
const PROTECTED = /(https?:\/\/[^\s<>"']+|www\.[^\s<>"']+|[\w.+-]+@[\w-]+\.[\w.-]+|<[^>]*>|\{[^{}]*\}|&[a-z]+;)/gi;

/** Matnni yangi alifboga o'tkazadi (oddiy matn yoki HTML). */
export function toNewUzAlphabet(text: string): string {
  if (!text) return text;
  return text
    .split(PROTECTED)
    .map((part, i) => (i % 2 === 1 ? part : convertPlain(part)))
    .join('');
}

// Bu kalitlardagi qiymatlar matn emas (manzil, slug, fayl, kod...) — o'zgartirilmaydi.
const SKIP_KEY = /(slug|url|href|src|image|icon|cover|path|link|email|phone|tel|id|key|kind|format|locale|lang|date|at|color|type|status|variant|mime)s?$/i;

/** API javobidagi barcha matn qiymatlarini (ichma-ich obyektlar bilan) yangi alifboga o'tkazadi. */
export function convertUzContent<T>(value: T, key = ''): T {
  if (typeof value === 'string') {
    return (SKIP_KEY.test(key) ? value : toNewUzAlphabet(value)) as T;
  }
  if (Array.isArray(value)) {
    return value.map((v) => convertUzContent(v, key)) as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = convertUzContent(v, k);
    return out as T;
  }
  return value;
}

/**
 * Teskari o'girish — qidiruv so'rovi uchun: bazadagi matnlar eski yozuvda saqlanadi,
 * shuning uchun foydalanuvchi "ş" bilan yozgan so'zni "sh" ga qaytaramiz.
 */
export function fromNewUzAlphabet(text: string): string {
  return text
    .replace(/ö/g, "o'")
    .replace(/Ö/g, "O'")
    .replace(/ğ/g, "g'")
    .replace(/Ğ/g, "G'")
    .replace(/ş/g, 'sh')
    .replace(/Ş/g, 'Sh')
    .replace(/ç/g, 'ch')
    .replace(/Ç/g, 'Ch');
}
