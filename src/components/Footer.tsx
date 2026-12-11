import Link from "next/link";
import { BRANCHES, CONTACT, branchAddress, formatShifts } from "src/lib/config";

const linkClass = "hover:text-white transition";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-black border-t border-white/10 pt-10 pb-28 md:pb-10 px-6">
      <div className="mx-auto max-w-6xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 text-sm text-white/60">
        {/* Sucursales */}
        {BRANCHES.map((b) => (
          <div key={b.name} className="space-y-2">
            <p className="font-semibold text-white text-base tracking-wide">
              Nõva Sushi {b.name}
            </p>
            <a
              href={b.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${linkClass} block`}
            >
              {branchAddress(b)}
            </a>
            <a
              href={`https://wa.me/${b.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`${linkClass} block`}
            >
              WhatsApp {b.phone}
            </a>
            <dl>
              {b.hours.map((h) => (
                <div key={h.label} className="mt-1">
                  <dt className="inline">{h.label}: </dt>
                  <dd className="inline">{formatShifts(h)}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}

        {/* Links */}
        <nav aria-label="Navegación del sitio">
          <ul className="space-y-2">
            <li><Link href="/#menu" className={linkClass}>Carta</Link></li>
            <li><Link href="/#story" className={linkClass}>Nuestra historia</Link></li>
            <li><Link href="/#location" className={linkClass}>Ubicación</Link></li>
            <li><Link href="/franquicias" className={linkClass}>Franquicias</Link></li>
          </ul>
        </nav>

        {/* Contacto */}
        <div className="space-y-2">
          <p className="font-medium text-white/80">Contacto</p>
          <a
            href={CONTACT.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${linkClass} block`}
          >
            Instagram {CONTACT.instagramHandle}
          </a>
          <a href={`mailto:${CONTACT.email}`} className={`${linkClass} block`}>
            {CONTACT.email}
          </a>
        </div>
      </div>

      <p className="mt-8 text-center text-white/40 text-sm">
        © {year} Nõva Sushi. Todos los derechos reservados.
      </p>
    </footer>
  );
}
