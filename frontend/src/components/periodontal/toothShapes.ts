/**
 * Ilustraciones propias de OdontoNet por tipo de pieza para el periodontograma.
 *
 * Cada pieza se describe con medidas aproximadas de corona y raíz (mm, según
 * promedios anatómicos de referencia) y se dibuja con curvas Bézier a la escala
 * del gráfico (MM px por mm). Coordenadas de autor: la UAC está en y = 0, la
 * corona crece hacia +y, la raíz hacia −y, lo distal queda a la izquierda y el
 * centro de la columna en x = TOOTH_WIDTH / 2. ToothFace las orienta y refleja
 * según la arcada, la cara y el cuadrante con `toothTransform`.
 *
 * Son referencia visual para las líneas de margen y bolsa, no una reproducción
 * anatómica exacta.
 */
import { CEJ_Y, MM, TOOTH_WIDTH, type Apical } from "./periodontalChart";

export type CrownType = "incisor" | "lowerIncisor" | "canine" | "premolar" | "upperMolar" | "lowerFirstMolar" | "lowerMolar";

interface RootSpec {
  /** Largo desde la UAC, en mm. */
  length: number;
  /** Desvío distal del ápice, en mm. */
  curve: number;
}

export interface ToothSpec {
  name: string;
  type: CrownType;
  /** Alto de la corona, en mm. */
  crownHeight: number;
  /** Ancho mesiodistal máximo (contactos), en mm. */
  crownWidth: number;
  /** Ancho cervical, en mm. */
  neckWidth: number;
  /** Altura relativa de los contactos distal y mesial (0 = UAC, 1 = borde). */
  contacts?: [number, number];
  /** Bordes incisales más redondeados (incisivo lateral superior). */
  rounded?: boolean;
  /** Raíz bífida en su tercio apical (primer premolar superior): fracción del largo. */
  bifid?: number;
  /** Tronco radicular hasta la furcación, en mm (molares con raíces separadas). */
  trunk?: number;
  /** Raíces fusionadas (terceros molares). */
  fused?: boolean;
  /** Raíz palatina visible por detrás (molares superiores), largo en mm. */
  palatalRoot?: number;
  /** Raíces de distal a mesial. */
  roots: RootSpec[];
}

/** Piezas del lado derecho del paciente; el izquierdo usa las mismas, reflejadas. */
const SPECS: Record<number, ToothSpec> = {
  11: { name: "Incisivo central", type: "incisor", crownHeight: 10.5, crownWidth: 8.6, neckWidth: 7, contacts: [0.64, 0.78], roots: [{ length: 13, curve: 0.6 }] },
  12: { name: "Incisivo lateral", type: "incisor", crownHeight: 9, crownWidth: 6.6, neckWidth: 5, contacts: [0.58, 0.74], rounded: true, roots: [{ length: 13, curve: 1.4 }] },
  13: { name: "Canino", type: "canine", crownHeight: 10, crownWidth: 7.6, neckWidth: 5.6, roots: [{ length: 17, curve: 1.1 }] },
  14: { name: "Primer premolar", type: "premolar", crownHeight: 8.5, crownWidth: 7, neckWidth: 5, bifid: 0.55, roots: [{ length: 14, curve: 0.8 }] },
  15: { name: "Segundo premolar", type: "premolar", crownHeight: 8.5, crownWidth: 6.8, neckWidth: 5, roots: [{ length: 14, curve: 1 }] },
  16: { name: "Primer molar", type: "upperMolar", crownHeight: 7.5, crownWidth: 10.2, neckWidth: 8, trunk: 4, palatalRoot: 13, roots: [{ length: 12, curve: 1.6 }, { length: 12.5, curve: 0.5 }] },
  17: { name: "Segundo molar", type: "upperMolar", crownHeight: 7, crownWidth: 9.2, neckWidth: 7.2, trunk: 4.5, palatalRoot: 12, roots: [{ length: 11, curve: 1.9 }, { length: 11.5, curve: 0.9 }] },
  18: { name: "Tercer molar", type: "upperMolar", crownHeight: 6.5, crownWidth: 8.6, neckWidth: 6.6, fused: true, roots: [{ length: 10.5, curve: 2.2 }] },
  41: { name: "Incisivo central", type: "lowerIncisor", crownHeight: 9, crownWidth: 5.2, neckWidth: 3.6, contacts: [0.78, 0.8], roots: [{ length: 12.5, curve: 0.3 }] },
  42: { name: "Incisivo lateral", type: "lowerIncisor", crownHeight: 9.5, crownWidth: 5.8, neckWidth: 4, contacts: [0.72, 0.8], roots: [{ length: 14, curve: 0.7 }] },
  43: { name: "Canino", type: "canine", crownHeight: 11, crownWidth: 7, neckWidth: 5.4, roots: [{ length: 16, curve: 0.9 }] },
  44: { name: "Primer premolar", type: "premolar", crownHeight: 8.5, crownWidth: 7, neckWidth: 4.8, roots: [{ length: 14, curve: 0.6 }] },
  45: { name: "Segundo premolar", type: "premolar", crownHeight: 8, crownWidth: 7.1, neckWidth: 5, roots: [{ length: 14.5, curve: 0.9 }] },
  46: { name: "Primer molar", type: "lowerFirstMolar", crownHeight: 7.5, crownWidth: 11, neckWidth: 9, trunk: 3, roots: [{ length: 13, curve: 1.4 }, { length: 14, curve: 1.8 }] },
  47: { name: "Segundo molar", type: "lowerMolar", crownHeight: 7, crownWidth: 10.5, neckWidth: 8, trunk: 3.5, roots: [{ length: 12.5, curve: 1.7 }, { length: 13, curve: 1.9 }] },
  48: { name: "Tercer molar", type: "lowerMolar", crownHeight: 7, crownWidth: 10, neckWidth: 7.5, fused: true, roots: [{ length: 11, curve: 2.4 }] },
};

/** Especificación de la pieza (las del lado izquierdo usan la del derecho). */
export function toothSpec(tooth: number): ToothSpec {
  const upper = tooth < 30;
  return SPECS[(upper ? 10 : 40) + (tooth % 10)];
}

/** Alto de la corona en píxeles del gráfico. */
export const crownHeightPx = (tooth: number) => toothSpec(tooth).crownHeight * MM;

const CX = TOOTH_WIDTH / 2;
const r = (value: number) => Math.round(value * 100) / 100;
const curve = (...p: number[]) => ` C ${r(p[0])} ${r(p[1])}, ${r(p[2])} ${r(p[3])}, ${r(p[4])} ${r(p[5])}`;

/** Contorno de la corona (cara vestibular o lingual). */
export function crownPath(spec: ToothSpec): string {
  const n = (spec.neckWidth / 2) * MM;
  const c = (spec.crownWidth / 2) * MM;
  const H = spec.crownHeight * MM;
  const x = CX;
  let distal = 0.5;
  let mesial = 0.55;
  let edge: string;

  switch (spec.type) {
    case "incisor":
      [distal, mesial] = spec.contacts ?? [0.62, 0.76];
      edge = spec.rounded
        ? curve(x - c, H * 0.86, x - c * 0.85, H * 0.99, x - c * 0.45, H * 0.995) +
          curve(x - c * 0.1, H * 1.01, x + c * 0.4, H * 1.01, x + c * 0.72, H * 0.99) +
          curve(x + c * 0.95, H * 0.97, x + c, H * 0.88, x + c, H * mesial)
        : curve(x - c, H * 0.9, x - c * 0.8, H, x - c * 0.45, H * 0.995) +
          curve(x - c * 0.1, H * 1.01, x + c * 0.4, H * 1.01, x + c * 0.78, H * 0.995) +
          curve(x + c * 0.96, H * 0.985, x + c, H * 0.92, x + c, H * mesial);
      break;
    case "lowerIncisor":
      [distal, mesial] = spec.contacts ?? [0.78, 0.8];
      edge =
        curve(x - c, H * 0.95, x - c * 0.92, H, x - c * 0.6, H) +
        ` L ${r(x + c * 0.6)} ${r(H)}` +
        curve(x + c * 0.92, H, x + c, H * 0.95, x + c, H * mesial);
      break;
    case "canine":
      distal = 0.55;
      mesial = 0.68;
      edge =
        curve(x - c, H * 0.72, x - c * 0.55, H * 0.84, x - c * 0.25, H * 0.92) +
        curve(x - c * 0.1, H * 0.97, x, H, x + c * 0.08, H) +
        curve(x + c * 0.25, H * 0.99, x + c * 0.6, H * 0.9, x + c * 0.85, H * 0.82) +
        curve(x + c * 0.97, H * 0.78, x + c, H * 0.74, x + c, H * mesial);
      break;
    case "premolar":
      distal = 0.55;
      mesial = 0.6;
      edge =
        curve(x - c, H * 0.7, x - c * 0.6, H * 0.84, x - c * 0.3, H * 0.93) +
        curve(x - c * 0.12, H * 0.99, x - c * 0.02, H, x + c * 0.05, H) +
        curve(x + c * 0.15, H, x + c * 0.32, H * 0.97, x + c * 0.6, H * 0.88) +
        curve(x + c * 0.85, H * 0.8, x + c, H * 0.72, x + c, H * mesial);
      break;
    case "lowerFirstMolar":
      // Tres cúspides vestibulares: distal, distovestibular y mesiovestibular.
      edge =
        curve(x - c, H * 0.72, x - c * 0.9, H * 0.9, x - c * 0.68, H * 0.93) +
        curve(x - c * 0.52, H * 0.94, x - c * 0.45, H * 0.87, x - c * 0.38, H * 0.85) +
        curve(x - c * 0.3, H * 0.93, x - c * 0.15, H * 0.985, x, H * 0.985) +
        curve(x + c * 0.1, H * 0.985, x + c * 0.15, H * 0.88, x + c * 0.2, H * 0.86) +
        curve(x + c * 0.28, H * 0.95, x + c * 0.45, H, x + c * 0.6, H) +
        curve(x + c * 0.85, H, x + c, H * 0.82, x + c, H * mesial);
      break;
    default:
      // Molares con dos cúspides vestibulares y el surco entre ellas.
      edge =
        curve(x - c, H * 0.75, x - c * 0.8, H * 0.93, x - c * 0.48, H * 0.96) +
        curve(x - c * 0.25, H * 0.98, x - c * 0.12, H * 0.9, x - c * 0.04, H * 0.86) +
        curve(x + c * 0.05, H * 0.92, x + c * 0.2, H, x + c * 0.42, H) +
        curve(x + c * 0.72, H, x + c * 0.95, H * 0.85, x + c, H * mesial);
  }

  return (
    `M ${r(x - n)} 0` +
    curve(x - n - (c - n) * 0.3, H * 0.18, x - c, H * distal * 0.55, x - c, H * distal) +
    edge +
    curve(x + c, H * mesial * 0.55, x + n + (c - n) * 0.3, H * 0.18, x + n, 0) +
    " Z"
  );
}

function singleRoot(x0: number, n: number, length: number, tilt: number): string {
  const L = length;
  return (
    `M ${r(x0 - n)} 0` +
    curve(x0 - n, -L * 0.4, x0 - n * 0.45 + tilt * 0.7, -L * 0.88, x0 + tilt - 1.4, -L + 1.2) +
    ` Q ${r(x0 + tilt)} ${r(-L - 1)} ${r(x0 + tilt + 1.4)} ${r(-L + 1.2)}` +
    curve(x0 + n * 0.45 + tilt * 0.7, -L * 0.88, x0 + n, -L * 0.4, x0 + n, 0) +
    " Z"
  );
}

function twoRoots(n: number, trunk: number, lengths: [number, number], tilts: [number, number], spread: number, widthRatio: number): string {
  const x = CX;
  const T = trunk;
  const [Ll, Lr] = lengths;
  const [tl, tr] = tilts;
  const xL = x - n * spread;
  const xR = x + n * spread;
  const rw = n * widthRatio;
  return (
    `M ${r(x - n)} 0` +
    curve(x - n - 0.3, -T * 0.8, xL - rw + tl * 0.4, -(T + (Ll - T) * 0.45), xL - rw * 0.4 + tl, -Ll + 1.2) +
    ` Q ${r(xL + tl)} ${r(-Ll - 1)} ${r(xL + rw * 0.4 + tl)} ${r(-Ll + 1.2)}` +
    curve(xL + rw * 0.8 + tl * 0.5, -(T + (Ll - T) * 0.5), xL + rw, -T * 1.25, x - n * 0.16, -T * 1.03) +
    ` Q ${r(x)} ${r(-T * 0.94)} ${r(x + n * 0.16)} ${r(-T * 1.03)}` +
    curve(xR - rw, -T * 1.25, xR - rw * 0.8 + tr * 0.5, -(T + (Lr - T) * 0.5), xR - rw * 0.4 + tr, -Lr + 1.2) +
    ` Q ${r(xR + tr)} ${r(-Lr - 1)} ${r(xR + rw * 0.4 + tr)} ${r(-Lr + 1.2)}` +
    curve(xR + rw + tr * 0.4, -(T + (Lr - T) * 0.45), x + n + 0.3, -T * 0.8, x + n, 0) +
    " Z"
  );
}

/** Contorno de las raíces visibles. */
export function rootPath(spec: ToothSpec): string {
  const n = (spec.neckWidth / 2) * MM;
  const [first, second] = spec.roots;
  const L = first.length * MM;
  const tilt = -first.curve * MM;
  if (spec.fused) return singleRoot(CX, n * 0.92, L, tilt);
  if (spec.bifid) return twoRoots(n, L * spec.bifid, [L, L * 0.97], [tilt, tilt * 0.6], 0.3, 0.42);
  if (second) {
    return twoRoots(n, (spec.trunk ?? 4) * MM, [L, second.length * MM], [tilt, -second.curve * MM], 0.5, 0.46);
  }
  return singleRoot(CX, n, L, tilt);
}

/** Raíz palatina de los molares superiores, por detrás de las vestibulares. */
export function palatalRootPath(spec: ToothSpec): string | null {
  if (!spec.palatalRoot) return null;
  return singleRoot(CX + 1, (spec.neckWidth / 2) * MM * 0.42, spec.palatalRoot * MM, -0.3 * MM);
}

/** Surco de las raíces fusionadas. */
export function fusedGroovePath(spec: ToothSpec): string | null {
  if (!spec.fused) return null;
  const L = spec.roots[0].length * MM;
  return `M ${CX} ${r(-L * 0.18)} Q ${CX - 1} ${r(-L * 0.55)} ${r(CX - spec.roots[0].curve * MM * 0.8)} ${r(-L * 0.85)}`;
}

/** Detalles de la superficie de la corona: lóbulos, crestas y surcos. */
export function crownDetails(spec: ToothSpec): { grooves: string[]; ridge: string | null; pits: [number, number][] } {
  const c = (spec.crownWidth / 2) * MM;
  const H = spec.crownHeight * MM;
  const x = CX;
  const grooves: string[] = [];
  const pits: [number, number][] = [];
  let ridge: string | null = null;

  if (spec.type === "incisor" || spec.type === "lowerIncisor") {
    for (const k of [-0.33, 0.33]) {
      grooves.push(`M ${r(x + c * k)} ${r(H * 0.38)} Q ${r(x + c * k * 0.92)} ${r(H * 0.68)} ${r(x + c * k * 0.85)} ${r(H * 0.93)}`);
    }
  }
  if (spec.type === "canine" || spec.type === "premolar") {
    ridge = `M ${r(x + c * 0.02)} ${r(H * 0.3)} Q ${r(x + c * 0.06)} ${r(H * 0.7)} ${r(x + c * 0.05)} ${r(H * 0.96)}`;
  }
  if (spec.type === "upperMolar" || spec.type === "lowerMolar") {
    grooves.push(`M ${r(x - c * 0.04)} ${r(H * 0.86)} Q ${r(x - c * 0.06)} ${r(H * 0.65)} ${r(x - c * 0.05)} ${r(H * 0.48)}`);
    pits.push([r(x - c * 0.05), r(H * 0.47)]);
  }
  if (spec.type === "lowerFirstMolar") {
    for (const k of [-0.38, 0.2]) {
      grooves.push(`M ${r(x + c * k)} ${r(H * 0.85)} Q ${r(x + c * (k - 0.02))} ${r(H * 0.65)} ${r(x + c * (k - 0.01))} ${r(H * 0.5)}`);
    }
  }
  return { grooves, ridge, pits };
}

/** Brillo del esmalte (zona y punto especular), en coordenadas de autor. */
export function crownHighlight(spec: ToothSpec) {
  const c = (spec.crownWidth / 2) * MM;
  const H = spec.crownHeight * MM;
  return {
    soft: { cx: r(CX + c * 0.3), cy: r(H * 0.45), rx: r(c * 0.16), ry: r(H * 0.24) },
    spot: { cx: r(CX + c * 0.36), cy: r(H * 0.32), rx: 0.9, ry: r(H * 0.08) },
  };
}

/** Implante: pilar y cuerpo con rosca, bajo la corona de la pieza. */
export function implantPaths() {
  const L = 11 * MM;
  const w = 2.1 * MM;
  const x = CX;
  const abutment = `M ${r(x - 1.6 * MM)} 1 L ${r(x - 1.3 * MM)} -4 L ${r(x + 1.3 * MM)} -4 L ${r(x + 1.6 * MM)} 1 Z`;
  const body = `M ${r(x - w)} -4 L ${r(x - w * 0.75)} ${r(-L + 3)} Q ${x} ${r(-L - 1.5)} ${r(x + w * 0.75)} ${r(-L + 3)} L ${r(x + w)} -4 Z`;
  const threads = Array.from({ length: 8 }, (_, i) => {
    const y = -6 - i * 3.4;
    const k = 1 - (i / 8) * 0.25;
    return `M ${r(x - w * k - 0.8)} ${r(y)} L ${r(x + w * k + 0.8)} ${r(y - 1.6)}`;
  }).join(" ");
  return { abutment, body, threads };
}

/**
 * Transformación SVG de las coordenadas de autor a la columna de la pieza:
 * la raíz va hacia `apical` y las piezas de los cuadrantes 2 y 3 se reflejan
 * para que lo distal quede hacia afuera, como los sitios.
 */
export function toothTransform(tooth: number, x0: number, apical: Apical): string {
  const quadrant = Math.floor(tooth / 10);
  const mirror = quadrant === 2 || quadrant === 3;
  return `translate(${x0 + (mirror ? TOOTH_WIDTH : 0)} ${CEJ_Y}) scale(${mirror ? -1 : 1} ${-apical})`;
}
