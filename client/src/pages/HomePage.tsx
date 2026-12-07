import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Hero } from '../components/sections/Hero';
import { Audience } from '../components/sections/Audience';
import { Features } from '../components/sections/Features';
import { HowItWorks } from '../components/sections/HowItWorks';
import { Pricing } from '../components/sections/Pricing';
import { GetBillora } from '../components/sections/GetBillora';
import { Faq } from '../components/sections/Faq';
import '../components/sections/sections.css';

/** The single long scrolling page. Reorder sections here. */
export function HomePage() {
  useDocumentTitle();
  return (
    <>
      <Hero />
      <Audience />
      <Features />
      <HowItWorks />
      <Pricing />
      <GetBillora />
      <Faq />
    </>
  );
}
