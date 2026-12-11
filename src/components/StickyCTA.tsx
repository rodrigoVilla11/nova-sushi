"use client";
import { useEffect, useState } from "react";
import BranchPicker from "./BranchPicker";

/**
 * Aparece al pasar la portada.
 * Celular: barra fija abajo con "Pedir online" y "WhatsApp" (el pie deja espacio para que no tape nada).
 * Pantallas grandes: solo el botón de WhatsApp, en la esquina.
 */
export default function StickyCTA() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero) return setShow(true);
    const obs = new IntersectionObserver(([e]) => setShow(!e.isIntersecting), { threshold: 0.15 });
    obs.observe(hero);
    return () => obs.disconnect();
  }, []);

  const hidden = show ? "" : "invisible translate-y-full opacity-0";

  return (
    <>
      <div
        className={`fixed inset-x-0 bottom-0 z-40 flex gap-3 border-t border-white/10 bg-black/90 px-4 pt-3 backdrop-blur pb-[max(0.75rem,env(safe-area-inset-bottom))] transition duration-300 motion-reduce:transition-none md:hidden ${hidden}`}
      >
        <BranchPicker
          action="menu"
          align="start"
          wrapperClassName="flex-1"
          className="btn-primary w-full px-4 py-3 text-sm"
          label="Pedir online"
        />
        <BranchPicker
          action="whatsapp"
          align="end"
          wrapperClassName="flex-1"
          className="btn-wa w-full justify-center px-4 py-3 text-sm"
          label="WhatsApp"
        />
      </div>
      <div className={`fixed bottom-6 right-6 z-40 hidden transition duration-300 motion-reduce:transition-none md:block ${hidden}`}>
        <BranchPicker
          action="whatsapp"
          align="end"
          className="btn-wa px-5 py-3 shadow-xl"
          label="WhatsApp"
          iconSize={20}
        />
      </div>
    </>
  );
}
