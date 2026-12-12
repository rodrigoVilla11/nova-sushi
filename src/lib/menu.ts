import { BRANCHES, type Branch } from "src/lib/config";

// Carta real de cada sucursal, leída de Gourmetify desde el servidor.
// Al navegador solo llega lo que se muestra: nombre, descripción, foto,
// precio de lista, categoría y si está sin stock. Medios de pago, alias,
// descuentos y demás datos de la respuesta no salen de acá.

export const MENU_REVALIDATE_SECONDS = 600;
const API_BASE = "https://gourmetify.pro/api/public/";
const TIMEOUT_MS = 5000;
// Solo fotos servidas por Gourmetify: son los hosts permitidos en next.config.ts
const IMAGE_URL = /^https:\/\/(app\.)?gourmetify\.pro\/api\/img\//;

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  imageUrl: string | null;
  price: number | null;
  priceLabel: string | null; // formateado en el servidor, igual en todos los navegadores
  outOfStock: boolean;
};

export type MenuCategory = { name: string; items: MenuItem[] };

export type BranchMenu = {
  branch: string;
  menuUrl: string;
  whatsapp: string;
  categories: MenuCategory[] | null; // null: no se pudo leer la carta
};

const money = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

type RawItem = {
  id?: unknown;
  name?: unknown;
  description?: unknown;
  notes?: unknown;
  imageUrl?: unknown;
  salePrice?: unknown;
  isOutOfStock?: unknown;
};
type RawCategory = { name?: unknown; sortOrder?: unknown; products?: unknown };

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

function toItem(raw: RawItem, description: unknown): MenuItem | null {
  const name = str(raw.name);
  if (!name) return null;
  const price =
    typeof raw.salePrice === "number" && raw.salePrice > 0 ? raw.salePrice : null;
  const image = str(raw.imageUrl);
  return {
    id: str(raw.id) || name,
    name,
    description: str(description),
    imageUrl: IMAGE_URL.test(image) ? image : null,
    price,
    priceLabel: price === null ? null : money.format(price),
    outOfStock: raw.isOutOfStock === true,
  };
}

const items = (list: unknown, desc: "description" | "notes") =>
  (Array.isArray(list) ? (list as RawItem[]) : [])
    .map((r) => toItem(r, r[desc]))
    .filter((x): x is MenuItem => x !== null);

export function menuSlug(b: Branch) {
  return b.menuUrl.split("/menu/")[1];
}

/** Respuesta pública de Gourmetify de una sucursal. La carta y los horarios la piden igual: Next.js la guarda una sola vez. */
export async function fetchPublic(b: Branch): Promise<Record<string, unknown>> {
  const res = await fetch(API_BASE + encodeURIComponent(menuSlug(b)), {
    next: { revalidate: MENU_REVALIDATE_SECONDS },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Gourmetify, ${b.name}: HTTP ${res.status}`);
  const data: unknown = await res.json();
  if (!data || typeof data !== "object") throw new Error(`Gourmetify, ${b.name}: respuesta inválida`);
  return data as Record<string, unknown>;
}

async function fetchBranch(b: Branch): Promise<MenuCategory[]> {
  const data = (await fetchPublic(b)) as { categories?: unknown; combos?: unknown };
  if (!Array.isArray(data.categories)) throw new Error(`Carta de ${b.name}: sin categorías`);

  const categories = (data.categories as RawCategory[])
    .slice()
    .sort((a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0))
    .map((c) => ({ name: str(c.name), items: items(c.products, "description") }))
    .filter((c) => c.name && c.items.length > 0);
  // Los combos vienen aparte, sin categoría: van después de los dos productos estrella
  const combos = items(data.combos, "notes");
  if (combos.length > 0) categories.splice(Math.min(2, categories.length), 0, { name: "COMBOS", items: combos });
  if (categories.length === 0) throw new Error(`Carta de ${b.name}: vacía`);
  return categories;
}

/**
 * Lee las cartas de todas las sucursales.
 * - En el build, si Gourmetify no responde, esa sucursal queda sin carta (el build no falla)
 *   y la sección muestra los botones a las cartas.
 * - Al renovar la página (cada 10 minutos), si falla alguna, se lanza el error: Next.js
 *   sigue mostrando la última versión buena y vuelve a intentar en el próximo pedido.
 */
export async function getMenus(): Promise<BranchMenu[]> {
  const building = process.env.NEXT_PHASE === "phase-production-build";
  return Promise.all(
    BRANCHES.map(async (b) => {
      let categories: MenuCategory[] | null = null;
      try {
        categories = await fetchBranch(b);
      } catch (e) {
        if (!building) throw e;
        console.warn(String(e));
      }
      return { branch: b.name, menuUrl: b.menuUrl, whatsapp: b.whatsapp, categories };
    })
  );
}

/** Precio más bajo de lista de la primera categoría cuyo nombre coincida, en la primera sucursal con carta. */
export function fromPrice(menus: BranchMenu[], match: RegExp): string | null {
  for (const m of menus) {
    const cat = m.categories?.find((c) => match.test(c.name));
    const prices = cat?.items.map((i) => i.price).filter((p): p is number => p !== null) ?? [];
    if (prices.length) return money.format(Math.min(...prices));
  }
  return null;
}
