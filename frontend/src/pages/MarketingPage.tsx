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
import { HOME_DESCRIPTION } from "../components/marketing/marketingMeta";
import { softwareApplicationJsonLd } from "../components/marketing/structuredData";
import { useMarketingCta } from "../components/marketing/useMarketingCta";
import { useDocumentMeta } from "../hooks/useDocumentMeta";

export function MarketingPage() {
  const { signedIn, primaryCta } = useMarketingCta();

  // No title, so arriving here from another page resets the tab to plain
  // "Caretree" instead of keeping that page's own. The description is the
  // hero subhead, the same as index.html's static one.
  useDocumentMeta({ description: HOME_DESCRIPTION });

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

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: softwareApplicationJsonLd() }} />
    </MarketingLayout>
  );
}
