import Image from "next/image";
import BranchPicker from "./BranchPicker";

const ITEMS = [
  {
    name: "Sushi Dog",
    text: "El sushi en formato pancho. Mirá todas las versiones en la carta.",
    img: "/hero/sushidog-la.jpg",
    alt: "Sushi Dog servido sobre una bandeja negra",
  },
  {
    name: "Sushi Burger",
    text: "El sushi en formato hamburguesa, de 500 gramos.",
    img: "/hero/furai-smash.jpg",
    alt: "Sushi Burger Furai Smash cortada al medio",
  },
] as const;

export default function Featured({
  dogFrom,
  burgerFrom,
}: {
  dogFrom: string | null;
  burgerFrom: string | null;
}) {
  const prices = [dogFrom, burgerFrom];
  return (
    <section id="destacados" className="bg-black py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <span className="mb-3 inline-block rounded-full bg-white/10 px-3 py-1 text-xs tracking-wider">
          Lo que nos hizo conocidos
        </span>
        <h2 className="text-3xl font-bold leading-tight md:text-4xl">Los dos que tenés que probar</h2>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {ITEMS.map((it, i) => (
            <article key={it.name} className="overflow-hidden rounded-2xl bg-white/5 ring-1 ring-white/10">
              <div className="relative aspect-[4/3]">
                <Image
                  src={it.img}
                  alt={it.alt}
                  fill
                  sizes="(min-width: 768px) 560px, 100vw"
                  className="object-cover object-[50%_65%]"
                />
              </div>
              <div className="p-5 md:p-6">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-xl font-semibold">{it.name}</h3>
                  {prices[i] && (
                    <p className="text-right text-sm text-white/70">
                      desde <span className="font-semibold text-white">{prices[i]}</span>
                      <span className="block text-xs text-white/50">de lista</span>
                    </p>
                  )}
                </div>
                <p className="mt-2 text-white/70">{it.text}</p>
                <BranchPicker
                  action="menu"
                  align="start"
                  wrapperClassName="mt-5 block w-fit"
                  className="btn-primary px-6 py-2.5 text-sm"
                  label={`Pedir ${it.name} →`}
                />
              </div>
            </article>
          ))}
        </div>
        <p className="mt-4 text-sm text-white/70">
          Según el medio de pago puede haber promos que bajan el precio: las ves en la carta al pedir.
        </p>
      </div>
    </section>
  );
}
