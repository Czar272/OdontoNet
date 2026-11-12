import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { STATUS_LABELS } from "../../types/appointment";
import type { AppointmentsReport } from "../../types/report";
import { CHART_STATUSES, TOOLTIP_STYLE, bucketLabel } from "./reportFormat";

/** Citas por grupo de fechas, apiladas por estado (se carga aparte con Recharts). */
export default function AppointmentsChart({ report }: { report: AppointmentsReport }) {
  const data = report.series.map((row) => ({ ...row, label: bucketLabel(row, report.group) }));

  return (
    <div className="h-72" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap="20%">
          <CartesianGrid vertical={false} stroke="#eef1f5" />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#5b6475" }} tickLine={false} axisLine={{ stroke: "#e3e6ec" }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#5b6475" }} tickLine={false} axisLine={false} width={32} />
          <Tooltip cursor={{ fill: "rgba(19, 41, 75, 0.05)" }} contentStyle={TOOLTIP_STYLE} />
          <Legend iconType="circle" iconSize={9} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
          {CHART_STATUSES.map(({ status, color }, index) => (
            <Bar
              key={status}
              dataKey={status}
              name={STATUS_LABELS[status]}
              stackId="status"
              fill={color}
              stroke="#ffffff"
              strokeWidth={1}
              radius={index === CHART_STATUSES.length - 1 ? [6, 6, 0, 0] : 0}
              isAnimationActive={false}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
