import { useEffect } from "react";
import { DemoBreak } from "./DemoBreak";
import { EmergencyCardSpotlight } from "./EmergencyCardSpotlight";
import { FairnessSpotlight } from "./FairnessSpotlight";
import { Faq } from "./Faq";
import { FinalCta } from "./FinalCta";
import { HowItWorks } from "./HowItWorks";
import { PrivacyTrust } from "./PrivacyTrust";
import { ProductTour } from "./ProductTour";
import { SoundFamiliar } from "./SoundFamiliar";
import type { MarketingCta } from "./useMarketingCta";

interface MarketingSectionsProps {
  signedIn: boolean;
  primaryCta: MarketingCta;
}

/** Everything on `/` between the hero and the footer, in a chunk of its own. */
export function MarketingSections({ signedIn, primaryCta }: MarketingSectionsProps) {
  // The browser looks for the hash's section before React has rendered it,
  // so a direct load of /#features has to be scrolled here instead. So does
  // a section link pressed before this chunk arrived.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  }, []);

  return (
    <>
      <SoundFamiliar />

      <ProductTour />

      <DemoBreak signedIn={signedIn} />

      <FairnessSpotlight />

      <EmergencyCardSpotlight />

      <HowItWorks />

      <PrivacyTrust />

      <Faq />

      <FinalCta signedIn={signedIn} primaryCta={primaryCta} />
    </>
  );
}
