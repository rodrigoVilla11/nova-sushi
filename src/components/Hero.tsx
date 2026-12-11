import Image from "next/image";
import BranchPicker from "./BranchPicker";

// Sin animaciones de entrada: la portada se ve completa desde el primer momento.
export default function Hero() {
  return (
    <section id="hero" className="relative min-h-[100svh] overflow-hidden bg-black">
      <Image
        src="/hero/sushidog-soho.jpg"
        alt="Sushi Dog de Nõva Sushi: rebozado en panko, con salmón, palta y sésamo"
        fill
        priority
        sizes="100vw"
        className="object-cover object-[50%_62%]"
      />
      {/* Oscurece donde va el texto: abajo en el celular, a la izquierda en pantallas grandes */}
      <div className="absolute inset-0 bg-linear-to-t from-black via-black/70 to-black/10 md:bg-linear-to-r md:from-black md:via-black/75 md:to-transparent" />

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-end px-6 pb-16 pt-24 md:justify-center md:pb-24">
        <div className="max-w-xl">
          <Image src="/hero/logo.png" alt="Nõva Sushi" width={210} height={140} priority />
          <h1 className="mt-6 text-3xl font-bold leading-tight md:text-5xl">
            Sushi Dog, Sushi Burger y rolls, hechos en el día.
          </h1>
          <p className="mt-4 text-base text-white/80 md:text-lg">
            Delivery y take away en Nueva Córdoba, Centro y Alta Gracia.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <BranchPicker
              action="menu"
              align="start"
              wrapperClassName="block"
              className="btn-primary w-full px-8 py-4 text-base sm:w-auto"
              label="Pedir online"
            />
            <BranchPicker
              action="whatsapp"
              align="start"
              wrapperClassName="block"
              className="btn-outline inline-flex w-full items-center justify-center gap-2 px-7 py-4 text-base sm:w-auto"
              label="WhatsApp"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
