"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import BranchPicker from "./BranchPicker";

const LINKS = [
  { href: "/#menu", label: "Carta" },
  { href: "/#location", label: "Locales" },
  { href: "/#story", label: "Historia" },
  { href: "/franquicias", label: "Franquicias" },
];

// Barra de arriba, solo desde 768 px: en el celular manda la barra de abajo (StickyCTA).
export default function SiteHeader() {
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 hidden md:block transition-colors duration-300 motion-reduce:transition-none ${
        solid ? "bg-black/85 backdrop-blur border-b border-white/10" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link
          href="/"
          aria-label="Nõva Sushi, inicio"
          className={`shrink-0 transition-opacity duration-300 motion-reduce:transition-none ${solid ? "opacity-100" : "pointer-events-none opacity-0"}`}
          tabIndex={solid ? 0 : -1}
        >
          <Image src="/hero/logo.png" alt="" width={96} height={48} className="h-9 w-auto" priority />
        </Link>
        <nav aria-label="Secciones" className="flex items-center gap-7 text-sm text-white/75">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-white transition">
              {l.label}
            </Link>
          ))}
          <BranchPicker
            action="whatsapp"
            align="end"
            placement="bottom"
            className="btn-outline inline-flex items-center gap-2 px-4 py-2 text-sm"
            iconSize={16}
            label="WhatsApp"
          />
          <BranchPicker action="menu" align="end" placement="bottom" className="btn-primary px-5 py-2 text-sm" label="Pedir online" />
        </nav>
      </div>
    </header>
  );
}
