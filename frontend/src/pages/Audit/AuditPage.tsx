import { useState } from "react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { SearchX } from "lucide-react";
import { Link } from "react-router-dom";

import Button from "../../components/basic/Button";
import AlertIcon from "../../components/basic/AlertIcon";
import { alertClass } from "../../components/basic/alertClasses";
import Avatar from "../../components/basic/Avatar";
import Card from "../../components/basic/Card";
import EmptyState from "../../components/basic/EmptyState";
import Input from "../../components/basic/Input";
import LoadingSpinner from "../../components/basic/LoadingSpinner";
import PageHeader from "../../components/basic/PageHeader";
import Select from "../../components/basic/Select";
import TableCard from "../../components/basic/TableCard";
import { rowClass, tdClass, thClass, theadClass } from "../../components/basic/tableClasses";
import { useAuth } from "../../context/AuthContext";
import { getAuditEvents } from "../../services/auditService";
import { getUsers } from "../../services/userService";
import { ROLE_LABELS } from "../../types/auth";
import { initialsOf } from "../../utils/initials";
import { ACTION_LABELS, actionCategory, actionLabel, entityLabel, fieldsLabel } from "./auditLabels";
import { ACTION_CATEGORIES } from "./auditCategories";

/**
 * Auditoría (ODON-222): quién cambió o exportó qué y cuándo. Administración
 * ve toda la clínica y puede filtrar por usuario; un doctor ve solo sus
 * acciones. No muestra valores, solo los nombres de los campos cambiados.
 */
export default function AuditPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [action, setAction] = useState("");
  const [actorUserId, setActorUserId] = useState<number | null>(null);

  const { data: users } = useQuery({ queryKey: ["users"], queryFn: () => getUsers(), enabled: isAdmin });

  const filters = { from, to, action, actorUserId: isAdmin ? actorUserId : null };
  const query = useInfiniteQuery({
    queryKey: ["audit", filters],
    queryFn: ({ pageParam }) => getAuditEvents({ ...filters, cursor: pageParam }),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.next_cursor,
    enabled: !from || !to || from <= to,
  });
  const events = query.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <div>
      <PageHeader
        title="Auditoría"
        description={
          isAdmin
            ? "Quién cambió o exportó qué en la clínica. Los registros no se pueden editar ni borrar."
            : "Tus cambios y exportaciones. Los registros no se pueden editar ni borrar."
        }
      />

      {/* Filtros en un panel izquierdo; la tabla usa el resto. */}
      <div className="grid items-start gap-6 lg:grid-cols-[16.5rem_minmax(0,1fr)]">
        <div className="flex flex-col gap-3 rounded-card border border-line-subtle bg-surface p-4 shadow-card lg:sticky lg:top-20">
          <Input label="Desde" type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
          <Input label="Hasta" type="date" value={to} onChange={(event) => setTo(event.target.value)} />
          <Select label="Acción" value={action} onChange={(event) => setAction(event.target.value)}>
            <option value="">Todas las acciones</option>
            {Object.entries(ACTION_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
          {isAdmin && (
            <Select
              label="Usuario"
              value={actorUserId ?? ""}
              onChange={(event) => setActorUserId(event.target.value ? Number(event.target.value) : null)}
            >
              <option value="">Todos los usuarios</option>
              {(users ?? []).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </Select>
          )}

          {from && to && from > to && (
            <p role="alert" className={`flex items-start gap-2 p-2.5 ${alertClass("danger")}`}>
              <AlertIcon tone="danger" />
              <span>La fecha final no puede ser anterior a la inicial.</span>
            </p>
          )}
        </div>

        {query.isLoading || query.isError || events.length === 0 ? (
          <Card>
            {query.isLoading ? (
              <LoadingSpinner />
            ) : query.isError ? (
              <p role="alert" className="text-danger">
                No se pudo cargar la auditoría.
              </p>
            ) : (
              <EmptyState icon={SearchX}>No hay eventos con estos filtros.</EmptyState>
            )}
          </Card>
        ) : (
          <TableCard
            tableLabel="Eventos de auditoría"
            footer={
              query.hasNextPage && (
                <div className="flex justify-center border-t border-line-subtle p-3">
                  <Button variant="secondary" onClick={() => query.fetchNextPage()} disabled={query.isFetchingNextPage}>
                    {query.isFetchingNextPage ? "Cargando..." : "Cargar más"}
                  </Button>
                </div>
              )
            }
          >
            <thead className={theadClass}>
              <tr>
                <th className={thClass}>Fecha y hora</th>
                <th className={thClass}>Usuario</th>
                <th className={thClass}>Acción</th>
                <th className={thClass}>Registro</th>
                <th className={thClass}>Campos</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => {
                const category = ACTION_CATEGORIES[actionCategory(event.action)];
                const Icon = category.icon;
                return (
                  <tr key={event.id} className={rowClass}>
                    <td className={`${tdClass} whitespace-nowrap tabular-nums`}>
                      {new Date(event.occurred_at).toLocaleString("es-GT", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className={tdClass}>
                      <div className="flex items-center gap-2.5">
                        <Avatar initials={initialsOf(event.actor.name)} className="h-7 w-7 text-[10px]" />
                        <span>
                          <span className="font-semibold text-ink">{event.actor.name}</span>
                          <span className="block text-xs text-ink-muted">{ROLE_LABELS[event.actor.role]}</span>
                        </span>
                      </div>
                    </td>
                    <td className={tdClass}>
                      <span
                        className="inline-flex items-center gap-2 rounded-full py-0.5 pl-0.5 pr-2.5 text-[12.5px] font-semibold"
                        style={{ backgroundColor: `${category.color}14`, color: category.color }}
                      >
                        <span
                          aria-hidden="true"
                          className="grid h-5 w-5 shrink-0 place-items-center rounded-full text-white"
                          style={{ backgroundColor: category.color }}
                        >
                          <Icon size={12} />
                        </span>
                        {actionLabel(event.action)}
                      </span>
                    </td>
                    <td className={tdClass}>
                      {entityLabel(event.entity_type, event.entity_id)}
                      {event.patient_id !== null && (
                        <Link
                          to={`/patients/${event.patient_id}`}
                          className="block text-xs font-semibold text-primary underline"
                        >
                          Ver paciente
                        </Link>
                      )}
                    </td>
                    <td className={`${tdClass} text-ink-muted`}>{fieldsLabel(event.fields) || "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </TableCard>
        )}
      </div>
    </div>
  );
}
