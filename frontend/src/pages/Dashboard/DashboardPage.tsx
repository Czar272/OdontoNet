import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  Activity,
  CalendarCheck,
  CalendarDays,
  CalendarRange,
  CalendarX,
  CircleCheck,
  ClipboardList,
  Gauge,
  Images,
  UserCheck,
  UserPlus,
  UserX,
  Users,
  type LucideIcon,
} from "lucide-react";

import Button from "../../components/basic/Button";
import AlertIcon from "../../components/basic/AlertIcon";
import { alertClass } from "../../components/basic/alertClasses";
import Card from "../../components/basic/Card";
import EmptyState from "../../components/basic/EmptyState";
import LoadingSpinner from "../../components/basic/LoadingSpinner";
import PeriodDoctorFilters from "../../components/dashboard/PeriodDoctorFilters";
import DoctorTag from "../../components/doctors/DoctorTag";
import { useAuth } from "../../context/AuthContext";
import { useDoctorColors } from "../../hooks/useDoctorColors";
import { useDoctorFilter } from "../../hooks/useDoctorFilter";
import { usePeriodFilter } from "../../hooks/usePeriodFilter";
import { getDashboard } from "../../services/dashboardService";
import { STATUS_COLORS, STATUS_LABELS } from "../../types/appointment";
import type { DashboardAgendaItem, DashboardIndicators } from "../../types/dashboard";
import {
  INDICATORS,
  PRIMARY_COUNT,
  formatIndicator,
  loadExpanded,
  saveExpanded,
} from "./dashboardIndicators";

/**
 * Inicio (ODON-202): indicadores de la clínica en una cuadrícula de cuatro,
 * ampliable, y la agenda de hoy. Lo ven los tres roles; un doctor entra
 * enfocado en sus propios datos y puede cambiar a toda la clínica.
 */
export default function DashboardPage() {
  const { user } = useAuth();
  const periodFilter = usePeriodFilter();
  const { period, error: customError } = periodFilter;
  const { activeDoctors, ownDoctor, doctorId, setDoctorChoice, ready } = useDoctorFilter();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["dashboard", period.from, period.to, doctorId],
    queryFn: () => getDashboard({ from: period.from, to: period.to, doctorId }),
    enabled: ready && !customError,
  });

  const [expanded, setExpanded] = useState(() => loadExpanded(user?.id));
  const toggleExpanded = () => {
    saveExpanded(user?.id, !expanded);
    setExpanded(!expanded);
  };

  const visible = expanded ? INDICATORS : INDICATORS.slice(0, PRIMARY_COUNT);

  return (
    <div>
      {/* Banda de bienvenida: título, filtros y, flotando sobre su borde, los indicadores. */}
      <section className="relative overflow-hidden rounded-card bg-gradient-to-br from-primary via-primary-hover to-[#1f4a6e] px-6 pb-20 pt-7 text-white shadow-raised lg:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(214,236,228,0.18),rgba(214,236,228,0)_70%)]"
        />
        <div className="relative flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <div className="min-w-0">
            <h1 className="text-[1.75rem] font-bold leading-9 tracking-tight text-white">Inicio</h1>
            <p className="mt-1 text-[#c9d6ec]">
              {`Bienvenido a OdontoNet${user ? `, ${user.name}` : ""}. ${user?.clinic.name ?? ""}`}
            </p>
          </div>

          <PeriodDoctorFilters
            periodFilter={periodFilter}
            doctors={activeDoctors}
            ownDoctorId={ownDoctor?.id}
            doctorId={doctorId}
            onDoctorChange={setDoctorChoice}
            tone="inverse"
          />
        </div>
      </section>

      <div className="relative -mt-14 px-3 lg:px-5">
        {isError && (
          <p role="alert" className={`mb-6 flex items-start gap-2.5 bg-surface p-3.5 shadow-raised ${alertClass("danger")}`}>
            <AlertIcon tone="danger" />
            <span>No se pudieron cargar los indicadores.</span>
          </p>
        )}

        {isLoading && ready && !customError ? (
          <div className="rounded-card bg-surface shadow-raised">
            <LoadingSpinner />
          </div>
        ) : (
          data && (
            <>
              <IndicatorGrid indicators={data.indicators} keys={visible} />

              <div className="mb-6 mt-4 flex justify-end">
                <Button variant="secondary" onClick={toggleExpanded} aria-expanded={expanded}>
                  {expanded ? "Mostrar menos indicadores" : "Mostrar más indicadores"}
                </Button>
              </div>

              <AgendaToday items={data.agenda_today} />
            </>
          )
        )}
      </div>
    </div>
  );
}

const INDICATOR_ICONS: Record<keyof DashboardIndicators, LucideIcon> = {
  appointments_today: CalendarCheck,
  attendance_rate: UserCheck,
  patients_new: UserPlus,
  occupancy_rate: Gauge,
  appointments_week: CalendarRange,
  appointments_period: CalendarDays,
  no_show_rate: UserX,
  cancellation_rate: CalendarX,
  patients_active: Users,
  visits_registered: ClipboardList,
  treatments_completed: CircleCheck,
  periodontal_finalized: Activity,
  images_uploaded: Images,
};

function IndicatorGrid({
  indicators,
  keys,
}: {
  indicators: DashboardIndicators;
  keys: typeof INDICATORS;
}) {
  return (
    <ul aria-label="Indicadores" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {keys.map((indicator) => {
        const Icon = INDICATOR_ICONS[indicator.key] ?? Activity;
        return (
          <li key={indicator.key}>
            <div className="flex h-full flex-col gap-1.5 rounded-card border border-line-subtle bg-surface p-5 shadow-raised">
              <p className="flex items-center gap-2.5 text-sm font-medium text-ink-body">
                <span
                  aria-hidden="true"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-[10px] bg-accent-100 text-accent-700"
                >
                  <Icon size={17} />
                </span>
                {indicator.label}
              </p>
              <p className="mt-1 text-3xl font-bold tabular-nums tracking-tight text-ink">
                {formatIndicator(indicators[indicator.key], indicator.percent)}
              </p>
              <p className="text-xs text-ink-subtle">{indicator.hint}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function AgendaToday({ items }: { items: DashboardAgendaItem[] }) {
  const doctorColors = useDoctorColors();

  return (
    <Card className="px-6 py-5">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Agenda de hoy</h2>
        <Link to="/agenda" className="text-sm font-semibold text-primary underline">
          Ir a la agenda
        </Link>
      </div>

      {items.length === 0 ? (
        <EmptyState icon={CalendarCheck} className="mt-2">No hay citas para hoy.</EmptyState>
      ) : (
        <ul
          aria-label="Citas de hoy"
          className="relative before:absolute before:bottom-4 before:left-[6.85rem] before:top-4 before:w-0.5 before:bg-line"
        >
          {items.map((item) => (
            <li
              key={item.id}
              className="relative grid grid-cols-[5.5rem_1.5rem_minmax(0,1fr)_auto] items-center gap-x-3 border-dashed border-line-subtle py-3 [&+&]:border-t"
            >
              <span className="whitespace-nowrap text-right font-bold tabular-nums text-ink">
                {new Date(item.starts_at).toLocaleTimeString("es-GT", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
              <span
                aria-hidden="true"
                className="relative z-10 h-3 w-3 justify-self-center rounded-full border-[3px] border-surface"
                style={{
                  backgroundColor: STATUS_COLORS[item.status],
                  boxShadow: `0 0 0 1.5px ${STATUS_COLORS[item.status]}`,
                }}
              />
              <span className="flex min-w-0 flex-col items-start gap-0.5">
                <Link to={`/patients/${item.patient.id}`} className="font-semibold text-ink hover:underline">
                  {item.patient.name}
                </Link>
                <DoctorTag
                  name={item.doctor.name}
                  color={doctorColors.get(item.doctor.id)}
                  className="text-sm text-ink-muted"
                />
              </span>
              <span
                className="rounded-full px-2.5 py-0.5 text-xs font-semibold text-white"
                style={{ backgroundColor: STATUS_COLORS[item.status] }}
              >
                {STATUS_LABELS[item.status]}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
