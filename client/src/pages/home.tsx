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
import SectionSpacer from '@/components/section-spacer';

export default function Home() {
  const [globalAdminMode, setGlobalAdminMode] = useState(false);
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [backgroundImages, setBackgroundImages] = useState<{[key: string]: string}>({});
  const [developmentProgramsBackground, setDevelopmentProgramsBackground] = useState<string>('');
  const [eventsBackground, setEventsBackground] = useState<string>('');
  const [executiveCommitteeBackground, setExecutiveCommitteeBackground] = useState<string>('');
  const [regionalStructureBackground, setRegionalStructureBackground] = useState<string>('');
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

  const handleBackgroundImageUpload = (sectionId: string, imageFile: File) => {
    // Create object URL for immediate preview
    const imageUrl = URL.createObjectURL(imageFile);
    setBackgroundImages(prev => ({
      ...prev,
      [sectionId]: imageUrl
    }));
  };

  const handleDevelopmentProgramsBackgroundUpload = (imageFile: File) => {
    if (imageFile.name === '') {
      setDevelopmentProgramsBackground('');
    } else {
      const imageUrl = URL.createObjectURL(imageFile);
      setDevelopmentProgramsBackground(imageUrl);
    }
  };

  const handleEventsBackgroundUpload = (imageFile: File) => {
    if (imageFile.name === '') {
      setEventsBackground('');
    } else {
      const imageUrl = URL.createObjectURL(imageFile);
      setEventsBackground(imageUrl);
    }
  };

  const handleExecutiveCommitteeBackgroundUpload = (imageFile: File) => {
    if (imageFile.name === '') {
      setExecutiveCommitteeBackground('');
    } else {
      const imageUrl = URL.createObjectURL(imageFile);
      setExecutiveCommitteeBackground(imageUrl);
    }
  };

  const handleRegionalStructureBackgroundUpload = (imageFile: File) => {
    if (imageFile.name === '') {
      setRegionalStructureBackground('');
    } else {
      const imageUrl = URL.createObjectURL(imageFile);
      setRegionalStructureBackground(imageUrl);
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
      
      {/* Spacer 1 */}
      <SectionSpacer 
        sectionId="spacer-1" 
        backgroundImage={backgroundImages['spacer-1']} 
        isAdminMode={globalAdminMode}
        onBackgroundImageUpload={handleBackgroundImageUpload}
      />
      
      {/* Section 2: Stats - Deep Navy Blue */}
      <StatsSection />
      
      {/* Spacer 2 */}
      <SectionSpacer 
        sectionId="spacer-2" 
        backgroundImage={backgroundImages['spacer-2']} 
        isAdminMode={globalAdminMode}
        onBackgroundImageUpload={handleBackgroundImageUpload}
      />
      
      {/* Section 3: Events - White */}
      <EventsSection 
        isAdminMode={globalAdminMode} 
        backgroundImage={eventsBackground}
        onBackgroundImageUpload={handleEventsBackgroundUpload}
      />
      
      {/* Spacer 3 */}
      <SectionSpacer 
        sectionId="spacer-3" 
        backgroundImage={backgroundImages['spacer-3']} 
        isAdminMode={globalAdminMode}
        onBackgroundImageUpload={handleBackgroundImageUpload}
      />
      
      {/* Section 4: Calendar - Deep Navy Blue */}
      <CalendarSection isAdminMode={globalAdminMode} />
      
      {/* Spacer 4 */}
      <SectionSpacer 
        sectionId="spacer-4" 
        backgroundImage={backgroundImages['spacer-4']} 
        isAdminMode={globalAdminMode}
        onBackgroundImageUpload={handleBackgroundImageUpload}
      />
      
      {/* Section 5: Athletes - White */}
      <AthletesSection 
        isAdminMode={globalAdminMode} 
        backgroundImage={developmentProgramsBackground}
        onBackgroundImageUpload={handleDevelopmentProgramsBackgroundUpload}
      />
      
      {/* Spacer 5 */}
      <SectionSpacer 
        sectionId="spacer-5" 
        backgroundImage={backgroundImages['spacer-5']} 
        isAdminMode={globalAdminMode}
        onBackgroundImageUpload={handleBackgroundImageUpload}
      />
      
      {/* Section 6: Rankings - Deep Navy Blue */}
      <CollapsibleRankings />
      
      {/* Spacer 6 */}
      <SectionSpacer 
        sectionId="spacer-6" 
        backgroundImage={backgroundImages['spacer-6']} 
        isAdminMode={globalAdminMode}
        onBackgroundImageUpload={handleBackgroundImageUpload}
      />
      
      {/* Section 7: Executive Committee - White */}
      <ExecutiveCommitteeSection 
        isAdminMode={globalAdminMode} 
        backgroundImage={executiveCommitteeBackground}
        onBackgroundImageUpload={handleExecutiveCommitteeBackgroundUpload}
      />
      
      {/* Spacer 7 */}
      <SectionSpacer 
        sectionId="spacer-7" 
        backgroundImage={backgroundImages['spacer-7']} 
        isAdminMode={globalAdminMode}
        onBackgroundImageUpload={handleBackgroundImageUpload}
      />
      
      {/* Section 8: Official Affiliations - Deep Navy Blue */}
      <OfficialAffiliationsSection isAdminMode={globalAdminMode} />
      
      {/* Spacer 8 */}
      <SectionSpacer 
        sectionId="spacer-8" 
        backgroundImage={backgroundImages['spacer-8']} 
        isAdminMode={globalAdminMode}
        onBackgroundImageUpload={handleBackgroundImageUpload}
      />
      
      {/* Section 9: Regional Structure - White */}
      <RegionalStructureSection 
        isAdminMode={globalAdminMode} 
        backgroundImage={regionalStructureBackground}
        onBackgroundImageUpload={handleRegionalStructureBackgroundUpload}
      />
      
      {/* Spacer 9 */}
      <SectionSpacer 
        sectionId="spacer-9" 
        backgroundImage={backgroundImages['spacer-9']} 
        isAdminMode={globalAdminMode}
        onBackgroundImageUpload={handleBackgroundImageUpload}
      />
      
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
