import Image from "next/image";
import Link from "next/link";
import { CONTACT, branchAddress } from "src/lib/config";
import type { BranchHours } from "src/lib/branchHours";
import { formatShiftList } from "src/lib/hours";

const linkClass = "hover:text-white transition";

export default function Footer({ branches }: { branches: BranchHours[] }) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-black border-t border-white/10 pt-14 pb-28 md:pb-10">
      <div className="mx-auto grid max-w-6xl px-6 grid-cols-1 gap-10 text-sm text-white/60 sm:grid-cols-2 lg:grid-cols-4">
        {/* Marca */}
        <div className="space-y-4">
          <Image src="/hero/logo.png" alt="Nõva Sushi" width={120} height={61} className="h-12 w-auto" />
          <p className="max-w-xs">Sushi Dog, Sushi Burger y rolls. Delivery y take away en Córdoba y Alta Gracia.</p>
          <div className="space-y-1.5">
            <a href={CONTACT.instagramUrl} target="_blank" rel="noopener noreferrer" className={`${linkClass} block`}>
              Instagram {CONTACT.instagramHandle}
            </a>
            <a href={`mailto:${CONTACT.email}`} className={`${linkClass} block`}>
              {CONTACT.email}
            </a>
          </div>
        </div>

        {/* Sucursales */}
        {branches.map(({ branch: b, hours }) => (
          <div key={b.name} className="space-y-2">
            <p className="text-base font-semibold text-white">{b.name}</p>
            <a href={b.mapsUrl} target="_blank" rel="noopener noreferrer" className={`${linkClass} block`}>
              {branchAddress(b)}
            </a>
            <a href={`https://wa.me/${b.whatsapp}`} target="_blank" rel="noopener noreferrer" className={`${linkClass} block`}>
              WhatsApp {b.phone}
            </a>
            <dl className="pt-1">
              {hours.map((h) => (
                <div key={h.label} className="mt-0.5">
                  <dt className="inline">{h.label}: </dt>
                  <dd className="inline">{formatShiftList(h.shifts)}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>

      <div className="mx-auto mt-12 max-w-6xl px-6">
      <div className="flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-white/50 md:flex-row md:items-center md:justify-between">
        <nav aria-label="Navegación del sitio">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li><Link href="/#menu" className={linkClass}>Carta</Link></li>
            <li><Link href="/#location" className={linkClass}>Locales</Link></li>
            <li><Link href="/#story" className={linkClass}>Historia</Link></li>
            <li><Link href="/franquicias" className={linkClass}>Franquicias</Link></li>
          </ul>
        </nav>
        <p>© {year} Nõva Sushi</p>
      </div>
      </div>
    </footer>
  );
}
