import Featured from "src/components/Featured";
import Hero from "src/components/Hero";
import Location from "src/components/Location";
import SiteHeader from "src/components/SiteHeader";
import MenuShowcase from "src/components/MenuShowcase";
import HomeFranchiseCTA from "src/components/HomeFranchiseCTA";
import StickyCTA from "src/components/StickyCTA";
import Story from "src/components/Story";
import { STEPS } from "src/data/steps";
import { fromPrice, getMenus } from "src/lib/menu";
import { getBranchHours } from "src/lib/branchHours";

// La carta se renueva cada 10 minutos (MENU_REVALIDATE_SECONDS en src/lib/menu.ts)
export const revalidate = 600;

export default async function Page() {
  const [menus, branchHours] = await Promise.all([getMenus(), getBranchHours()]);

  return (
    <main className="relative">
      <SiteHeader />
      <StickyCTA />

      {/* ids viven dentro de cada componente */}
      <Hero />
      <Featured
        dogFrom={fromPrice(menus, /DOG/i)}
        burgerFrom={fromPrice(menus, /BURGER/i)}
      />
      <MenuShowcase menus={menus} />
      <section id="location" className="section"><Location branches={branchHours} /></section>
      <Story title="Nuestra historia" kicker="Nõva Sushi" steps={STEPS} />
      <HomeFranchiseCTA />
    </main>
  );
}
