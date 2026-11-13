import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, UserCheck, UserX } from "lucide-react";
import toast from "react-hot-toast";

import Button from "../../components/basic/Button";
import ConfirmDialog from "../../components/basic/ConfirmDialog";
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
import { initialsOf } from "../../utils/initials";
import UserForm from "../../components/users/UserForm";
import { useAuth } from "../../context/AuthContext";
import { getApiErrorMessage } from "../../services/apiError";
import { activateUser, deactivateUser, getUsers } from "../../services/userService";
import { ROLE_LABELS, type Role } from "../../types/auth";
import type { User } from "../../types/user";

const ROLES = Object.keys(ROLE_LABELS) as Role[];

/** null: modal cerrado · "new": alta · User: edición. */
type ModalState = null | "new" | User;

type StatusFilter = "" | "active" | "inactive";

const UsersPage: React.FC = () => {
  const { data: users, isLoading, isError } = useQuery({
    queryKey: ["users"],
    queryFn: () => getUsers(),
  });

  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();

  const [modal, setModal] = useState<ModalState>(null);
  const [toggling, setToggling] = useState<User | null>(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | "">("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("");

  const toggleMutation = useMutation({
    mutationFn: (user: User) =>
      user.is_active ? deactivateUser(user.id) : activateUser(user.id),

    onSuccess: (updated) => {
      toast.success(updated.is_active ? "Usuario activado" : "Usuario desactivado");
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
      setToggling(null);
    },

    onError: (error) => {
      toast.error(getApiErrorMessage(error, "No se pudo cambiar el estado del usuario"));
    },
  });

  const filteredUsers = useMemo(() => {
    if (!users) return [];

    const term = search.trim().toLowerCase();

    return users.filter((u) => {
      const matchesSearch =
        u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term);
      const matchesRole = !roleFilter || u.role === roleFilter;
      const matchesStatus =
        !statusFilter || u.is_active === (statusFilter === "active");

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  const closeModal = () => setModal(null);
  const editing = modal !== null && modal !== "new" ? modal : undefined;

  return (
    <div>
      <PageHeader
        title="Usuarios"
        description="Gestiona el personal con acceso a la clínica"
        action={<Button onClick={() => setModal("new")}>Nuevo usuario</Button>}
      />


      <Modal
        isOpen={modal !== null}
        onClose={closeModal}
        title={editing ? "Editar usuario" : "Nuevo usuario"}
      >
        {/* key: reinicia el formulario al cambiar de usuario */}
        <UserForm key={editing?.id ?? "new"} user={editing} onSuccess={closeModal} />
      </Modal>

      <ConfirmDialog
        isOpen={toggling !== null}
        title={toggling?.is_active ? "Desactivar usuario" : "Activar usuario"}
        message={
          toggling?.is_active ? (
            <p>
              <strong>{toggling.name}</strong> ya no podrá iniciar sesión y su sesión
              actual se cerrará. Sus datos e historial se conservan y puedes volver a
              activarlo cuando quieras.
            </p>
          ) : (
            <p>
              <strong>{toggling?.name}</strong> podrá volver a iniciar sesión con su
              contraseña actual.
            </p>
          )
        }
        confirmLabel={toggling?.is_active ? "Desactivar" : "Activar"}
        variant={toggling?.is_active ? "danger" : "primary"}
        isPending={toggleMutation.isPending}
        onConfirm={() => toggling && toggleMutation.mutate(toggling)}
        onCancel={() => setToggling(null)}
      />

      <TableCard
        toolbar={
          <>
            <div className="min-w-[16rem] flex-1">
              <SearchInput
                aria-label="Buscar usuarios"
                placeholder="Buscar por nombre o correo..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <Select
              aria-label="Filtrar por rol"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as Role | "")}
            >
              <option value="">Todos los roles</option>

              {ROLES.map((role) => (
                <option key={role} value={role}>
                  {ROLE_LABELS[role]}
                </option>
              ))}
            </Select>

            <Select
              aria-label="Filtrar por estado"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            >
              <option value="">Todos los estados</option>
              <option value="active">Activos</option>
              <option value="inactive">Inactivos</option>
            </Select>
          </>
        }
      >
        <thead className={theadClass}>
          <tr>
            <th className={thClass}>Nombre</th>

            <th className={thClass}>Correo</th>

            <th className={thClass}>Rol</th>

            <th className={thClass}>Estado</th>

            <th className={thClass}>
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>

        <tbody>
          {filteredUsers.map((user) => (
            <tr key={user.id} className={rowClass}>
              <td className={tdClass}>
                <div className="flex items-center gap-3">
                  <Avatar initials={initialsOf(user.name)} />
                  <span className="font-semibold text-ink">{user.name}</span>
                </div>
              </td>

              <td className={tdClass}>{user.email}</td>

              <td className={tdClass}>
                <span className="rounded-md bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">
                  {ROLE_LABELS[user.role] ?? user.role}
                </span>
              </td>

              <td className={tdClass}>
                <StatusBadge active={user.is_active}>
                  {user.is_active ? "Activo" : "Inactivo"}
                </StatusBadge>
              </td>

              <td className={`${tdClass} whitespace-nowrap text-right`}>
                <button
                  type="button"
                  onClick={() => setModal(user)}
                  aria-label={`Editar ${user.name}`}
                  title="Editar"
                  className={iconButtonClass}
                >
                  <Pencil size={16} />
                </button>

                {user.id !== currentUser?.id && (
                  <button
                    type="button"
                    onClick={() => setToggling(user)}
                    aria-label={`${user.is_active ? "Desactivar" : "Activar"} ${user.name}`}
                    title={user.is_active ? "Desactivar" : "Activar"}
                    className={`ml-1.5 ${iconButtonClass} ${
                      user.is_active
                        ? "!text-danger hover:!border-danger-border hover:bg-danger-soft"
                        : "!text-success hover:!border-success-border hover:bg-success-soft"
                    }`}
                  >
                    {user.is_active ? <UserX size={16} /> : <UserCheck size={16} />}
                  </button>
                )}
              </td>
            </tr>
          ))}

          {filteredUsers.length === 0 && (
            <tr className="border-t border-line-subtle">
              <td colSpan={5} className="p-8 text-center text-ink-muted">
                {isError
                  ? "No se pudieron cargar los usuarios."
                  : "No hay usuarios que coincidan con la búsqueda."}
              </td>
            </tr>
          )}
        </tbody>
      </TableCard>
    </div>
  );
};

export default UsersPage;
