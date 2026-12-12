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
 * esa sucursal usa el horario de respaldo de config.ts.
 * El aviso del próximo feriado se muestra aunque se use el respaldo: vale igual.
 * Si Gourmetify no responde, no hay aviso.
 */
export async function getBranchHours(): Promise<BranchHours[]> {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Cordoba" }).format(new Date());
  return Promise.all(
    BRANCHES.map(async (branch) => {
      try {
        const data = await fetchPublic(branch);
        const org = (data.org ?? {}) as { businessHours?: unknown; specialHoursNotice?: unknown };
        const hours = parseBusinessHours(org.businessHours);
        if (hours === null && org.businessHours != null) {
          console.warn(`Horarios de ${branch.name}: Gourmetify mandó un horario que no se entiende; se usa el de respaldo`);
        }
        return {
          branch,
          hours: hours ?? branch.hours,
          notice: parseNotice(org.specialHoursNotice, today),
          fromGourmetify: hours !== null,
        };
      } catch (e) {
        console.warn(`Horarios de ${branch.name}: ${String(e)}`);
        return { branch, hours: branch.hours, notice: null, fromGourmetify: false };
      }
    })
  );
}
