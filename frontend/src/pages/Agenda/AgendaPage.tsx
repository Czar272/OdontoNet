import { useMemo, useState } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import FullCalendar from "@fullcalendar/react";
import type {
  DateSelectArg,
  DatesSetArg,
  EventClickArg,
  EventDropArg,
  EventInput,
} from "@fullcalendar/core";
import esLocale from "@fullcalendar/core/locales/es";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin, {
  type EventResizeDoneArg,
} from "@fullcalendar/interaction";
import timeGridPlugin from "@fullcalendar/timegrid";
import clsx from "clsx";
import { Check, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import Button from "../../components/basic/Button";
import AlertIcon from "../../components/basic/AlertIcon";
import { alertClass } from "../../components/basic/alertClasses";
import ConfirmDialog from "../../components/basic/ConfirmDialog";
import Modal from "../../components/basic/Modal";
import PageHeader from "../../components/basic/PageHeader";
import Select from "../../components/basic/Select";
import AppointmentEventContent from "../../components/appointments/AppointmentEventContent";
import AppointmentForm from "../../components/appointments/AppointmentForm";
import AppointmentStatusPanel from "../../components/appointments/AppointmentStatusPanel";
import { usePermission } from "../../hooks/usePermission";
import {
  getAppointments,
  updateAppointment,
} from "../../services/appointmentService";
import {
  getClinicAvailability,
  getDoctors,
} from "../../services/doctorService";
import {
  APPOINTMENT_STATUSES,
  PENDING_STATUSES,
  STATUS_COLORS,
  STATUS_LABELS,
  type Appointment,
  type AppointmentStatus,
  type UpdateAppointmentDTO,
} from "../../types/appointment";
import {
  appointmentErrorMessage,
  isOutsideSchedule,
  durationBetween,
  formatDay,
  formatTimeRange,
  newAppointmentData,
  toLocalIso,
  type AppointmentFormData,
} from "./appointmentFormData";
import {
  doctorColor,
  doctorColorMap,
  doctorInitials,
  lighten,
} from "./agendaColors";
import { toBusinessHours, withoutSchedule } from "./agendaSchedule";
import ConfirmationsList from "./ConfirmationsList";
import { toConfirmQuery } from "./confirmations";

// Canceladas y No asistió se ocultan por defecto: no ocupan el horario.
const DEFAULT_VISIBLE: AppointmentStatus[] = [
  "scheduled",
  "confirmed",
  "completed",
];

type ModalState =
  | { kind: "create"; data: AppointmentFormData }
  | { kind: "detail"; appointment: Appointment }
  | { kind: "edit"; appointment: Appointment }
  | null;

function currentMinute(): Date {
  const now = new Date();
  now.setSeconds(0, 0);
  return now;
}

function isReschedulable(appointment: Appointment): boolean {
  return (
    PENDING_STATUSES.includes(appointment.status) &&
    new Date(appointment.starts_at) >= currentMinute()
  );
}

function AppointmentDetail({
  appointment,
  canManage,
  onEdit,
  onChanged,
}: {
  appointment: Appointment;
  canManage: boolean;
  onEdit: () => void;
  onChanged: (updated: Appointment) => void;
}) {
  const rows: [string, React.ReactNode][] = [
    [
      "Paciente",
      <Link
        to={`/patients/${appointment.patient.id}`}
        className="font-semibold text-primary underline hover:text-primary-hover"
      >
        {appointment.patient.first_name} {appointment.patient.last_name}
      </Link>,
    ],
    ["Doctor", appointment.doctor.user.name],
    ["Fecha", formatDay(appointment.starts_at)],
    [
      "Horario",
      `${formatTimeRange(appointment.starts_at, appointment.ends_at)} (${appointment.duration_minutes} min)`,
    ],
    ["Motivo", appointment.reason ?? "—"],
  ];

  return (
    <div>
      <span
        className="mb-4 inline-block rounded-full px-3 py-1 text-sm font-semibold text-white"
        style={{ backgroundColor: STATUS_COLORS[appointment.status] }}
      >
        {STATUS_LABELS[appointment.status]}
      </span>

      <dl className="grid grid-cols-[auto,1fr] gap-x-6 gap-y-3 rounded-card border border-line-subtle bg-surface-sunken p-4 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="font-medium text-ink-muted">{label}</dt>
            <dd className="text-ink">{value}</dd>
          </div>
        ))}
      </dl>

      {canManage && isReschedulable(appointment) && (
        <div className="mt-6 flex justify-end">
          <Button variant="secondary" onClick={onEdit}>
            Reprogramar
          </Button>
        </div>
      )}

      <AppointmentStatusPanel
        appointment={appointment}
        canManage={canManage}
        onChanged={onChanged}
      />
    </div>
  );
}

/** Agenda compartida de la clínica (ODON-138). */
export default function AgendaPage() {
  const queryClient = useQueryClient();
  const canManage = usePermission("appointments:manage");

  const [range, setRange] = useState<{ start: string; end: string } | null>(
    null,
  );
  const [doctorFilter, setDoctorFilter] = useState<number | undefined>();
  const [visible, setVisible] = useState<AppointmentStatus[]>(DEFAULT_VISIBLE);
  const [modal, setModal] = useState<ModalState>(null);
  const [tab, setTab] = useState<"calendar" | "to-confirm">("calendar");

  // Contador de la pestaña «Por confirmar» (próximos 7 días).
  const { data: toConfirm } = useQuery(toConfirmQuery(7));

  // Todos los doctores, incluidos inactivos: sus citas siguen en la agenda.
  const { data: doctors } = useQuery({
    queryKey: ["doctors"],
    queryFn: () => getDoctors(),
  });

  // El rango lo decide la vista del calendario (semana, día o mes).
  const {
    data: appointments,
    isError,
    isFetching,
  } = useQuery({
    queryKey: ["appointments", "range", { ...range, doctorFilter }],
    queryFn: () =>
      getAppointments({
        start: range?.start,
        end: range?.end,
        doctorId: doctorFilter,
      }),
    enabled: range !== null,
    placeholderData: keepPreviousData,
  });

  // Un color estable por doctor (ODON-257); el estado va como punto y texto.
  const doctorColors = useMemo(() => doctorColorMap(doctors ?? []), [doctors]);

  const events: EventInput[] = useMemo(
    () =>
      (appointments ?? [])
        .filter((a) => visible.includes(a.status))
        .map((a) => {
          const color = doctorColor(doctorColors, a.doctor_id);
          return {
            id: String(a.id),
            title: `${a.patient.first_name} ${a.patient.last_name} · ${a.doctor.user.name}`,
            start: a.starts_at,
            end: a.ends_at,
            backgroundColor: lighten(color, 0.14),
            borderColor: color,
            textColor: "#111827",
            editable: canManage && isReschedulable(a),
            classNames: [
              "odn-event",
              ...(a.status === "cancelled" ? ["opacity-60"] : []),
            ],
            extendedProps: { appointment: a, doctorColor: color },
          };
        }),
    [appointments, visible, canManage, doctorColors],
  );

  // Horarios de los doctores (ODON-142): sombrean la agenda y avisan.
  const { data: availability } = useQuery({
    queryKey: ["availability"],
    queryFn: getClinicAvailability,
  });
  const activeDoctorIds = (doctors ?? [])
    .filter((d) => d.user.is_active)
    .map((d) => d.id);
  const shownDoctorIds = doctorFilter ? [doctorFilter] : activeDoctorIds;
  const businessHours = toBusinessHours(availability ?? [], shownDoctorIds);
  const unscheduledNames = availability
    ? withoutSchedule(availability, shownDoctorIds).map(
        (id) => doctors?.find((d) => d.id === id)?.user.name ?? `Doctor ${id}`,
      )
    : [];

  type Move = { id: number; changes: UpdateAppointmentDTO; revert: () => void };
  // Movimiento fuera de horario esperando confirmación.
  const [outsideMove, setOutsideMove] = useState<{
    move: Move;
    message: string;
  } | null>(null);

  const moveMutation = useMutation({
    mutationFn: ({ id, changes }: Move) => updateAppointment(id, changes),
    onSuccess: () => {
      toast.success("Cita reprogramada");
      setOutsideMove(null);
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
    },
    onError: (error, move) => {
      if (isOutsideSchedule(error) && !move.changes.allow_outside_schedule) {
        setOutsideMove({
          move,
          message: appointmentErrorMessage(
            error,
            "Fuera del horario del doctor",
          ),
        });
        return;
      }
      move.revert();
      setOutsideMove(null);
      toast.error(
        appointmentErrorMessage(error, "No se pudo reprogramar la cita"),
      );
    },
  });

  const handleDatesSet = (arg: DatesSetArg) => {
    setRange({ start: toLocalIso(arg.start), end: toLocalIso(arg.end) });
  };

  const handleSelect = (arg: DateSelectArg) => {
    arg.view.calendar.unselect();
    if (arg.allDay) {
      // En la vista de mes, elegir un día abre ese día con sus horas.
      arg.view.calendar.changeView("timeGridDay", arg.start);
      return;
    }
    setModal({
      kind: "create",
      data: newAppointmentData(
        arg.start,
        durationBetween(arg.start, arg.end),
        doctorFilter,
      ),
    });
  };

  const handleEventClick = (arg: EventClickArg) => {
    setModal({
      kind: "detail",
      appointment: arg.event.extendedProps.appointment as Appointment,
    });
  };

  const handleMove = (arg: EventDropArg | EventResizeDoneArg) => {
    const appointment = arg.event.extendedProps.appointment as Appointment;
    const { start, end } = arg.event;
    if (!start || !end) {
      arg.revert();
      return;
    }
    const changes: UpdateAppointmentDTO = {};
    if (start.getTime() !== new Date(appointment.starts_at).getTime()) {
      changes.starts_at = toLocalIso(start);
    }
    const minutes = durationBetween(start, end);
    if (minutes !== appointment.duration_minutes)
      changes.duration_minutes = minutes;

    moveMutation.mutate({ id: appointment.id, changes, revert: arg.revert });
  };

  const toggleStatus = (status: AppointmentStatus) => {
    setVisible((current) =>
      current.includes(status)
        ? current.filter((s) => s !== status)
        : [...current, status],
    );
  };

  const openCreate = () => {
    // Próxima media hora como sugerencia.
    const start = currentMinute();
    start.setMinutes(start.getMinutes() < 30 ? 30 : 60, 0, 0);
    setModal({
      kind: "create",
      data: newAppointmentData(start, undefined, doctorFilter),
    });
  };

  const closeModal = () => setModal(null);

  return (
    <div>
      <PageHeader
        title="Agenda"
        description="Citas de la clínica en tu hora local"
      />

      {/* Panel izquierdo con la acción, las vistas y los filtros; el calendario usa el resto. */}
      <div className="grid items-start gap-6 lg:grid-cols-[16.5rem_minmax(0,1fr)]">
        <div className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface p-4 shadow-card lg:sticky lg:top-20">
          {canManage && (
            <Button onClick={openCreate} className="w-full">
              <Plus size={16} aria-hidden="true" />
              Nueva cita
            </Button>
          )}

          <div
            role="tablist"
            aria-label="Vistas de la agenda"
            className="grid grid-cols-2 gap-1 rounded-control bg-gray-100 p-1"
          >
            {(
              [
                ["calendar", "Calendario"],
                ["to-confirm", "Por confirmar"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={tab === value}
                onClick={() => setTab(value)}
                className={clsx(
                  "flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1.5 text-[13px] transition",
                  tab === value
                    ? "bg-surface font-semibold text-primary shadow-card"
                    : "font-medium text-ink-body hover:text-ink",
                )}
              >
                {label}
                {value === "to-confirm" && (toConfirm?.length ?? 0) > 0 && (
                  <span
                    aria-label={`${toConfirm?.length} por confirmar en 7 días`}
                    className="rounded-full bg-warning-soft px-1.5 text-[11px] font-bold text-warning"
                  >
                    {toConfirm?.length}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div hidden={tab !== "calendar"}>
            <div className="flex flex-col gap-3 border-t border-line-subtle pt-4">
              <Select
                aria-label="Filtrar por doctor"
                value={doctorFilter ?? ""}
                onChange={(e) =>
                  setDoctorFilter(
                    e.target.value ? Number(e.target.value) : undefined,
                  )
                }
              >
                <option value="">Todos los doctores</option>
                {doctors?.map((doctor) => (
                  <option key={doctor.id} value={doctor.id}>
                    {doctor.user.name}
                    {doctor.user.is_active ? "" : " (inactivo)"}
                  </option>
                ))}
              </Select>

              <div
                role="group"
                aria-label="Doctores"
                className="flex flex-col gap-0.5"
              >
                {doctors?.map((doctor) => {
                  const selected = doctorFilter === doctor.id;
                  const color = doctorColor(doctorColors, doctor.id);
                  return (
                    <button
                      key={doctor.id}
                      type="button"
                      aria-pressed={selected}
                      title={
                        selected
                          ? "Ver todos los doctores"
                          : `Ver solo a ${doctor.user.name}`
                      }
                      onClick={() =>
                        setDoctorFilter(selected ? undefined : doctor.id)
                      }
                      className={clsx(
                        "flex w-full items-center gap-2.5 rounded-control px-2.5 py-2 text-left text-sm font-medium transition",
                        selected
                          ? "bg-accent-50 text-ink"
                          : "text-ink-body hover:bg-gray-100",
                      )}
                      style={selected ? { boxShadow: `inset 3px 0 0 ${color}` } : undefined}
                    >
                      <span
                        aria-hidden="true"
                        className="rounded px-1 text-[10px] font-bold text-white"
                        style={{ backgroundColor: color }}
                      >
                        {doctorInitials(doctor.user.name)}
                      </span>
                      {doctor.user.name}
                    </button>
                  );
                })}
              </div>

              <div
                role="group"
                aria-label="Estados visibles"
                className="flex flex-col gap-0.5 border-t border-line-subtle pt-3"
              >
                {APPOINTMENT_STATUSES.map((status) => {
                  const active = visible.includes(status);
                  return (
                    <button
                      key={status}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleStatus(status)}
                      className={clsx(
                        "flex w-full items-center gap-2.5 rounded-control px-2.5 py-2 text-left text-sm font-medium transition hover:bg-gray-100",
                        active ? "text-ink-body" : "text-ink-subtle",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor: active
                            ? STATUS_COLORS[status]
                            : "#d1d5db",
                        }}
                      />
                      {STATUS_LABELS[status]}
                      <span
                        aria-hidden="true"
                        className={clsx(
                          "ml-auto grid h-4 w-4 place-items-center rounded-[5px] border",
                          active ? "border-transparent text-white" : "border-line-strong bg-surface",
                        )}
                        style={active ? { backgroundColor: STATUS_COLORS[status] } : undefined}
                      >
                        {active && <Check size={12} strokeWidth={3} />}
                      </span>
                    </button>
                  );
                })}
              </div>

              {isFetching && (
                <span className="px-1 text-sm text-ink-muted">Actualizando…</span>
              )}
            </div>
          </div>
        </div>

        <div className="min-w-0">
          {tab === "to-confirm" && <ConfirmationsList canManage={canManage} />}

          <div hidden={tab !== "calendar"}>
            {isError && (
              <p role="alert" className={`mb-4 flex items-start gap-2.5 p-3 ${alertClass("danger")}`}>
                <AlertIcon tone="danger" />
                <span>No se pudieron cargar las citas.</span>
              </p>
            )}

            {unscheduledNames.length > 0 && (
              <p className="mb-4 rounded-card border border-line bg-surface-sunken p-3 text-sm text-ink-body">
                {unscheduledNames.length === 1
                  ? `${unscheduledNames[0]} no tiene horario registrado`
                  : `Sin horario registrado: ${unscheduledNames.join(", ")}`}
                : se puede agendar a cualquier hora. El horario se registra en
                Doctores.
              </p>
            )}

            <div className="odn-calendar rounded-card border border-line-subtle bg-surface p-4 shadow-card">
              <FullCalendar
                plugins={[timeGridPlugin, dayGridPlugin, interactionPlugin]}
                locale={esLocale}
                initialView="timeGridWeek"
                headerToolbar={{
                  left: "prev,next today",
                  center: "title",
                  right: "dayGridMonth,timeGridWeek,timeGridDay",
                }}
                firstDay={1}
                allDaySlot={false}
                slotMinTime="07:00:00"
                slotMaxTime="21:00:00"
                scrollTime="08:00:00"
                slotDuration="00:15:00"
                slotLabelInterval="01:00"
                nowIndicator
                // Fuera del horario del doctor (o de todos) queda sombreado.
                businessHours={businessHours}
                height="auto"
                events={events}
                datesSet={handleDatesSet}
                selectable={canManage}
                selectMirror
                selectAllow={(info) => info.allDay || info.start >= currentMinute()}
                select={handleSelect}
                eventClick={handleEventClick}
                eventAllow={(info) => info.start >= currentMinute()}
                eventDrop={handleMove}
                eventResize={handleMove}
                // Citas simultáneas una al lado de la otra, sin encimarse.
                slotEventOverlap={false}
                eventMinHeight={36}
                eventContent={(arg) => (
                  <AppointmentEventContent
                    appointment={arg.event.extendedProps.appointment as Appointment}
                    doctorColor={arg.event.extendedProps.doctorColor as string}
                    timeText={arg.timeText}
                    compact={arg.view.type.startsWith("dayGrid")}
                    shortDoctorName={arg.view.type === "timeGridWeek"}
                  />
                )}
                eventTimeFormat={{
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={outsideMove !== null}
        title="Fuera de horario"
        message={outsideMove?.message}
        confirmLabel="Mover de todas formas"
        cancelLabel="Dejar como estaba"
        isPending={moveMutation.isPending}
        onConfirm={() =>
          outsideMove &&
          moveMutation.mutate({
            ...outsideMove.move,
            changes: {
              ...outsideMove.move.changes,
              allow_outside_schedule: true,
            },
          })
        }
        onCancel={() => {
          outsideMove?.move.revert();
          setOutsideMove(null);
        }}
      />

      <Modal
        isOpen={modal !== null}
        onClose={closeModal}
        title={
          modal?.kind === "create"
            ? "Nueva cita"
            : modal?.kind === "edit"
              ? "Reprogramar cita"
              : "Detalle de la cita"
        }
      >
        {modal?.kind === "create" && (
          <AppointmentForm
            initialData={modal.data}
            onSaved={closeModal}
            onCancel={closeModal}
          />
        )}
        {modal?.kind === "edit" && (
          <AppointmentForm
            appointment={modal.appointment}
            onSaved={closeModal}
            onCancel={closeModal}
          />
        )}
        {modal?.kind === "detail" && (
          <AppointmentDetail
            appointment={modal.appointment}
            canManage={canManage}
            onEdit={() =>
              setModal({ kind: "edit", appointment: modal.appointment })
            }
            onChanged={(updated) =>
              setModal({ kind: "detail", appointment: updated })
            }
          />
        )}
      </Modal>
    </div>
  );
}
