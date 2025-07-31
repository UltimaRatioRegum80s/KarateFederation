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
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <HeroSection />
      <StatsSection />
      <EventsSection />
      <CalendarSection />
      <AthletesSection />
      <CollapsibleRankings />
      <GovernanceSection />
      <ContactSection />
      <Footer />
    </div>
  );
}
