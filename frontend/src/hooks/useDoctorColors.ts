import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { doctorColorMap } from "../pages/Agenda/agendaColors";
import { getDoctors } from "../services/doctorService";

/**
 * Color de cada doctor (ODON-257) fuera de la agenda, para que un mismo doctor
 * se reconozca igual en toda la app. Comparte la consulta ["doctors"].
 */
export function useDoctorColors(): Map<number, string> {
  const { data } = useQuery({
    queryKey: ["doctors"],
    queryFn: () => getDoctors(),
  });
  return useMemo(() => doctorColorMap(data ?? []), [data]);
}
