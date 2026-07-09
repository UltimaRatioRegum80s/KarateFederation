import { verifyAdminPassword, clearAdminSession } from "@/lib/admin-auth";
import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Settings, Key, Lock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { SectionBackground } from '@shared/schema';
import Navigation from '@/components/navigation';
import HeroSection from '@/components/hero-section';

import EventsSection from '@/components/events-section';
import CalendarSection from '@/components/calendar-section';
import AthletesSection from '@/components/athletes-section';

import ExecutiveCommitteeSection from '@/components/executive-committee-section';
import OfficialAffiliationsSection from '@/components/official-affiliations-section';
import RegionalStructureSection from '@/components/regional-structure-section';
import ContactSection from '@/components/contact-section';
import Footer from '@/components/footer';
import SectionSpacer from '@/components/section-spacer';
import { lazy, Suspense } from 'react';
// Admin-only components are code-split so public visitors never download them
const AdminAthletes = lazy(() => import('@/components/admin-athletes'));
const AdminAthleteDatabase = lazy(() => import('@/components/admin-athlete-database'));
const AdminContactInbox = lazy(() => import('@/components/admin-contact-inbox'));
const AdminStyleAdmins = lazy(() => import('@/components/admin-style-admins'));

export default function Home() {
  const [globalAdminMode, setGlobalAdminMode] = useState(false);
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [backgroundImages, setBackgroundImages] = useState<{[key: string]: string}>({});
  const [lockedSection, setLockedSection] = useState<string | null>(null);
  const { toast } = useToast();

  const handleSectionLock = (sectionId: string) => {
    setLockedSection(prev => prev === sectionId ? null : sectionId);
  };

  // Fetch background images from database
  const backgroundSections = ['spacer-1', 'spacer-2', 'spacer-3', 'spacer-4', 'spacer-5', 'spacer-6', 'spacer-7', 'spacer-8', 'events', 'athletes', 'executive-committee', 'regional-structure'];
  
  const backgroundQueries = backgroundSections.map(sectionId => 
    useQuery<SectionBackground>({
      queryKey: [`/api/section-backgrounds/${sectionId}`],
      retry: false,
    })
  );

  // Update backgroundImages state when queries complete
  useEffect(() => {
    const newBackgroundImages: {[key: string]: string} = {};
    backgroundSections.forEach((sectionId, index) => {
      const queryData = backgroundQueries[index].data;
      if (queryData?.backgroundImageUrl) {
        newBackgroundImages[sectionId] = queryData.backgroundImageUrl;
      }
    });
    setBackgroundImages(newBackgroundImages);
  }, [backgroundQueries.map(q => q.data)]);

  const toggleGlobalAdminMode = () => {
    if (globalAdminMode) {
      // Exit admin mode
      clearAdminSession();
      setGlobalAdminMode(false);
      toast({ title: "Admin Mode", description: "Exited admin mode" });
    } else {
      // Enter admin mode - require password
      setIsPasswordDialogOpen(true);
    }
  };

  const handlePasswordSubmit = async () => {
    const ok = await verifyAdminPassword(password);
    if (ok) {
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

  const handleBackgroundImageUpload = async (sectionId: string, imageFile: File) => {
    try {
      // Handle empty file as removal
      if (imageFile.size === 0 || imageFile.name === '') {
        await fetch(`/api/section-backgrounds/${sectionId}`, {
          method: 'DELETE'
        });
        setBackgroundImages(prev => {
          const newImages = {...prev};
          delete newImages[sectionId];
          return newImages;
        });
        return;
      }

      // Convert file to base64 for database storage
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64Data = e.target?.result as string;
        
        // Save to database
        const response = await fetch(`/api/section-backgrounds/${sectionId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ backgroundImageUrl: base64Data })
        });

        if (response.ok) {
          // Update local state for immediate preview
          setBackgroundImages(prev => ({
            ...prev,
            [sectionId]: base64Data
          }));
          toast({ title: "Success", description: "Background image updated successfully" });
        } else {
          toast({ title: "Error", description: "Failed to update background image", variant: "destructive" });
        }
      };
      reader.readAsDataURL(imageFile);
    } catch (error) {
      toast({ title: "Error", description: "Failed to upload image", variant: "destructive" });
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
      
      {/* Admin Panels */}
      {globalAdminMode && (
        <div className="container mx-auto px-4 pt-24 pb-4 space-y-4">
          <Suspense fallback={null}>
            <AdminAthletes isAdminMode={globalAdminMode} />
            <AdminAthleteDatabase isAdminMode={globalAdminMode} />
            <AdminContactInbox isAdminMode={globalAdminMode} />
            <AdminStyleAdmins isAdminMode={globalAdminMode} />
          </Suspense>
        </div>
      )}
      
      {/* Section 1: Hero - Keep original styling */}
      <HeroSection isAdminMode={globalAdminMode} />
      
      {/* Spacer 1 */}
      <SectionSpacer 
        sectionId="spacer-1" 
        backgroundImage={backgroundImages['spacer-1']} 
        isAdminMode={globalAdminMode}
        onBackgroundImageUpload={handleBackgroundImageUpload}
      />
      
      {/* Section 2: Events - White */}
      <EventsSection 
        isAdminMode={globalAdminMode} 
      />
      
      {/* Spacer 2 */}
      <SectionSpacer 
        sectionId="spacer-2" 
        backgroundImage={backgroundImages['spacer-2']} 
        isAdminMode={globalAdminMode}
        onBackgroundImageUpload={handleBackgroundImageUpload}
      />
      
      {/* Section 3: Calendar - Deep Navy Blue */}
      <CalendarSection isAdminMode={globalAdminMode} />
      
      {/* Spacer 3 */}
      <SectionSpacer 
        sectionId="spacer-3" 
        backgroundImage={backgroundImages['spacer-3']} 
        isAdminMode={globalAdminMode}
        onBackgroundImageUpload={handleBackgroundImageUpload}
      />
      
      {/* Section 4: Athletes - White */}
      <AthletesSection 
        isAdminMode={globalAdminMode}
        lockedSection={lockedSection}
        onSectionLock={handleSectionLock}
      />
      
      {/* Spacer 4 */}
      <SectionSpacer 
        sectionId="spacer-4" 
        backgroundImage={backgroundImages['spacer-4']} 
        isAdminMode={globalAdminMode}
        onBackgroundImageUpload={handleBackgroundImageUpload}
      />
      
      {/* Section 5: Rankings - Deep Navy Blue */}

      
      {/* Spacer 5 */}
      <SectionSpacer 
        sectionId="spacer-5" 
        backgroundImage={backgroundImages['spacer-5']} 
        isAdminMode={globalAdminMode}
        onBackgroundImageUpload={handleBackgroundImageUpload}
      />
      
      {/* Section 6: Executive Committee - White */}
      <ExecutiveCommitteeSection 
        isAdminMode={globalAdminMode}
        isLocked={lockedSection === 'executive-committee'}
        onLock={() => handleSectionLock('executive-committee')}
      />
      
      {/* Spacer 6 */}
      <SectionSpacer 
        sectionId="spacer-6" 
        backgroundImage={backgroundImages['spacer-6']} 
        isAdminMode={globalAdminMode}
        onBackgroundImageUpload={handleBackgroundImageUpload}
      />
      
      {/* Section 7: Official Affiliations - Deep Navy Blue */}
      <OfficialAffiliationsSection 
        isAdminMode={globalAdminMode}
        isLocked={lockedSection === 'official-affiliations'}
        onLock={() => handleSectionLock('official-affiliations')}
      />
      
      {/* Spacer 7 */}
      <SectionSpacer 
        sectionId="spacer-7" 
        backgroundImage={backgroundImages['spacer-7']} 
        isAdminMode={globalAdminMode}
        onBackgroundImageUpload={handleBackgroundImageUpload}
      />
      
      {/* Section 8: Regional Structure - White */}
      <RegionalStructureSection 
        isAdminMode={globalAdminMode}
        isLocked={lockedSection === 'regional-structure'}
        onLock={() => handleSectionLock('regional-structure')}
      />
      
      {/* Spacer 8 */}
      <SectionSpacer 
        sectionId="spacer-8" 
        backgroundImage={backgroundImages['spacer-8']} 
        isAdminMode={globalAdminMode}
        onBackgroundImageUpload={handleBackgroundImageUpload}
      />
      
      {/* Section 9: Contact - Deep Navy Blue */}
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
