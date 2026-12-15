/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

// sRGB ↔ CIELAB con iluminante D65 y observador de 2°

export type Lab = { L: number; a: number; b: number };
/** Canales de 0 a 255. */
export type Rgb = { r: number; g: number; b: number };

const WHITE = { X: 0.95047, Y: 1, Z: 1.08883 };
const EPS = 216 / 24389;
const KAPPA = 24389 / 27;

// matrices de la norma IEC 61966-2-1
const M = [
  [0.4124564, 0.3575761, 0.1804375],
  [0.2126729, 0.7151522, 0.072175],
  [0.0193339, 0.119192, 0.9503041],
] as const;
const M_INV = [
  [3.2404542, -1.5371385, -0.4985314],
  [-0.969266, 1.8760108, 0.041556],
  [0.0556434, -0.2040259, 1.0572252],
] as const;

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const f = (t: number) => (t > EPS ? Math.cbrt(t) : (KAPPA * t + 16) / 116);
const fInv = (t: number) => (t ** 3 > EPS ? t ** 3 : (116 * t - 16) / KAPPA);

function mul(m: typeof M | typeof M_INV, v: readonly [number, number, number]) {
  return m.map((row) => row[0] * v[0] + row[1] * v[1] + row[2] * v[2]) as [number, number, number];
}

export function srgbToLab({ r, g, b }: Rgb): Lab {
  const [X, Y, Z] = mul(M, [toLinear(r / 255), toLinear(g / 255), toLinear(b / 255)]);
  const fx = f(X / WHITE.X);
  const fy = f(Y / WHITE.Y);
  const fz = f(Z / WHITE.Z);
  return { L: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) };
}

/** Si el color se sale de sRGB lo recorto y lo digo en `clipped`. Los canales salen sin redondear. */
export function labToSrgb({ L, a, b }: Lab): Rgb & { clipped: boolean } {
  const fy = (L + 16) / 116;
  const fx = fy + a / 500;
  const fz = fy - b / 200;
  const lin = mul(M_INV, [WHITE.X * fInv(fx), WHITE.Y * fInv(fy), WHITE.Z * fInv(fz)]);
  let clipped = false;
  const [r, g, bl] = lin.map((c) => {
    const v = toGamma(Math.max(0, c)) * 255;
    // un pelín de margen para que los blancos y negros exactos no cuenten como recortados
    if (c < -1e-6 || v > 255 + 1e-6) clipped = true;
    return Math.min(255, Math.max(0, v));
  }) as [number, number, number];
  return { r, g, b: bl, clipped };
}

export const chroma = ({ a, b }: Lab) => Math.hypot(a, b);

/** Tono en grados, de 0 a 360. */
export function hue({ a, b }: Lab): number {
  const h = (Math.atan2(b, a) * 180) / Math.PI;
  return h < 0 ? h + 360 : h;
}

/** Calidez de −1 (frío) a 1 (cálido): min(1, C* ÷ chroma_full) · cos(h − hue_deg). */
export function warmth(
  lab: Lab,
  params: { readonly chroma_full: number; readonly hue_deg: number },
): number {
  const c = chroma(lab);
  if (c === 0) return 0;
  return (
    Math.min(1, c / params.chroma_full) * Math.cos(((hue(lab) - params.hue_deg) * Math.PI) / 180)
  );
}

export type MeanSd = { readonly mean: number; readonly sd: number };
export type LabReference = {
  readonly L: MeanSd;
  readonly a: MeanSd;
  readonly b: MeanSd;
  readonly C: MeanSd;
};

export const zScore = (value: number, ref: MeanSd) => (value - ref.mean) / ref.sd;

/** z de L*, a*, b* y C* frente a la referencia del estándar (reference.lab). */
export function zLab(lab: Lab, ref: LabReference) {
  return {
    L: zScore(lab.L, ref.L),
    a: zScore(lab.a, ref.a),
    b: zScore(lab.b, ref.b),
    C: zScore(chroma(lab), ref.C),
  };
}

/** Diferencia de color CIE76: distancia euclídea en CIELAB. */
export const deltaE76 = (p: Lab, q: Lab) => Math.hypot(p.L - q.L, p.a - q.a, p.b - q.b);
