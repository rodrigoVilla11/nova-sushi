import { BRANCHES, type Branch, type OpeningHours } from "src/lib/config";
import { fetchPublic } from "src/lib/menu";
import { parseBusinessHours, parseNotice, type HoursNotice } from "src/lib/hours";

export type BranchHours = {
  branch: Branch;
  hours: readonly OpeningHours[];
  notice: HoursNotice | null;
  fromGourmetify: boolean;
};

/**
 * Horarios de todas las sucursales, en el orden de BRANCHES.
 * Nunca falla: si Gourmetify no responde o una sucursal no tiene horario cargado,
 * esa sucursal usa el horario de respaldo de config.ts y no muestra aviso.
 */
export async function getBranchHours(): Promise<BranchHours[]> {
  return Promise.all(
    BRANCHES.map(async (branch) => {
      try {
        const data = await fetchPublic(branch);
        const org = (data.org ?? {}) as { businessHours?: unknown; specialHoursNotice?: unknown };
        const hours = parseBusinessHours(org.businessHours);
        return {
          branch,
          hours: hours ?? branch.hours,
          notice: parseNotice(org.specialHoursNotice),
          fromGourmetify: hours !== null,
        };
      } catch (e) {
        console.warn(`Horarios de ${branch.name}: ${String(e)}`);
        return { branch, hours: branch.hours, notice: null, fromGourmetify: false };
      }
    })
  );
}
