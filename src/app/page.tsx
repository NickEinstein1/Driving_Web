import HeroSection from '@/components/home/HeroSection';
import ServicesSection from '@/components/home/ServicesSection';
import TestimonialSlider from '@/components/home/TestimonialSlider';
import QuickLinksSection from '@/components/home/QuickLinksSection';

export default function Home() {
  return (
    <div className="min-h-screen">
      <HeroSection />
      <ServicesSection />
      <TestimonialSlider />
      <QuickLinksSection />
    </div>
  );
}
