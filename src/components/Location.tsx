import { BRANCHES, branchAddress, formatShifts } from "src/lib/config";

export default function Location() {
  return (
    <section
      id="ubicacion"
      className="relative py-20 md:py-28 bg-black bg-no-repeat bg-cover bg-center"
      style={{ backgroundImage: "url('/hero/fondo3.webp')" }}
    >
      {/* Velo para que los peces del fondo no compitan con el texto */}
      <div aria-hidden="true" className="absolute inset-0 bg-black/60" />
      <div className="relative mx-auto max-w-6xl px-6">
        <div className="mb-10 max-w-2xl">
          <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs tracking-wider">
            Locales
          </span>
          <h2 className="mt-3 text-3xl md:text-4xl font-semibold">Tres locales para pedir o retirar</h2>
          <p className="mt-2 text-white/70">
            Delivery y take away en Nueva Córdoba, Centro y Alta Gracia.
          </p>
        </div>

        <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {BRANCHES.map((b) => (
            <li
              key={b.name}
              className="flex flex-col overflow-hidden rounded-2xl bg-neutral-950 ring-1 ring-white/10"
            >
              <iframe
                title={`Mapa de Nõva Sushi ${b.name}`}
                src={b.mapsEmbed}
                className="hidden aspect-[4/3] w-full bg-neutral-900 md:block"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="flex flex-1 flex-col gap-3 p-5">
                <div>
                  <h3 className="text-lg font-semibold">{b.name}</h3>
                  <p className="text-sm text-white/70">{branchAddress(b)}</p>
                  <a
                    href={`https://wa.me/${b.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-white/70 hover:text-white transition"
                  >
                    WhatsApp {b.phone}
                  </a>
                </div>
                <dl className="text-sm text-white/70">
                  {b.hours.map((h) => (
                    <div key={h.label} className="flex flex-wrap justify-between gap-x-2 py-0.5">
                      <dt>{h.label}</dt>
                      <dd className="ml-auto text-white/85">{formatShifts(h)}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                  <a
                    href={b.menuUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Ver la carta de ${b.name}`}
                    className="btn-primary px-4 py-2 text-sm"
                  >
                    Ver la carta →
                  </a>
                  <a
                    href={b.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Cómo llegar a ${b.name}`}
                    className="btn-outline px-4 py-2 text-sm"
                  >
                    Cómo llegar
                  </a>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
