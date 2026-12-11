import DotsNav from "src/components/DotsNav";
import Featured from "src/components/Featured";
import Hero from "src/components/Hero";
import Location from "src/components/Location";
import MenuShowcase from "src/components/MenuShowcase";
import HomeFranchiseCTA from "src/components/HomeFranchiseCTA";
import StickyCTA from "src/components/StickyCTA";
import Story from "src/components/Story";
import { STEPS } from "src/data/steps";
import { fromPrice, getMenus } from "src/lib/menu";

// La carta se renueva cada 10 minutos (MENU_REVALIDATE_SECONDS en src/lib/menu.ts)
export const revalidate = 600;

export default async function Page() {
  const menus = await getMenus();

  return (
    <main className="relative">
      <DotsNav ids={["hero", "destacados", "menu", "location", "story", "franquicias"]} />
      <StickyCTA />

      {/* ids viven dentro de cada componente */}
      <Hero />
      <Featured
        dogFrom={fromPrice(menus, /DOG/i)}
        burgerFrom={fromPrice(menus, /BURGER/i)}
      />
      <MenuShowcase menus={menus} />
      <section id="location" className="section"><Location /></section>
      <Story title="Nuestra historia" kicker="Nõva Sushi" steps={STEPS} />
      <HomeFranchiseCTA />
    </main>
  );
}
