"use client";
import { useState, useEffect, useId, useRef } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { BRANCHES, branchAddress, type Branch } from "src/lib/config";

const WA_MSG = "¡Hola! Vengo de la web de Nõva Sushi 🍣 Quiero hacer un pedido. ¿Me pueden ayudar?";

function WaIcon({ size = 18 }: { size?: number }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
      <path d="M16.004 2.003c-7.74 0-14 6.262-14 14 0 2.465.648 4.87 1.884 6.992l-1.996 7.324 7.512-1.968c2.057 1.122 4.375 1.711 6.738 1.711h.002c7.74 0 14-6.262 14-14s-6.26-14.059-14-14.059zM16.002 26.941c-2.07 0-4.084-.555-5.844-1.605l-.418-.246-4.457 1.168 1.184-4.34-.273-.445c-1.168-1.902-1.785-4.09-1.785-6.34 0-6.605 5.383-11.984 12-11.984 3.199 0 6.207 1.246 8.469 3.504 2.266 2.27 3.516 5.277 3.516 8.48-.001 6.615-5.384 12.008-12.392 12.008zM22.602 19.441c-.336-.168-1.992-.984-2.301-1.098-.309-.113-.535-.168-.762.168s-.871 1.098-1.07 1.328c-.197.223-.395.252-.73.084-.336-.168-1.418-.523-2.699-1.672-1-.891-1.672-1.992-1.871-2.328-.197-.336-.021-.516.148-.684.152-.152.336-.395.504-.59.168-.197.223-.336.336-.559.113-.223.057-.418-.029-.59-.084-.168-.762-1.84-1.043-2.523-.275-.66-.555-.57-.762-.582-.195-.012-.418-.014-.641-.014s-.59.084-.898.418c-.309.336-1.18 1.152-1.18 2.812s1.207 3.266 1.375 3.492c.168.223 2.367 3.613 5.73 5.059.801.344 1.426.551 1.914.703.805.256 1.539.219 2.121.133.648-.098 1.992-.812 2.273-1.598.281-.785.281-1.457.197-1.598-.084-.141-.309-.223-.645-.391z" />
    </svg>
  );
}

/**
 * Botón que pregunta la sucursal y abre su carta ("menu") o su WhatsApp ("whatsapp").
 */
export default function BranchPicker({
  action,
  label,
  className,
  wrapperClassName = "inline-block",
  align = "center",
  placement = "top",
  message = WA_MSG,
  iconSize = 18,
  style,
}: {
  action: "menu" | "whatsapp";
  label: string;
  className?: string;
  wrapperClassName?: string;
  /** "start" o "end" cuando el botón está pegado a un borde, para que la lista no se salga. */
  align?: "center" | "start" | "end";
  /** "bottom" cuando el botón está arriba de todo (barra de arriba). */
  placement?: "top" | "bottom";
  /** Mensaje precargado; solo para WhatsApp. */
  message?: string;
  iconSize?: number;
  style?: React.CSSProperties;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const isWa = action === "whatsapp";

  // Abrir una lista cierra las otras (por ejemplo, WhatsApp y Pedir online en la barra de arriba).
  useEffect(() => {
    const onOther = (e: Event) => {
      if ((e as CustomEvent<string>).detail !== listId) setOpen(false);
    };
    window.addEventListener("branchpicker:open", onOther);
    return () => window.removeEventListener("branchpicker:open", onOther);
  }, [listId]);

  useEffect(() => {
    if (!open) return;
    window.dispatchEvent(new CustomEvent("branchpicker:open", { detail: listId }));
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      // En captura y sin propagar: dentro del detalle de un plato, el primer
      // Escape cierra esta lista y no el detalle.
      e.stopPropagation();
      setOpen(false);
      buttonRef.current?.focus();
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open, listId]);

  const hrefFor = (b: Branch) =>
    isWa
      ? `https://wa.me/${b.whatsapp}?text=${encodeURIComponent(message)}`
      : b.menuUrl;

  return (
    <div ref={ref} className={`relative ${wrapperClassName}`}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`${label} — elegí sucursal`}
        className={className}
        style={style}
      >
        {isWa && <WaIcon size={iconSize} />}
        {label}
      </button>

      {/* Lista — se ve encima (o debajo, con placement="bottom") del botón; va después en el DOM para que Tab entre en ella */}
      <MotionConfig reducedMotion="user">
        <AnimatePresence>
          {open && (
            <motion.div
              id={listId}
              initial={{ opacity: 0, y: placement === "top" ? 6 : -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: placement === "top" ? 6 : -6, scale: 0.97 }}
              transition={{ duration: 0.16 }}
              className={`absolute ${placement === "top" ? "bottom-full mb-2" : "top-full mt-2"} w-64 rounded-2xl bg-neutral-900 ring-1 ring-white/15 shadow-2xl overflow-hidden z-10 text-left ${
                align === "start" ? "left-0" : align === "end" ? "right-0" : "left-1/2 -translate-x-1/2"
              }`}
            >
              <p className="px-4 pt-3 pb-1 text-xs text-white/50 tracking-wider">
                {isWa ? "¿A qué sucursal querés escribir?" : "¿En qué sucursal querés pedir?"}
              </p>
              {BRANCHES.map((b) => (
                <a
                  key={b.name}
                  href={hrefFor(b)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-white/5 transition border-t border-white/10 focus-visible:outline-none focus-visible:bg-white/10"
                >
                  <span>
                    <span className="block font-medium text-sm text-white">{b.name}</span>
                    <span className="block text-xs text-white/50">{branchAddress(b)}</span>
                  </span>
                  <span className={`shrink-0 ${isWa ? "text-[#25D366]" : "text-white/70"}`}>
                    {isWa ? <WaIcon size={18} /> : <span aria-hidden="true">→</span>}
                  </span>
                </a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </MotionConfig>
    </div>
  );
}
