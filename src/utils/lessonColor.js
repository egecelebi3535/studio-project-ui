// Ders adından sabit bir renk numarası (0-5) üretir; aynı ders her yerde aynı renkte görünür.
export function lessonTone(name = '') {
  let total = 0;
  for (const char of name) total = (total * 31 + char.codePointAt(0)) >>> 0;
  return total % 6;
}
