import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { PatientsReport } from "../../types/report";
import { SINGLE_SERIES_COLOR, TOOLTIP_STYLE, bucketLabel } from "./reportFormat";

/** Pacientes nuevos por grupo de fechas (una sola serie, sin leyenda). */
export default function PatientsChart({ report }: { report: PatientsReport }) {
  const data = report.series.map((row) => ({ ...row, label: bucketLabel(row, report.group) }));

  return (
    <div className="h-64" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap="20%">
          <CartesianGrid vertical={false} stroke="#eef1f5" />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#5b6475" }} tickLine={false} axisLine={{ stroke: "#e3e6ec" }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#5b6475" }} tickLine={false} axisLine={false} width={32} />
          <Tooltip cursor={{ fill: "rgba(19, 41, 75, 0.05)" }} contentStyle={TOOLTIP_STYLE} />
          <Bar dataKey="new_patients" name="Pacientes nuevos" fill={SINGLE_SERIES_COLOR} radius={[6, 6, 0, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
