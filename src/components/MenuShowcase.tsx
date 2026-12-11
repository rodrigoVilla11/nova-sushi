"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import BranchPicker from "./BranchPicker";
import type { BranchMenu, MenuItem } from "src/lib/menu";

const PROMO_NOTE = "Precios de lista. Puede haber promos según el medio de pago: las ves en la carta.";

export default function MenuShowcase({ menus }: { menus: BranchMenu[] }) {
  const [branchIdx, setBranchIdx] = useState(0);
  const [cat, setCat] = useState(0);
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [open, setOpen] = useState<MenuItem | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q), 250);
    return () => clearTimeout(t);
  }, [q]);

  const menu = menus[branchIdx];
  const categories = menu?.categories ?? null;
  const anyMenu = menus.some((m) => m.categories);

  const shown = useMemo(() => {
    if (!categories) return [];
    const term = debouncedQ.trim().toLowerCase();
    if (term) {
      return categories
        .flatMap((c) => c.items)
        .filter((d) => `${d.name} ${d.description}`.toLowerCase().includes(term));
    }
    return categories[Math.min(cat, categories.length - 1)]?.items ?? [];
  }, [categories, cat, debouncedQ]);

  function pickBranch(i: number) {
    setBranchIdx(i);
    setCat(0);
  }

  return (
    <section id="menu" className="flex min-h-screen flex-col justify-center bg-neutral-950 py-20">
      <div className="mx-auto w-full max-w-6xl px-6">
        <header className="mb-8 space-y-5">
          <div>
            <span className="mb-3 inline-block rounded-full bg-white/10 px-3 py-1 text-xs tracking-wider">
              Nuestra carta
            </span>
            <h2 className="text-3xl font-bold leading-tight md:text-4xl">Elegí lo que se te antoja.</h2>
            <p className="mt-2 text-base text-white/60">
              Es la misma carta en la que pedís online, con los precios de hoy.
            </p>
          </div>

          {/* Sucursal */}
          <div role="group" aria-label="Sucursal" className="flex flex-wrap gap-2">
            {menus.map((m, i) => (
              <button
                key={m.branch}
                type="button"
                aria-pressed={i === branchIdx}
                onClick={() => pickBranch(i)}
                className={`rounded-full px-4 py-2 text-sm font-medium ring-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                  i === branchIdx
                    ? "bg-[#e8e0cf] text-black ring-[#e8e0cf]"
                    : "bg-black text-white/80 ring-white/20 hover:bg-white/10"
                }`}
              >
                {m.branch}
              </button>
            ))}
          </div>

          {categories && (
            <>
              <div
                className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 md:flex-wrap md:pb-0"
                role="tablist"
                aria-label="Categorías de la carta"
              >
                {categories.map((c, i) => {
                  const active = !debouncedQ.trim() && cat === i;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setCat(i);
                        setQ("");
                        setDebouncedQ("");
                      }}
                      className={`whitespace-nowrap rounded-full px-3 py-1 text-sm ring-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
                        active
                          ? "bg-white text-black ring-white"
                          : "bg-black text-white/80 ring-white/20 hover:bg-white/10"
                      }`}
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>

              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center">
                  <svg width="16" height="16" viewBox="0 0 24 24" className="opacity-70" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79L20 21.5 21.5 20 15.5 14zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"
                    />
                  </svg>
                </span>
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={`Buscar en la carta de ${menu.branch}…`}
                  className="w-full rounded-full bg-white/10 py-3 pl-10 pr-10 placeholder-white/50 outline-none ring-1 ring-white/15 focus:ring-white/30"
                  aria-label="Buscar platos"
                />
                {q && (
                  <button
                    type="button"
                    onClick={() => setQ("")}
                    className="absolute inset-y-0 right-2 my-auto grid h-7 w-7 place-items-center rounded-full hover:bg-white/10"
                    aria-label="Limpiar búsqueda"
                  >
                    ✕
                  </button>
                )}
              </div>
            </>
          )}
        </header>

        {!categories && (
          <div className="rounded-2xl bg-white/5 p-6 text-center ring-1 ring-white/10">
            <p className="text-white/70">
              {anyMenu
                ? `Ahora no pudimos mostrar la carta de ${menu.branch} acá.`
                : "Ahora no pudimos mostrar la carta acá."}{" "}
              Mirala completa en la página de pedidos.
            </p>
            <div className="mt-4 flex justify-center">
              {anyMenu ? (
                <a href={menu.menuUrl} target="_blank" rel="noopener noreferrer" className="btn-primary px-7 py-3">
                  Ver la carta de {menu.branch} →
                </a>
              ) : (
                <BranchPicker action="menu" className="btn-primary px-7 py-3" label="Ver la carta →" />
              )}
            </div>
          </div>
        )}

        {categories && shown.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-lg text-white/60">
              No encontramos platos para <span className="text-white/90">&ldquo;{q}&rdquo;</span>
            </p>
            <button
              type="button"
              onClick={() => setQ("")}
              className="mt-4 rounded-full bg-white/10 px-4 py-2 text-sm text-white/80 transition hover:bg-white/20"
            >
              Ver la carta
            </button>
          </div>
        )}

        {categories && shown.length > 0 && (
          <>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((d) => (
                <li key={d.id}>
                  <Card dish={d} onOpen={() => setOpen(d)} />
                </li>
              ))}
            </ul>

            <p className="mt-6 text-center text-xs text-white/50">{PROMO_NOTE}</p>
            <div className="mt-4 text-center">
              <a href={menu.menuUrl} target="_blank" rel="noopener noreferrer" className="btn-primary px-7 py-3">
                Pedir en {menu.branch} →
              </a>
            </div>
          </>
        )}
      </div>

      <MotionConfig reducedMotion="user">
        <AnimatePresence>
          {open && menu && <DishModal dish={open} menu={menu} onClose={() => setOpen(null)} />}
        </AnimatePresence>
      </MotionConfig>
    </section>
  );
}

function Photo({ dish, sizes }: { dish: MenuItem; sizes: string }) {
  if (!dish.imageUrl) {
    return (
      <div className="absolute inset-0 grid place-items-center bg-neutral-900">
        <Image src="/hero/logo.png" alt="" width={120} height={80} className="opacity-40" />
      </div>
    );
  }
  return <Image src={dish.imageUrl} alt={dish.name} fill sizes={sizes} className="object-cover" />;
}

function Card({ dish, onOpen }: { dish: MenuItem; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex h-full w-full flex-row overflow-hidden rounded-2xl bg-white/5 text-left ring-1 ring-white/10 transition hover:ring-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 sm:flex-col"
    >
      <div className={`relative w-28 shrink-0 sm:aspect-[4/3] sm:w-full ${dish.outOfStock ? "opacity-50" : ""}`}>
        <Photo dish={dish} sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 112px" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-4">
        <h3 className="font-semibold leading-snug">{dish.name}</h3>
        {dish.description && <p className="mt-1 line-clamp-2 text-sm text-white/70">{dish.description}</p>}
        <div className="mt-auto flex items-center gap-2 pt-3">
          {dish.priceLabel && <span className="font-semibold">{dish.priceLabel}</span>}
          {dish.outOfStock && (
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] uppercase tracking-wider text-white/70">
              Sin stock
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

function DishModal({ dish, menu, onClose }: { dish: MenuItem; menu: BranchMenu; onClose: () => void }) {
  const modalRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    modalRef.current?.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (e.key === "Tab") {
        const focusable = modalRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      opener?.focus();
    };
  }, []);

  const wa = `https://wa.me/${menu.whatsapp}?text=${encodeURIComponent(`¡Hola! Quiero pedir ${dish.name}.`)}`;

  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dish-modal-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.98, opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-black outline-none ring-1 ring-white/10"
      >
        <div className="relative aspect-[4/3]">
          <Photo dish={dish} sizes="(max-width: 768px) 100vw, 512px" />
          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-black/70 hover:bg-black/90"
            aria-label="Cerrar detalle del plato"
          >
            ✕
          </button>
        </div>
        <div className="p-5">
          <h3 id="dish-modal-title" className="text-xl font-semibold leading-snug">
            {dish.name}
          </h3>
          <p className="mt-1 text-white/70">
            {dish.priceLabel}
            {dish.outOfStock && " · Sin stock por ahora"}
            <span className="text-white/50"> · {menu.branch}</span>
          </p>
          {dish.description && <p className="mt-3 text-sm leading-relaxed text-white/70">{dish.description}</p>}
          <p className="mt-3 text-xs text-white/50">{PROMO_NOTE}</p>
          <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row">
            <a href={menu.menuUrl} target="_blank" rel="noopener noreferrer" className="btn-primary flex-1 px-6 py-3 text-center">
              Pedir en {menu.branch} →
            </a>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-wa flex-1 justify-center px-6 py-3">
              WhatsApp
            </a>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
