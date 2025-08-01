import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Settings, Key } from 'lucide-react';
import Navigation from '@/components/navigation';
import HeroSection from '@/components/hero-section';
import StatsSection from '@/components/stats-section';
import EventsSection from '@/components/events-section';
import CalendarSection from '@/components/calendar-section';
import AthletesSection from '@/components/athletes-section';
import CollapsibleRankings from '@/components/collapsible-rankings';
import GovernanceSection from '@/components/governance-section';
import ContactSection from '@/components/contact-section';
import Footer from '@/components/footer';

export default function Home() {
  const [globalAdminMode, setGlobalAdminMode] = useState(false);

  const toggleGlobalAdminMode = () => {
    setGlobalAdminMode(!globalAdminMode);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Global Admin Mode Toggle */}
      <div className="fixed top-20 right-4 z-[60]">
        <Button
          onClick={toggleGlobalAdminMode}
          variant={globalAdminMode ? "default" : "outline"}
          size="sm"
          className={globalAdminMode ? "bg-orange-600 hover:bg-orange-700" : ""}
        >
          {globalAdminMode ? <Settings className="w-4 h-4 mr-2" /> : <Key className="w-4 h-4 mr-2" />}
          {globalAdminMode ? 'Exit Admin' : 'Admin Mode'}
        </Button>
      </div>

      <Navigation />
      <HeroSection />
      <StatsSection />
      <EventsSection isAdminMode={globalAdminMode} />
      <CalendarSection isAdminMode={globalAdminMode} />
      <AthletesSection isAdminMode={globalAdminMode} />
      <CollapsibleRankings />
      <GovernanceSection />
      <ContactSection />
      <Footer />
    </div>
  );
}
