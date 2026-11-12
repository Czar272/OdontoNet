import { useId } from "react";

import { crownPath, rootPath, toothSpec } from "../periodontal/toothShapes";
import { TOOTH_WIDTH } from "../periodontal/periodontalChart";

/** Piezas del sector anterosuperior, de derecha a izquierda del paciente. */
const TEETH = [15, 14, 13, 12, 11, 21, 22, 23, 24, 25];
const GAP = 34;
const CEJ = 70;

/**
 * Ilustración decorativa de la pantalla de acceso: el sector anterior superior
 * con las mismas piezas dibujadas del periodontograma y la encía festoneada.
 */
export default function SmileIllustration({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const width = GAP * (TEETH.length - 1) + TOOTH_WIDTH;
  // Ligera curva de arcada: los centrales más abajo que los premolares.
  const drop = (index: number) => 10 - Math.abs(index - (TEETH.length - 1) / 2) * 2.2;

  const placed = TEETH.map((tooth, index) => {
    const mirror = Math.floor(tooth / 10) === 2;
    const x = index * GAP;
    const y = CEJ + drop(index);
    return {
      tooth,
      spec: toothSpec(tooth),
      center: x + TOOTH_WIDTH / 2,
      y,
      transform: `translate(${x + (mirror ? TOOTH_WIDTH : 0)} ${y}) scale(${mirror ? -1 : 1} 1)`,
    };
  });

  // Encía festoneada: más alta sobre el centro de cada pieza (papilas entre piezas).
  let gum = `M 0 ${placed[0].y + 4}`;
  placed.forEach((item, index) => {
    const next = placed[index + 1];
    const endX = next ? (item.center + next.center) / 2 : width;
    const endY = next ? (item.y + next.y) / 2 + 3 : item.y + 4;
    gum += ` Q ${item.center} ${item.y - 9} ${endX} ${endY}`;
  });
  gum += ` L ${width} 0 L 0 0 Z`;

  return (
    <svg viewBox={`0 0 ${width} 125`} className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${uid}-enamel`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#d4dade" />
          <stop offset="0.5" stopColor="#fffefa" />
          <stop offset="1" stopColor="#c9d0d5" />
        </linearGradient>
        <linearGradient id={`${uid}-incisal`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0.7" stopColor="#b7c6d4" stopOpacity="0" />
          <stop offset="1" stopColor="#a9bccd" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id={`${uid}-root`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#d2b986" />
          <stop offset="0.5" stopColor="#f8efd9" />
          <stop offset="1" stopColor="#c9ae78" />
        </linearGradient>
        <linearGradient id={`${uid}-gum`} x1="0" x2="0" y1="1" y2="0">
          <stop offset="0" stopColor="#e98b98" stopOpacity="0.95" />
          <stop offset="0.6" stopColor="#ef9fab" stopOpacity="0.55" />
          <stop offset="1" stopColor="#f3b9c1" stopOpacity="0" />
        </linearGradient>
      </defs>

      {placed.map((item) => (
        <path key={`r${item.tooth}`} transform={item.transform} d={rootPath(item.spec)}
          fill={`url(#${uid}-root)`} stroke="#ae9767" strokeWidth={0.7} />
      ))}
      <path d={gum} fill={`url(#${uid}-gum)`} />
      {placed.map((item) => (
        <g key={`c${item.tooth}`} transform={item.transform}>
          <path d={crownPath(item.spec)} fill={`url(#${uid}-enamel)`} stroke="#98a2ab" strokeWidth={0.7} />
          <path d={crownPath(item.spec)} fill={`url(#${uid}-incisal)`} />
        </g>
      ))}
    </svg>
  );
}
