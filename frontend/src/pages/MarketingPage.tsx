import { useEffect } from "react";
import { DemoBreak } from "../components/marketing/DemoBreak";
import { EmergencyCardSpotlight } from "../components/marketing/EmergencyCardSpotlight";
import { Faq } from "../components/marketing/Faq";
import { FairnessSpotlight } from "../components/marketing/FairnessSpotlight";
import { FinalCta } from "../components/marketing/FinalCta";
import { HowItWorks } from "../components/marketing/HowItWorks";
import { MarketingHero } from "../components/marketing/MarketingHero";
import { MarketingLayout } from "../components/marketing/MarketingLayout";
import { PrivacyTrust } from "../components/marketing/PrivacyTrust";
import { ProductTour } from "../components/marketing/ProductTour";
import { SoundFamiliar } from "../components/marketing/SoundFamiliar";
import { useMarketingCta } from "../components/marketing/useMarketingCta";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

export function MarketingPage() {
  const { signedIn, primaryCta } = useMarketingCta();

  // No title, so arriving here from another page resets the tab instead of
  // keeping that page's own.
  useDocumentTitle();

  // The browser looks for the hash's section before React has rendered it,
  // so a direct load of /#features has to be scrolled here instead.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  }, []);

  return (
    <MarketingLayout>
      <MarketingHero signedIn={signedIn} primaryCta={primaryCta} />

      <SoundFamiliar />

      <ProductTour />

      <DemoBreak signedIn={signedIn} />

      <FairnessSpotlight />

      <EmergencyCardSpotlight />

      <HowItWorks />

      <PrivacyTrust />

      <Faq />

      <FinalCta signedIn={signedIn} primaryCta={primaryCta} />
    </MarketingLayout>
  );
}
