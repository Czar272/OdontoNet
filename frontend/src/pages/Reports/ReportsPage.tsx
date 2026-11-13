import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";

import Button from "../../components/basic/Button";
import Card from "../../components/basic/Card";
import LoadingSpinner from "../../components/basic/LoadingSpinner";
import Select from "../../components/basic/Select";
import PeriodDoctorFilters from "../../components/dashboard/PeriodDoctorFilters";
import DoctorTag from "../../components/doctors/DoctorTag";
import { theadClass } from "../../components/basic/tableClasses";
import { useDoctorColors } from "../../hooks/useDoctorColors";
import { useDoctorFilter } from "../../hooks/useDoctorFilter";
import { usePeriodFilter } from "../../hooks/usePeriodFilter";
import { usePermission } from "../../hooks/usePermission";
import { getApiErrorMessage } from "../../services/apiError";
import {
  downloadReportCsv,
  getAppointmentsReport,
  getPatientsReport,
} from "../../services/reportService";
import { STATUS_LABELS } from "../../types/appointment";
import type {
  AppointmentsReport,
  PatientsReport,
  ReportGrouping,
  ReportKind,
  ReportParams,
} from "../../types/report";
import { saveBlob } from "../../utils/saveBlob";
import AppointmentsChart from "./AppointmentsChart";
import PatientsChart from "./PatientsChart";
import { CHART_STATUSES, GROUP_OPTIONS, bucketLabel, formatRate } from "./reportFormat";

/**
 * Reportes de citas y pacientes (ODON-206): series por día, semana o mes en
 * la zona de la clínica, con filtro de periodo y doctor. Cada gráfico tiene
 * su tabla equivalente. Solo administración exporta a CSV.
 */
export default function ReportsPage() {
  const periodFilter = usePeriodFilter();
  const { period, error: periodError } = periodFilter;
  const { activeDoctors, ownDoctor, doctorId, setDoctorChoice, ready } = useDoctorFilter();
  const [group, setGroup] = useState<ReportGrouping>("day");
  const canExport = usePermission("reports:export");

  const params: ReportParams = { from: period.from, to: period.to, doctorId, group };
  const enabled = ready && !periodError;

  const appointments = useQuery({
    queryKey: ["reports", "appointments", params],
    queryFn: () => getAppointmentsReport(params),
    enabled,
  });
  const patients = useQuery({
    queryKey: ["reports", "patients", params],
    queryFn: () => getPatientsReport(params),
    enabled,
  });

  const exportCsv = useMutation({
    mutationFn: (kind: ReportKind) => downloadReportCsv(kind, params),
    onSuccess: ({ blob, filename }) => saveBlob(blob, filename),
    onError: (error) => toast.error(getApiErrorMessage(error, "No se pudo exportar el reporte")),
  });

  const exportButton = (kind: ReportKind) =>
    canExport && (
      <Button
        variant="secondary"
        onClick={() => exportCsv.mutate(kind)}
        disabled={exportCsv.isPending || !enabled}
      >
        Exportar CSV
      </Button>
    );

  return (
    <div>
      {/* Banda con título y filtros, como en Inicio. */}
      <section className="relative overflow-hidden rounded-card bg-gradient-to-br from-primary via-primary-hover to-[#1f4a6e] px-6 py-7 text-white shadow-raised lg:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(214,236,228,0.18),rgba(214,236,228,0)_70%)]"
        />
        <div className="relative flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <div className="min-w-0">
            <h1 className="text-[1.75rem] font-bold leading-9 tracking-tight text-white">Reportes</h1>
            <p className="mt-1 text-[#c9d6ec]">
              Tendencias de citas y pacientes de la clínica. Solo datos agregados.
            </p>
          </div>

          <PeriodDoctorFilters
            periodFilter={periodFilter}
            doctors={activeDoctors}
            ownDoctorId={ownDoctor?.id}
            doctorId={doctorId}
            onDoctorChange={setDoctorChoice}
            tone="inverse"
          >
            <div className="w-40">
              <Select
                label="Agrupar"
                value={group}
                onChange={(event) => setGroup(event.target.value as ReportGrouping)}
              >
                {GROUP_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
          </PeriodDoctorFilters>
        </div>
      </section>

      <div className="mt-6 flex flex-col gap-6">
        <Card>
          <SectionHeader title="Citas por periodo y estado" action={exportButton("appointments")} />
          <QueryState isLoading={enabled && appointments.isLoading} isError={appointments.isError} />
          {appointments.data && <AppointmentsSection report={appointments.data} />}
        </Card>

        <Card>
          <SectionHeader title="Citas e inasistencias por doctor" />
          <QueryState isLoading={enabled && appointments.isLoading} isError={appointments.isError} />
          {appointments.data && <DoctorsTable report={appointments.data} />}
        </Card>

        <Card>
          <SectionHeader title="Pacientes nuevos" action={exportButton("patients")} />
          <QueryState isLoading={enabled && patients.isLoading} isError={patients.isError} />
          {patients.data && <PatientsSection report={patients.data} />}
        </Card>
      </div>
    </div>
  );
}

/** «Ver como tabla»: botón suave con el marcador del desplegable. */
const summaryClass =
  "inline-flex cursor-pointer select-none items-center gap-1.5 rounded-full border border-accent-200 bg-accent-50 px-3 py-1 text-[13px] font-semibold text-primary marker:text-accent-700 hover:bg-accent-100";

function SectionHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      {action}
    </div>
  );
}

function QueryState({ isLoading, isError }: { isLoading: boolean; isError: boolean }) {
  if (isLoading) return <LoadingSpinner />;
  if (isError)
    return (
      <p role="alert" className="text-danger">
        No se pudo cargar el reporte.
      </p>
    );
  return null;
}

function AppointmentsSection({ report }: { report: AppointmentsReport }) {
  const { totals } = report;
  return (
    <>
      <p className="mb-4 text-sm text-ink-muted">
        {totals.total} citas · asistencia {formatRate(totals.attendance_rate)} · inasistencia{" "}
        {formatRate(totals.no_show_rate)}
      </p>
      {totals.total === 0 ? (
        <p className="text-ink-muted">No hay citas en el periodo.</p>
      ) : (
        <AppointmentsChart report={report} />
      )}
      <details className="mt-4">
        <summary className={summaryClass}>Ver como tabla</summary>
        <div className="overflow-x-auto mt-3">
          <table className="min-w-full text-sm" aria-label="Citas por periodo y estado">
            <thead>
              <tr className={`text-left ${theadClass}`}>
                <th className="px-3 py-2.5 font-semibold">Periodo</th>
                {CHART_STATUSES.map(({ status }) => (
                  <th key={status} className="px-3 py-2.5 text-right font-semibold">
                    {STATUS_LABELS[status]}
                  </th>
                ))}
                <th className="px-3 py-2.5 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {report.series.map((row) => (
                <tr key={row.period_start}>
                  <td className="px-3 py-2">{bucketLabel(row, report.group)}</td>
                  {CHART_STATUSES.map(({ status }) => (
                    <td key={status} className="px-3 py-2 text-right tabular-nums">
                      {row[status]}
                    </td>
                  ))}
                  <td className="px-3 py-2 text-right font-semibold tabular-nums text-ink">{row.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}

function DoctorsTable({ report }: { report: AppointmentsReport }) {
  const doctorColors = useDoctorColors();
  if (report.by_doctor.length === 0) return <p className="text-ink-muted">No hay citas en el periodo.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm" aria-label="Citas e inasistencias por doctor">
        <thead>
          <tr className={`text-left ${theadClass}`}>
            <th className="px-3 py-2.5 font-semibold">Doctor</th>
            <th className="px-3 py-2.5 text-right font-semibold">Citas</th>
            <th className="px-3 py-2.5 text-right font-semibold">Atendidas</th>
            <th className="px-3 py-2.5 text-right font-semibold">No asistió</th>
            <th className="px-3 py-2.5 text-right font-semibold">Inasistencia</th>
            <th className="px-3 py-2.5 text-right font-semibold">Canceladas</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line-subtle">
          {report.by_doctor.map((row) => (
            <tr key={row.doctor.id}>
              <td className="px-3 py-2">
                <DoctorTag name={row.doctor.name} color={doctorColors.get(row.doctor.id)} />
              </td>
              <td className="px-3 py-2 text-right tabular-nums">{row.total}</td>
              <td className="px-3 py-2 text-right tabular-nums">{row.completed}</td>
              <td className="px-3 py-2 text-right tabular-nums">{row.no_show}</td>
              <td className="px-3 py-2 text-right tabular-nums">
                <span className="inline-flex items-center justify-end gap-2">
                  {formatRate(row.no_show_rate)}
                  <span aria-hidden="true" className="h-1.5 w-20 overflow-hidden rounded-full bg-gray-100">
                    <span
                      className="block h-full rounded-full bg-[#b45309]"
                      style={{ width: `${Math.min(100, row.no_show_rate ?? 0)}%` }}
                    />
                  </span>
                </span>
              </td>
              <td className="px-3 py-2 text-right tabular-nums">{row.cancelled}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PatientsSection({ report }: { report: PatientsReport }) {
  return (
    <>
      <p className="mb-4 text-sm text-ink-muted">
        {report.total_new} pacientes nuevos en el periodo.
        {report.without_registration_date > 0 &&
          ` ${report.without_registration_date} pacientes registrados antes de que existiera la fecha de alta no se incluyen.`}
      </p>
      {report.total_new === 0 ? (
        <p className="text-ink-muted">No hay pacientes nuevos en el periodo.</p>
      ) : (
        <PatientsChart report={report} />
      )}
      <details className="mt-4">
        <summary className={summaryClass}>Ver como tabla</summary>
        <div className="overflow-x-auto mt-3">
          <table className="min-w-full text-sm" aria-label="Pacientes nuevos por periodo">
            <thead>
              <tr className={`text-left ${theadClass}`}>
                <th className="px-3 py-2.5 font-semibold">Periodo</th>
                <th className="px-3 py-2.5 text-right font-semibold">Pacientes nuevos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {report.series.map((row) => (
                <tr key={row.period_start}>
                  <td className="px-3 py-2">{bucketLabel(row, report.group)}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{row.new_patients}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}
