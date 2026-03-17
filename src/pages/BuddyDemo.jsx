import React, { useState, useRef } from 'react';
import BuddyNav from '@/components/buddy/BuddyNav';
import BuddyHero from '@/components/buddy/BuddyHero';
import BuddyFeatures from '@/components/buddy/BuddyFeatures';
import BuddyDemoSection from '@/components/buddy/BuddyDemoSection';
import BuddyCTA from '@/components/buddy/BuddyCTA';

export default function BuddyDemo() {
  const [lang, setLang] = useState('es');
  const demoRef = useRef(null);

  const scrollToDemo = () => {
    demoRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white">
      <BuddyNav lang={lang} setLang={setLang} onDemoClick={scrollToDemo} />
      <BuddyHero lang={lang} onDemoClick={scrollToDemo} />
      <BuddyFeatures lang={lang} />
      <div ref={demoRef}>
        <BuddyDemoSection lang={lang} />
      </div>
      <BuddyCTA lang={lang} />
    </div>
  );
}