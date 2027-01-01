import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { IntroLoader } from '@/components/ui/IntroLoader';
import { Hero } from '@/components/sections/Hero';
import { Services } from '@/components/sections/Services';
import { About } from '@/components/sections/About';
import { HowItWorks } from '@/components/sections/HowItWorks';
import { Testimonials } from '@/components/sections/Testimonials';
import { Contact } from '@/components/sections/Contact';
import './landing.css';

export default function HomePage() {
  return (
    <div className="lp">
      <IntroLoader />
      <Header />
      <main>
        <Hero />
        <Services />
        <About />
        <HowItWorks />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
