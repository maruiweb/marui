import { Header } from "@/components/Header";
import { SiteShell } from "@/components/SiteShell";
import { Crosshair } from "@/components/hud/Crosshair";
import { About } from "@/components/sections/About";
import { Footer } from "@/components/sections/Footer";
import { Gear } from "@/components/sections/Gear";
import { Hero } from "@/components/sections/Hero";
import { Store } from "@/components/sections/Store";
import { Products } from "@/components/sections/Products";
import { Quiz } from "@/components/sections/Quiz";
import { Technology } from "@/components/sections/Technology";
import { Training } from "@/components/sections/Training";

export default function HomePage() {
  return (
    <SiteShell>
      <Crosshair />
      <Header />
      <main id="obsah" className="relative z-10">
        <Hero />
        <About />
        <Products />
        <Technology />
        <Quiz />
        <Training />
        <Gear />
        <Store />
      </main>
      <Footer />
    </SiteShell>
  );
}
