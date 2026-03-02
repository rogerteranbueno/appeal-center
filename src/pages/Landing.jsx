import React from 'react';
import LandingNav from '@/components/landing/LandingNav';
import HeroSection from '@/components/landing/HeroSection';
import ServiciosSection from '@/components/landing/ServiciosSection';
import ComoFuncionaSection from '@/components/landing/ComoFuncionaSection';
import CalculadoraSection from '@/components/landing/CalculadoraSection';
import TestimoniosSection from '@/components/landing/TestimoniosSection';
import CotizacionSection from '@/components/landing/CotizacionSection';
import AsesoresSection from '@/components/landing/AsesoresSection';
import NosotrosSection from '@/components/landing/NosotrosSection';
import LandingFooter from '@/components/landing/LandingFooter';
import WhatsAppButton from '@/components/landing/WhatsAppButton';
import { createPageUrl } from '@/utils';

export default function Landing() {
  const handleNavigate = (dest) => {
    if (dest === 'sistema') {
      window.location.href = createPageUrl('Dashboard');
    }
  };

  return (
    <div className="font-sans">
      <LandingNav onNavigate={handleNavigate} />
      <HeroSection />
      <ServiciosSection />
      <ComoFuncionaSection />
      <CalculadoraSection />
      <TestimoniosSection />
      <CotizacionSection />
      <AsesoresSection />
      <NosotrosSection />
      <LandingFooter onNavigate={handleNavigate} />
      <WhatsAppButton />
    </div>
  );
}