import { Hero, ShopByRoom, SmartHomeBanner, Trending, WhyTechverse } from "@/components/desktop/HomeSections";
import { DesktopShell } from "@/components/desktop/Shell";

export default function HomePage() {
  return (
    <DesktopShell>
      <Hero />
      <ShopByRoom />
      <Trending />
      <SmartHomeBanner />
      <WhyTechverse />
    </DesktopShell>
  );
}
