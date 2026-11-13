import { useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Mail, Phone, Search } from "lucide-react";
import { Link } from "react-router-dom";

import Button from "../../components/basic/Button";
import Input from "../../components/basic/Input";
import LoadingSpinner from "../../components/basic/LoadingSpinner";
import Modal from "../../components/basic/Modal";
import PageHeader from "../../components/basic/PageHeader";
import Select from "../../components/basic/Select";
import DoctorTag from "../../components/doctors/DoctorTag";
import PatientForm from "../../components/patients/PatientForm";
import { doctorColorMap } from "../Agenda/agendaColors";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { usePermission } from "../../hooks/usePermission";
import { getDoctors } from "../../services/doctorService";
import { getPatients } from "../../services/patientService";

const PAGE_SIZE = 20;

type StatusFilter = "active" | "archived";

const PatientsPage: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("active");
  const [search, setSearch] = useState("");
  const [doctorFilter, setDoctorFilter] = useState<number | undefined>();
  const [page, setPage] = useState(1);

  const archived = statusFilter === "archived";
  // Se consulta al backend cuando se deja de escribir, no en cada tecla.
  const debouncedSearch = useDebouncedValue(search.trim(), 300);

  // Búsqueda, filtros y paginación se resuelven en el backend (ODON-126).
  const { data, isLoading, isError, isFetching } = useQuery({
    queryKey: [
      "patients",
      "list",
      { archived, search: debouncedSearch, doctorFilter, page },
    ],
    queryFn: () =>
      getPatients({
        archived,
        search: debouncedSearch,
        doctorId: doctorFilter,
        page,
        pageSize: PAGE_SIZE,
      }),
    // Mantiene la página anterior visible mientras llega la siguiente.
    placeholderData: keepPreviousData,
  });

  // Todos los doctores, incluidos inactivos: sus pacientes siguen en el historial.
  const { data: doctors } = useQuery({
    queryKey: ["doctors"],
    queryFn: () => getDoctors(),
  });

  // Mismo color por doctor que en la agenda (ODON-257).
  const doctorColors = useMemo(() => doctorColorMap(doctors ?? []), [doctors]);

  const canCreate = usePermission("patients:create");

  const [isModalOpen, setIsModalOpen] = useState(false);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  const patients = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hasFilters = Boolean(debouncedSearch || doctorFilter);

  // Cambiar un filtro vuelve a la primera página.
  const changeFilter = (apply: () => void) => {
    apply();
    setPage(1);
  };

  const clearFilters = () =>
    changeFilter(() => {
      setSearch("");
      setDoctorFilter(undefined);
    });

  return (
    <div>
      <PageHeader
        title="Pacientes"
        description="Gestiona los pacientes de la clínica"
        action={
          canCreate && (
            <Button onClick={() => setIsModalOpen(true)}>Nuevo paciente</Button>
          )
        }
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Nuevo paciente"
      >
        <PatientForm onSuccess={() => setIsModalOpen(false)} />
      </Modal>

      {/* Búsqueda y filtros en un panel izquierdo; la tabla usa el resto. */}
      <div className="grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <div className="flex flex-col gap-3 rounded-card border border-line-subtle bg-surface p-4 shadow-card lg:sticky lg:top-20">
          <div className="relative">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-subtle"
            />
            <Input
              aria-label="Buscar pacientes"
              placeholder="Buscar por nombre, correo o teléfono..."
              value={search}
              maxLength={100}
              className="w-full !pl-8 !pr-2 !text-[13px]"
              onChange={(e) => changeFilter(() => setSearch(e.target.value))}
            />
          </div>

          <Select
            aria-label="Filtrar por doctor"
            value={doctorFilter ?? ""}
            onChange={(e) =>
              changeFilter(() =>
                setDoctorFilter(
                  e.target.value ? Number(e.target.value) : undefined,
                ),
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

          <Select
            aria-label="Filtrar por estado"
            value={statusFilter}
            onChange={(e) =>
              changeFilter(() => setStatusFilter(e.target.value as StatusFilter))
            }
          >
            <option value="active">Activos</option>
            <option value="archived">Archivados</option>
          </Select>
        </div>

        <div className="min-w-0 overflow-hidden rounded-card border border-line-subtle bg-surface shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface-sunken text-[11.5px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-2.5 text-left font-semibold">Nombre</th>

                  <th className="px-4 py-2.5 text-left font-semibold">Correo</th>

                  <th className="px-4 py-2.5 text-left font-semibold">Teléfono</th>

                  <th className="px-4 py-2.5 text-left font-semibold">Doctor</th>
                </tr>
              </thead>

              <tbody
                className={isFetching ? "opacity-60 transition-opacity" : undefined}
              >
                {patients.map((patient) => (
                  <tr
                    key={patient.id}
                    className="border-t border-line-subtle transition-colors hover:bg-surface-sunken"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent-100 text-[11px] font-bold text-accent-800"
                        >
                          {`${patient.first_name.trim().charAt(0)}${patient.last_name.trim().charAt(0)}`.toUpperCase()}
                        </span>
                        <Link
                          to={`/patients/${patient.id}`}
                          className="font-semibold text-ink hover:underline"
                        >
                          {patient.first_name} {patient.last_name}
                        </Link>

                        {patient.archived_at && (
                          <span className="rounded-full bg-warning-soft px-2 py-0.5 text-xs font-medium text-warning">
                            Archivado
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-ink-body">
                        {patient.email && (
                          <Mail size={14} aria-hidden="true" className="shrink-0 text-ink-subtle" />
                        )}
                        {patient.email ?? "—"}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap tabular-nums text-ink-body">
                        {patient.phone && (
                          <Phone size={14} aria-hidden="true" className="shrink-0 text-ink-subtle" />
                        )}
                        {patient.phone ?? "—"}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      {patient.doctor ? (
                        <DoctorTag
                          name={patient.doctor.user.name}
                          color={doctorColors.get(patient.doctor.id)}
                          className="whitespace-nowrap text-ink-body"
                        />
                      ) : (
                        <span className="whitespace-nowrap text-ink-muted">Sin asignar</span>
                      )}
                    </td>
                  </tr>
                ))}

                {patients.length === 0 && (
                  <tr className="border-t border-line-subtle">
                    <td colSpan={4} className="p-8 text-center text-ink-muted">
                      {isError ? (
                        "No se pudieron cargar los pacientes."
                      ) : hasFilters ? (
                        <>
                          No hay pacientes que coincidan con la búsqueda.{" "}
                          <button
                            type="button"
                            onClick={clearFilters}
                            className="font-semibold text-primary underline"
                          >
                            Limpiar filtros
                          </button>
                        </>
                      ) : total > 0 ? (
                        "No hay pacientes en esta página."
                      ) : archived ? (
                        "No hay pacientes archivados."
                      ) : (
                        "Todavía no hay pacientes registrados en la clínica."
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {total > 0 && (
            <nav
              aria-label="Paginación de pacientes"
              className="flex items-center justify-between gap-4 border-t border-line-subtle px-4 py-3 text-sm text-ink-muted"
            >
              <span>
                {total === 1 ? "1 paciente" : `${total} pacientes`} · Página{" "}
                {data?.page ?? page} de {totalPages}
              </span>

              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() => setPage((p) => p - 1)}
                  disabled={page <= 1 || isFetching}
                >
                  Anterior
                </Button>

                <Button
                  variant="secondary"
                  onClick={() => setPage((p) => p + 1)}
                  disabled={page >= totalPages || isFetching}
                >
                  Siguiente
                </Button>
              </div>
            </nav>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientsPage;
