import { useId } from "react";

import type { SiteData, ToothData } from "../../types/periodontal";
import {
  CEJ_Y,
  FACE_HEIGHT,
  SITE_X,
  TOOTH_WIDTH,
  apicalOf,
  displayEntrances,
  displaySites,
  MM,
  marginY,
  pocketY,
  type Arch,
  type Face,
} from "./periodontalChart";
import {
  crownDetails,
  crownHeightPx,
  crownHighlight,
  crownPath,
  fusedGroovePath,
  implantPaths,
  palatalRootPath,
  rootPath,
  toothSpec,
  toothTransform,
} from "./toothShapes";

interface ToothFaceProps {
  arch: Arch;
  face: Face;
  /** Piezas de la arcada en orden de pantalla. */
  teeth: ToothData[];
  /** Piezas resaltadas (p. ej. cambios al comparar). */
  highlighted?: Set<number>;
}

const COLORS = {
  margin: "#dc2626", // margen gingival
  pocket: "#1d4ed8", // fondo de la bolsa
  cej: "#8a97a8",
  bleeding: "#dc2626",
  suppuration: "#d4a106",
  plaque: "#0284c7",
};

/** Relleno de la bolsa según el sondaje más profundo de la pieza en esta cara. */
function pocketFill(sites: SiteData[]): string {
  const deepest = Math.max(0, ...sites.map((site) => site.probing_depth ?? 0));
  if (deepest >= 6) return "rgba(29, 78, 216, 0.6)";
  if (deepest >= 4) return "rgba(37, 99, 235, 0.42)";
  return "rgba(37, 99, 235, 0.24)";
}

/** Gota (sangrado, supuración) centrada en (x, y). */
const drop = (x: number, y: number) =>
  `M ${x} ${y - 4.6} C ${x + 3.6} ${y - 0.4}, ${x + 3.6} ${y + 4}, ${x} ${y + 4} C ${x - 3.6} ${y + 4}, ${x - 3.6} ${y - 0.4}, ${x} ${y - 4.6} Z`;

/** Encía que recubre la raíz: hacia apical desde el margen gingival. */
const GUM_DEPTH = 74;

/**
 * Dibujo de una cara de una arcada (ODON-186). Ilustraciones propias de
 * OdontoNet por tipo de pieza (toothShapes.ts); la encía sigue al margen
 * gingival, la línea roja es el margen y la azul el fondo de la bolsa, todo
 * recalculado a cada valor que se escribe. Lo sombreado en azul es la bolsa,
 * más intenso cuanto más profunda.
 */
export default function ToothFace({ arch, face, teeth, highlighted }: ToothFaceProps) {
  const uid = useId().replace(/:/g, "");
  const ids = {
    enamel: `${uid}-enamel`,
    cervical: `${uid}-cervical`,
    incisal: `${uid}-incisal`,
    root: `${uid}-root`,
    rootShade: `${uid}-root-shade`,
    titanium: `${uid}-titanium`,
    gum: `${uid}-gum`,
  };
  const apical = apicalOf(arch, face);
  const width = teeth.length * TOOTH_WIDTH;
  const faceName =
    face === "buccal" ? "vestibular" : arch === "upper" ? "palatina" : "lingual";
  const implant = implantPaths();

  return (
    <svg
      role="img"
      aria-label={`Dibujo de la cara ${faceName} de la arcada ${arch === "upper" ? "superior" : "inferior"}${
        highlighted && teeth.some((tooth) => highlighted.has(tooth.tooth))
          ? `; piezas resaltadas: ${teeth.filter((tooth) => highlighted.has(tooth.tooth)).map((tooth) => tooth.tooth).join(", ")}`
          : ""
      }`}
      viewBox={`0 0 ${width} ${FACE_HEIGHT}`}
      width={width}
      height={FACE_HEIGHT}
      className="block"
    >
      <defs>
        <linearGradient id={ids.enamel} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#d4dade" />
          <stop offset="0.22" stopColor="#f2f4f2" />
          <stop offset="0.5" stopColor="#fffefa" />
          <stop offset="0.8" stopColor="#f1f0ea" />
          <stop offset="1" stopColor="#c9d0d5" />
        </linearGradient>
        <linearGradient id={ids.cervical} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#e3cf9f" stopOpacity="0.6" />
          <stop offset="0.32" stopColor="#e3cf9f" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={ids.incisal} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0.72" stopColor="#b7c6d4" stopOpacity="0" />
          <stop offset="1" stopColor="#a9bccd" stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id={ids.root} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#d2b986" />
          <stop offset="0.3" stopColor="#eddfbc" />
          <stop offset="0.52" stopColor="#f8efd9" />
          <stop offset="0.78" stopColor="#e7d4aa" />
          <stop offset="1" stopColor="#c9ae78" />
        </linearGradient>
        <linearGradient id={ids.rootShade} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#a98a52" stopOpacity="0.38" />
          <stop offset="0.55" stopColor="#a98a52" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={ids.titanium} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#7f8a97" />
          <stop offset="0.45" stopColor="#eef1f4" />
          <stop offset="1" stopColor="#76818e" />
        </linearGradient>
        <linearGradient id={ids.gum} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={CEJ_Y} y2={CEJ_Y + apical * GUM_DEPTH}>
          <stop offset="0" stopColor="#e98b98" stopOpacity="0.72" />
          <stop offset="0.55" stopColor="#f0aab4" stopOpacity="0.4" />
          <stop offset="1" stopColor="#f3b9c1" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Referencias cada 2 mm, como una regla de sonda (más marcadas cada 10 mm). */}
      {Array.from({ length: 15 }, (_, i) => i + 1).map((step) => {
        const y = CEJ_Y + apical * step * 2 * MM;
        return (
          <line key={y} x1={0} x2={width} y1={y} y2={y}
            stroke={step % 5 === 0 ? "#e3e8ee" : "#f1f3f6"} strokeWidth={0.6} />
        );
      })}

      {teeth.map((tooth, index) => {
        const x0 = index * TOOTH_WIDTH;
        const sites = displaySites(tooth.tooth, face);
        const data = sites.map((site) => tooth.sites[site]);
        const points = (fn: (i: number) => number) =>
          SITE_X.map((x, i) => `${x0 + x},${fn(i)}`).join(" ");
        const margin = points((i) => marginY(apical, data[i].gingival_margin));
        const pocket = points((i) => pocketY(apical, data[i]));
        const hasData = data.some((site) => site.probing_depth !== null || site.gingival_margin !== null);
        const entrances = displayEntrances(tooth.tooth, face);
        const spec = toothSpec(tooth.tooth);
        const transform = toothTransform(tooth.tooth, x0, apical);
        const crown = crownPath(spec);
        const details = crownDetails(spec);
        const highlight = crownHighlight(spec);
        const palatal = palatalRootPath(spec);
        const groove = fusedGroovePath(spec);
        const anterior = spec.type === "incisor" || spec.type === "lowerIncisor" || spec.type === "canine";

        // Encía: sigue al margen en cada sitio y se prolonga a los bordes de la columna.
        const gumX = [0, ...SITE_X, TOOTH_WIDTH];
        const gumMargin = [data[0], ...data, data[2]].map((site) => site.gingival_margin);
        const gumEdge = gumX.map((x, i) => `${x0 + x},${marginY(apical, gumMargin[i])}`).join(" ");
        const gum = `${gumEdge} ${x0 + TOOTH_WIDTH},${CEJ_Y + apical * GUM_DEPTH} ${x0},${CEJ_Y + apical * GUM_DEPTH}`;
        // Con margen positivo la encía también cubre parte de la corona.
        const covers = gumMargin.some((value) => (value ?? 0) > 0);
        const cover = `${gumX.map((x, i) => `${x0 + x},${marginY(apical, Math.max(0, gumMargin[i] ?? 0))}`).join(" ")} ${x0 + TOOTH_WIDTH},${CEJ_Y} ${x0},${CEJ_Y}`;

        return (
          <g key={tooth.tooth} data-tooth={tooth.tooth}>
            {highlighted?.has(tooth.tooth) && (
              <rect x={x0 + 1} y={2} width={TOOTH_WIDTH - 2} height={FACE_HEIGHT - 4} rx={6}
                fill="rgba(245, 158, 11, 0.12)" stroke="#f59e0b" strokeWidth={1} />
            )}

            {tooth.missing ? (
              // Pieza ausente: solo el contorno punteado, sin líneas.
              <g transform={transform} opacity={0.6}>
                <path d={rootPath(spec)} fill="#f8fafc" stroke="#b8c0cb" strokeWidth={1} strokeDasharray="3 3" />
                <path d={crown} fill="#f8fafc" stroke="#b8c0cb" strokeWidth={1} strokeDasharray="3 3" />
              </g>
            ) : (
              <>
                <g transform={transform}>
                  {tooth.implant ? (
                    <>
                      <path d={implant.abutment} fill={`url(#${ids.titanium})`} stroke="#5f6b78" strokeWidth={0.7} />
                      <path d={implant.body} fill={`url(#${ids.titanium})`} stroke="#5f6b78" strokeWidth={0.8} />
                      <path d={implant.threads} stroke="#6b7684" strokeWidth={1.1} strokeLinecap="round" fill="none" />
                    </>
                  ) : (
                    <>
                      {palatal && <path d={palatal} fill="#d6c194" stroke="#b39d6c" strokeWidth={0.7} />}
                      <path d={rootPath(spec)} fill={`url(#${ids.root})`} stroke="#ae9767" strokeWidth={0.8} strokeLinejoin="round" />
                      <path d={rootPath(spec)} fill={`url(#${ids.rootShade})`} />
                      {groove && <path d={groove} stroke="#c4ab78" strokeWidth={0.8} fill="none" />}
                    </>
                  )}
                </g>

                <polygon points={gum} fill={`url(#${ids.gum})`} />

                <g transform={transform}>
                  <path d={crown} fill={`url(#${ids.enamel})`} stroke="#98a2ab" strokeWidth={0.8} strokeLinejoin="round" />
                  <path d={crown} fill={`url(#${ids.cervical})`} />
                  {anterior && <path d={crown} fill={`url(#${ids.incisal})`} />}
                  {details.grooves.map((d) => (
                    <path key={d} d={d} stroke={anterior ? "#dde2e3" : "#b7bcb4"} strokeWidth={anterior ? 0.9 : 0.8} fill="none" />
                  ))}
                  {details.pits.map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={0.9} fill="#a9ada5" />)}
                  {details.ridge && <path d={details.ridge} stroke="#ffffff" strokeWidth={2.2} strokeLinecap="round" opacity={0.8} fill="none" />}
                  <ellipse {...highlight.soft} fill="#ffffff" opacity={0.7} />
                  <ellipse {...highlight.spot} fill="#ffffff" />
                </g>

                {covers && <polygon points={cover} fill="#ec9aa6" fillOpacity={0.62} />}

                <line x1={x0} x2={x0 + TOOTH_WIDTH} y1={CEJ_Y} y2={CEJ_Y} stroke={COLORS.cej} strokeDasharray="2 2" strokeWidth={0.8} />

                {hasData && (
                  <>
                    <polygon
                      points={`${margin} ${pocket.split(" ").reverse().join(" ")}`}
                      fill={pocketFill(data)}
                      data-testid={`pocket-${face}-${tooth.tooth}`}
                    />
                    <polyline points={margin} fill="none" stroke={COLORS.margin} strokeWidth={2} strokeLinejoin="round"
                      data-testid={`margin-${face}-${tooth.tooth}`} />
                    <polyline points={pocket} fill="none" stroke={COLORS.pocket} strokeWidth={2} strokeLinejoin="round"
                      data-testid={`depth-${face}-${tooth.tooth}`} />
                    {data.map((site, i) => (
                      <g key={sites[i]}>
                        <circle cx={x0 + SITE_X[i]} cy={marginY(apical, site.gingival_margin)} r={1.8}
                          fill="#ffffff" stroke={COLORS.margin} strokeWidth={1.2} />
                        <circle cx={x0 + SITE_X[i]} cy={pocketY(apical, site)} r={1.8}
                          fill="#ffffff" stroke={COLORS.pocket} strokeWidth={1.2} />
                      </g>
                    ))}
                  </>
                )}

                {/* Sangrado, supuración y placa junto al margen: se mueven con la encía. */}
                {data.map((site, i) => {
                  const x = x0 + SITE_X[i];
                  const base = marginY(apical, site.gingival_margin);
                  return (
                    <g key={sites[i]}>
                      {site.bleeding && <path d={drop(x, base - apical * 7)} fill={COLORS.bleeding} stroke="#ffffff" strokeWidth={1} />}
                      {site.suppuration && <path d={drop(x, base - apical * 15)} fill={COLORS.suppuration} stroke="#ffffff" strokeWidth={1} />}
                      {site.plaque && <circle cx={x} cy={base - apical * 22} r={3} fill={COLORS.plaque} stroke="#ffffff" strokeWidth={1} />}
                    </g>
                  );
                })}

                {entrances.map((entrance, i) => {
                  const grade = tooth.furcation[entrance];
                  if (!grade) return null;
                  const x = x0 + TOOTH_WIDTH / 2 + (entrances.length > 1 ? (i === 0 ? -9 : 9) : 0);
                  const y = CEJ_Y + apical * 22;
                  // Triángulo abierto (I), medio lleno (II) o lleno (III).
                  return (
                    <path key={entrance}
                      d={`M ${x - 5} ${y + apical * 4} L ${x} ${y - apical * 5} L ${x + 5} ${y + apical * 4} Z`}
                      fill={grade === 3 ? "#0f172a" : grade === 2 ? "#94a3b8" : "#ffffff"}
                      stroke="#0f172a" strokeWidth={1} strokeLinejoin="round"
                      data-testid={`furcation-${entrance}-${tooth.tooth}`} />
                  );
                })}

                {/* Movilidad junto a la corona (dato ya capturado en la grilla). */}
                {tooth.mobility !== null && tooth.mobility > 0 && (
                  <g aria-hidden="true">
                    <rect x={x0 + TOOTH_WIDTH / 2 - 11} y={CEJ_Y - apical * (crownHeightPx(tooth.tooth) + 10) - 7}
                      width={22} height={14} rx={7} fill="#13294b" />
                    <text x={x0 + TOOTH_WIDTH / 2} y={CEJ_Y - apical * (crownHeightPx(tooth.tooth) + 10) + 3.5}
                      textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#ffffff">
                      M{tooth.mobility}
                    </text>
                  </g>
                )}
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}
