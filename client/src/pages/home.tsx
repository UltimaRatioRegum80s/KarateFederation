import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Settings, Key, Lock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Navigation from '@/components/navigation';
import HeroSection from '@/components/hero-section';
import StatsSection from '@/components/stats-section';
import EventsSection from '@/components/events-section';
import CalendarSection from '@/components/calendar-section';
import AthletesSection from '@/components/athletes-section';
import CollapsibleRankings from '@/components/collapsible-rankings';
import ExecutiveCommitteeSection from '@/components/executive-committee-section';
import OfficialAffiliationsSection from '@/components/official-affiliations-section';
import RegionalStructureSection from '@/components/regional-structure-section';
import ContactSection from '@/components/contact-section';
import Footer from '@/components/footer';
import { SectionWithBackground } from '@/components/SectionWithBackground';

export default function Home() {
  const [globalAdminMode, setGlobalAdminMode] = useState(false);
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [password, setPassword] = useState('');
  const { toast } = useToast();

  const toggleGlobalAdminMode = () => {
    if (globalAdminMode) {
      // Exit admin mode
      setGlobalAdminMode(false);
      toast({ title: "Admin Mode", description: "Exited admin mode" });
    } else {
      // Enter admin mode - require password
      setIsPasswordDialogOpen(true);
    }
  };

  const handlePasswordSubmit = () => {
    if (password === '1234') {
      setGlobalAdminMode(true);
      setIsPasswordDialogOpen(false);
      setPassword('');
      toast({ title: "Admin Mode", description: "Admin mode activated" });
    } else {
      toast({ 
        title: "Access Denied", 
        description: "Incorrect password", 
        variant: "destructive" 
      });
      setPassword('');
    }
  };

  const handlePasswordKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handlePasswordSubmit();
    }
  };



  return (
    <div className="min-h-screen bg-white">
      {/* Global Admin Mode Toggle */}
      <div className="fixed top-20 right-4 z-[60]">
        <Button
          onClick={toggleGlobalAdminMode}
          variant={globalAdminMode ? "default" : "outline"}
          size="sm"
          className={globalAdminMode ? "bg-orange-600 hover:bg-orange-700" : ""}
        >
          {globalAdminMode ? <Settings className="w-4 h-4 mr-2" /> : <Lock className="w-4 h-4 mr-2" />}
          {globalAdminMode ? 'Exit Admin' : 'Admin Mode'}
        </Button>
      </div>

      <Navigation />
      
      {/* Section 1: Hero - Keep original styling */}
      <HeroSection />
      
      {/* Background Section 1 */}
      <SectionWithBackground 
        sectionId="spacer-1" 
        isAdminMode={globalAdminMode}
        className="min-h-[300px] py-8"
      >
        <div></div>
      </SectionWithBackground>
      
      {/* Section 2: Stats - Deep Navy Blue */}
      <StatsSection />
      
      {/* Background Section 2 */}
      <SectionWithBackground 
        sectionId="spacer-2" 
        isAdminMode={globalAdminMode}
        className="min-h-[300px] py-8"
      >
        <div></div>
      </SectionWithBackground>
      
      {/* Section 3: Events - White */}
      <EventsSection isAdminMode={globalAdminMode} />
      
      {/* Background Section 3 */}
      <SectionWithBackground 
        sectionId="spacer-3" 
        isAdminMode={globalAdminMode}
        className="min-h-[300px] py-8"
      >
        <div></div>
      </SectionWithBackground>
      
      {/* Section 4: Calendar - Deep Navy Blue */}
      <CalendarSection isAdminMode={globalAdminMode} />
      
      {/* Background Section 4 */}
      <SectionWithBackground 
        sectionId="spacer-4" 
        isAdminMode={globalAdminMode}
        className="min-h-[300px] py-8"
      >
        <div></div>
      </SectionWithBackground>
      
      {/* Section 5: Athletes - White */}
      <AthletesSection isAdminMode={globalAdminMode} />
      
      {/* Background Section 5 */}
      <SectionWithBackground 
        sectionId="spacer-5" 
        isAdminMode={globalAdminMode}
        className="min-h-[300px] py-8"
      >
        <div></div>
      </SectionWithBackground>
      
      {/* Section 6: Rankings - Deep Navy Blue */}
      <CollapsibleRankings />
      
      {/* Background Section 6 */}
      <SectionWithBackground 
        sectionId="spacer-6" 
        isAdminMode={globalAdminMode}
        className="min-h-[300px] py-8"
      >
        <div></div>
      </SectionWithBackground>
      
      {/* Section 7: Executive Committee - White */}
      <ExecutiveCommitteeSection isAdminMode={globalAdminMode} />
      
      {/* Background Section 7 */}
      <SectionWithBackground 
        sectionId="spacer-7" 
        isAdminMode={globalAdminMode}
        className="min-h-[300px] py-8"
      >
        <div></div>
      </SectionWithBackground>
      
      {/* Section 8: Official Affiliations - Deep Navy Blue */}
      <OfficialAffiliationsSection isAdminMode={globalAdminMode} />
      
      {/* Background Section 8 */}
      <SectionWithBackground 
        sectionId="spacer-8" 
        isAdminMode={globalAdminMode}
        className="min-h-[300px] py-8"
      >
        <div></div>
      </SectionWithBackground>
      
      {/* Section 9: Regional Structure - White */}
      <RegionalStructureSection isAdminMode={globalAdminMode} />
      
      {/* Background Section 9 */}
      <SectionWithBackground 
        sectionId="spacer-9" 
        isAdminMode={globalAdminMode}
        className="min-h-[300px] py-8"
      >
        <div></div>
      </SectionWithBackground>
      
      {/* Section 10: Contact - Deep Navy Blue */}
      <ContactSection />
      
      <Footer />

      {/* Password Dialog for Admin Mode */}
      <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5" />
              Admin Access Required
            </DialogTitle>
            <DialogDescription>
              Enter the admin password to access management features.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="admin-password">Password</Label>
              <Input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={handlePasswordKeyPress}
                placeholder="Enter admin password"
                className="mt-1"
                autoFocus
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsPasswordDialogOpen(false);
                  setPassword('');
                }}
              >
                Cancel
              </Button>
              <Button onClick={handlePasswordSubmit}>
                Enter Admin Mode
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
