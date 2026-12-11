import Image from "next/image";
import BranchPicker from "./BranchPicker";

// Sin animaciones de entrada: la portada se ve completa desde el primer momento.
// Celular: la foto arriba y el texto debajo. Pantallas grandes: la foto de fondo y el texto a la izquierda.
export default function Hero() {
  return (
    <section id="hero" className="relative overflow-hidden bg-black md:min-h-[100svh]">
      <div className="relative h-[40svh] md:absolute md:inset-0 md:h-auto">
        <Image
          src="/hero/sushidog-soho.jpg"
          alt="Sushi Dog de Nõva Sushi: rebozado en panko, con salmón, palta y sésamo"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[50%_66%] md:object-[50%_62%]"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black via-black/20 to-transparent md:bg-linear-to-r md:from-black md:via-black/75 md:to-transparent" />
      </div>

      <div className="relative z-10 mx-auto -mt-14 max-w-6xl px-6 pb-12 md:mt-0 md:flex md:min-h-[100svh] md:items-center md:pb-0">
        <div className="max-w-xl">
          <Image
            src="/hero/logo.png"
            alt="Nõva Sushi"
            width={210}
            height={140}
            priority
            className="w-36 md:w-52"
          />
          <h1 className="mt-4 text-3xl font-bold leading-tight md:mt-6 md:text-5xl">
            Sushi Dog, Sushi Burger y rolls, hechos en el día.
          </h1>
          <p className="mt-3 text-base text-white/80 md:mt-4 md:text-lg">
            Delivery y take away en Nueva Córdoba, Centro y Alta Gracia.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center md:mt-8">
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
