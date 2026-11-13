import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Clock, Pencil } from "lucide-react";

import Button from "../../components/basic/Button";
import LoadingSpinner from "../../components/basic/LoadingSpinner";
import Modal from "../../components/basic/Modal";
import PageHeader from "../../components/basic/PageHeader";
import Select from "../../components/basic/Select";
import Avatar from "../../components/basic/Avatar";
import SearchInput from "../../components/basic/SearchInput";
import StatusBadge from "../../components/basic/StatusBadge";
import TableCard from "../../components/basic/TableCard";
import {
  iconButtonClass,
  rowClass,
  tdClass,
  thClass,
  theadClass,
} from "../../components/basic/tableClasses";
import { useDoctorColors } from "../../hooks/useDoctorColors";
import { initialsOf } from "../../utils/initials";
import DoctorProfileForm from "../../components/doctors/DoctorProfileForm";
import DoctorScheduleEditor from "../../components/doctors/DoctorScheduleEditor";
import { useAuth } from "../../context/AuthContext";
import { usePermission } from "../../hooks/usePermission";
import {
  getClinicAvailability,
  getDoctors,
} from "../../services/doctorService";
import { getUsers } from "../../services/userService";
import { CLINICAL_PROFILE_ROLES } from "../../types/auth";
import type { Doctor } from "../../types/doctor";

type StatusFilter = "active" | "inactive" | "";

/** null: modal cerrado · "new": alta de perfil · Doctor: edición. */
type ModalState = null | "new" | Doctor;

/** Profesionales de la clínica. Todos los roles consultan; administración crea y edita perfiles. */
const DoctorsPage: React.FC = () => {
  const {
    data: doctors,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["doctors"],
    queryFn: () => getDoctors(),
  });

  // Mismo color por doctor que en la agenda (ODON-257).
  const doctorColors = useDoctorColors();

  const canManage = usePermission("doctors:manage");
  const canManageSchedules = usePermission("availability:manage");
  const { user } = useAuth();

  // Horarios (ODON-142): todos los consultan; administración y recepción
  // editan cualquiera y cada doctor el suyo.
  const { data: availability } = useQuery({
    queryKey: ["availability"],
    queryFn: getClinicAvailability,
  });
  const [scheduleFor, setScheduleFor] = useState<Doctor | null>(null);
  const canEditSchedule = (doctor: Doctor) =>
    canManageSchedules ||
    (user?.role === "doctor" && doctor.user_id === user.id);

  // Usuarios que pueden tener perfil clínico (doctor o administración),
  // para ofrecer los que aún no lo tienen.
  const { data: users } = useQuery({
    queryKey: ["users"],
    queryFn: () => getUsers(),
    enabled: canManage,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("active");
  const [modal, setModal] = useState<ModalState>(null);

  const candidates = useMemo(() => {
    const withProfile = new Set(doctors?.map((d) => d.user_id));

    return (users ?? []).filter(
      (u) => CLINICAL_PROFILE_ROLES.includes(u.role) && !withProfile.has(u.id),
    );
  }, [doctors, users]);

  const filteredDoctors = useMemo(() => {
    if (!doctors) return [];

    const term = search.trim().toLowerCase();

    return doctors.filter((d) => {
      const text = `${d.user.name} ${d.specialization ?? ""}`.toLowerCase();
      const matchesStatus =
        !statusFilter || d.user.is_active === (statusFilter === "active");

      return text.includes(term) && matchesStatus;
    });
  }, [doctors, search, statusFilter]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  const closeModal = () => setModal(null);
  const editing = modal !== null && modal !== "new" ? modal : undefined;

  return (
    <div>
      <PageHeader
        title="Doctores"
        description="Profesionales de la clínica y su especialidad"
        action={
          canManage && (
            <Button onClick={() => setModal("new")}>Nuevo perfil</Button>
          )
        }
      />

      <Modal
        isOpen={modal !== null}
        onClose={closeModal}
        title={editing ? "Editar perfil" : "Nuevo perfil de doctor"}
      >
        <DoctorProfileForm
          key={editing?.id ?? "new"}
          doctor={editing}
          candidates={candidates}
          onSuccess={closeModal}
        />
      </Modal>

      <Modal
        isOpen={scheduleFor !== null}
        onClose={() => setScheduleFor(null)}
        title={scheduleFor ? `Horario de ${scheduleFor.user.name}` : undefined}
      >
        {scheduleFor && (
          <DoctorScheduleEditor
            key={scheduleFor.id}
            doctor={scheduleFor}
            availability={availability?.find(
              (a) => a.doctor_id === scheduleFor.id,
            )}
            canEdit={canEditSchedule(scheduleFor)}
            onClose={() => setScheduleFor(null)}
          />
        )}
      </Modal>

      <TableCard
        toolbar={
          <>
            <div className="min-w-[16rem] flex-1">
              <SearchInput
                aria-label="Buscar doctores"
                placeholder="Buscar por nombre o especialidad..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <Select
              aria-label="Filtrar por estado"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            >
              <option value="active">Activos</option>
              <option value="inactive">Inactivos</option>
              <option value="">Todos</option>
            </Select>
          </>
        }
      >
        <thead className={theadClass}>
          <tr>
            <th className={thClass}>Nombre</th>

            <th className={thClass}>Especialidad</th>

            <th className={thClass}>Colegiado</th>

            <th className={thClass}>Teléfono</th>

            <th className={thClass}>Correo</th>

            <th className={thClass}>Estado</th>

            <th className={thClass}>
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>

        <tbody>
          {filteredDoctors.map((doctor) => (
            <tr key={doctor.id} className={rowClass}>
              <td className={tdClass}>
                <div className="flex items-center gap-3">
                  <Avatar
                    initials={initialsOf(doctor.user.name)}
                    color={doctorColors.get(doctor.id)}
                    shape="square"
                  />
                  <span className="whitespace-nowrap font-semibold text-ink">{doctor.user.name}</span>
                </div>
              </td>

              <td className={tdClass}>{doctor.specialization || "General"}</td>

              <td className={`${tdClass} whitespace-nowrap tabular-nums`}>{doctor.license_number || "—"}</td>

              <td className={`${tdClass} whitespace-nowrap tabular-nums`}>{doctor.phone || "—"}</td>

              <td className={`${tdClass} whitespace-nowrap`}>{doctor.user.email}</td>

              <td className={tdClass}>
                <StatusBadge active={doctor.user.is_active}>
                  {doctor.user.is_active ? "Activo" : "Inactivo"}
                </StatusBadge>
              </td>

              <td className={`${tdClass} whitespace-nowrap text-right`}>
                <button
                  type="button"
                  onClick={() => setScheduleFor(doctor)}
                  disabled={!availability}
                  aria-label={`Horario de ${doctor.user.name}`}
                  title={
                    canEditSchedule(doctor) ? "Editar horario" : "Ver horario"
                  }
                  className={iconButtonClass}
                >
                  <Clock size={16} />
                </button>
                {canManage && (
                  <button
                    type="button"
                    onClick={() => setModal(doctor)}
                    aria-label={`Editar perfil de ${doctor.user.name}`}
                    title="Editar perfil"
                    className={`ml-1.5 ${iconButtonClass}`}
                  >
                    <Pencil size={16} />
                  </button>
                )}
              </td>
            </tr>
          ))}

          {filteredDoctors.length === 0 && (
            <tr className="border-t border-line-subtle">
              <td colSpan={7} className="p-8 text-center text-ink-muted">
                {isError
                  ? "No se pudieron cargar los doctores."
                  : "No hay doctores que coincidan con la búsqueda."}
              </td>
            </tr>
          )}
        </tbody>
      </TableCard>
    </div>
  );
};

export default DoctorsPage;
