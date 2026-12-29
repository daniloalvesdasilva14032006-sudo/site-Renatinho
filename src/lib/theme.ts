/**
 * Calcula automaticamente contraste legível (texto escuro em fundos amarelos/claros
 * e texto branco em fundos escuros) + tom suave de destaque para evitar brilho estourado.
 */
function parseHex(hex: string): [number, number, number] {
  const clean = (hex || "#E5AC12").replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [229, 172, 18];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toH = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, "0");
  return `#${toH(r)}${toH(g)}${toH(b)}`;
}

export function computeBrandTheme(primaryHex: string, darkHex?: string) {
  const [r, g, b] = parseHex(primaryHex);
  // Relative luminance (WCAG)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const isLight = luminance > 0.56;

  // Texto que vai EM CIMA de botões/faixas da cor principal
  const brandInk = isLight ? "#18181B" : "#FFFFFF";

  // Cor para ícones e textos sobre fundo branco (escurece automaticamente se for amarelo claro)
  const brandText = isLight ? rgbToHex(r * 0.62, g * 0.54, b * 0.25) : primaryHex;

  // Cor de hover / borda mais profunda
  const brandDark =
    darkHex && darkHex.toLowerCase() !== primaryHex.toLowerCase()
      ? darkHex
      : rgbToHex(r * 0.84, g * 0.8, b * 0.72);

  // Fundo bem suave (estilo creme quente quando amarelo)
  const brandSoft = rgbToHex(
    r + (255 - r) * 0.89,
    g + (255 - g) * 0.89,
    b + (255 - b) * 0.89
  );

  return {
    "--color-brand": primaryHex,
    "--color-brand-dark": brandDark,
    "--color-brand-ink": brandInk,
    "--color-brand-text": brandText,
    "--color-brand-soft": brandSoft,
  } as Record<string, string>;
}
