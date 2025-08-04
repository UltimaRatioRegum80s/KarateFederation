import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Edit3, Facebook, Twitter, Instagram } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useScrollTo } from '@/hooks/use-scroll';
import { useParallax } from '@/hooks/use-parallax';
import karateCompetition from '@assets/maxresdefault_1754258408801.jpg';
import type { HeroContent } from '@shared/schema';

interface HeroSectionProps {
  isAdminMode?: boolean;
}

export default function HeroSection({ isAdminMode = false }: HeroSectionProps) {
  const { scrollToSection } = useScrollTo();
  const parallaxOffset = useParallax(0.3);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    affiliatedStyles: '',
    registeredAthletes: '',
    annualEvents: '',
    yearsExcellence: '',
    facebookUrl: '',
    twitterUrl: '',
    instagramUrl: ''
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: heroContent, isLoading } = useQuery<HeroContent>({
    queryKey: ['/api/hero-content'],
    retry: false,
  });

  const updateHeroMutation = useMutation({
    mutationFn: async (data: Partial<HeroContent>) => {
      const response = await fetch('/api/hero-content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update hero content');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hero-content'] });
      setIsEditDialogOpen(false);
      toast({ title: "Success", description: "Hero content updated successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update hero content", variant: "destructive" });
    },
  });

  useEffect(() => {
    if (heroContent) {
      setEditForm({
        affiliatedStyles: heroContent.affiliatedStyles || '',
        registeredAthletes: heroContent.registeredAthletes || '',
        annualEvents: heroContent.annualEvents || '',
        yearsExcellence: heroContent.yearsExcellence || '',
        facebookUrl: heroContent.facebookUrl || '',
        twitterUrl: heroContent.twitterUrl || '',
        instagramUrl: heroContent.instagramUrl || ''
      });
    }
  }, [heroContent]);

  const handleSave = () => {
    updateHeroMutation.mutate(editForm);
  };

  return (
    <section id="home" className="relative pt-16 pb-20 overflow-hidden min-h-[600px]">
      {/* Parallax Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-75 ease-out"
        style={{
          backgroundImage: `url(${karateCompetition})`,
          backgroundPosition: 'center center',
          transform: `translateY(${parallaxOffset}px)`,
          willChange: 'transform'
        }}
      >
        {/* Overlay for better text readability */}
        <div className="absolute inset-0 bg-black bg-opacity-40"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 relative z-10">
        <div className="text-center animate-fade-in">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 drop-shadow-lg">
            Namibia Karate Federation
          </h1>
          <p className="text-xl md:text-2xl text-white mb-8 max-w-3xl mx-auto drop-shadow-md">
            Building champions, developing character, and uniting communities through the art of karate
          </p>
          
          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <a 
              href="/register/athlete"
              className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-blue-50 transition-all transform hover:scale-105 shadow-lg text-center"
            >
              Register as Athlete
            </a>
            <a 
              href="/register/event"
              className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-all transform hover:scale-105 text-center"
            >
              Register for Events
            </a>
          </div>

          {/* Stats Overlay (Invisible Card) */}
          <div className="relative mb-8">
            {/* Admin Edit Button */}
            {isAdminMode && (
              <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    size="sm"
                    className="absolute -top-12 right-0 bg-orange-600 hover:bg-orange-700 text-white z-20"
                  >
                    <Edit3 className="w-4 h-4 mr-2" />
                    Edit Stats & Social
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Edit Hero Content</DialogTitle>
                    <DialogDescription>
                      Update the statistics and social media links
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="affiliatedStyles">Affiliated Styles</Label>
                      <Input
                        id="affiliatedStyles"
                        value={editForm.affiliatedStyles}
                        onChange={(e) => setEditForm({ ...editForm, affiliatedStyles: e.target.value })}
                        placeholder="15+"
                      />
                    </div>
                    <div>
                      <Label htmlFor="registeredAthletes">Registered Athletes</Label>
                      <Input
                        id="registeredAthletes"
                        value={editForm.registeredAthletes}
                        onChange={(e) => setEditForm({ ...editForm, registeredAthletes: e.target.value })}
                        placeholder="500+"
                      />
                    </div>
                    <div>
                      <Label htmlFor="annualEvents">Annual Events</Label>
                      <Input
                        id="annualEvents"
                        value={editForm.annualEvents}
                        onChange={(e) => setEditForm({ ...editForm, annualEvents: e.target.value })}
                        placeholder="25+"
                      />
                    </div>
                    <div>
                      <Label htmlFor="yearsExcellence">Years of Excellence</Label>
                      <Input
                        id="yearsExcellence"
                        value={editForm.yearsExcellence}
                        onChange={(e) => setEditForm({ ...editForm, yearsExcellence: e.target.value })}
                        placeholder="50+"
                      />
                    </div>
                    <div>
                      <Label htmlFor="facebookUrl">Facebook URL</Label>
                      <Input
                        id="facebookUrl"
                        value={editForm.facebookUrl}
                        onChange={(e) => setEditForm({ ...editForm, facebookUrl: e.target.value })}
                        placeholder="https://facebook.com/..."
                      />
                    </div>
                    <div>
                      <Label htmlFor="twitterUrl">Twitter/X URL</Label>
                      <Input
                        id="twitterUrl"
                        value={editForm.twitterUrl}
                        onChange={(e) => setEditForm({ ...editForm, twitterUrl: e.target.value })}
                        placeholder="https://twitter.com/..."
                      />
                    </div>
                    <div>
                      <Label htmlFor="instagramUrl">Instagram URL</Label>
                      <Input
                        id="instagramUrl"
                        value={editForm.instagramUrl}
                        onChange={(e) => setEditForm({ ...editForm, instagramUrl: e.target.value })}
                        placeholder="https://instagram.com/..."
                      />
                    </div>
                    <Button 
                      onClick={handleSave} 
                      className="w-full bg-blue-600 hover:bg-blue-700"
                      disabled={updateHeroMutation.isPending}
                    >
                      {updateHeroMutation.isPending ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            )}

            {/* Stats Display - No visible card background, just text */}
            <div className="max-w-4xl mx-auto">
              {isLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                  <div className="text-3xl md:text-4xl font-bold text-blue-400 mb-2 drop-shadow-lg animate-pulse">...</div>
                  <div className="text-3xl md:text-4xl font-bold text-blue-400 mb-2 drop-shadow-lg animate-pulse">...</div>
                  <div className="text-3xl md:text-4xl font-bold text-blue-400 mb-2 drop-shadow-lg animate-pulse">...</div>
                  <div className="text-3xl md:text-4xl font-bold text-blue-400 mb-2 drop-shadow-lg animate-pulse">...</div>
                </div>
              ) : heroContent ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                  <div data-testid="stat-affiliated-styles">
                    <div className="text-3xl md:text-4xl font-bold text-blue-400 mb-2 drop-shadow-lg">
                      {heroContent.affiliatedStyles || '15+'}
                    </div>
                    <div className="text-white text-sm md:text-base drop-shadow-md">Affiliated Styles</div>
                  </div>
                  <div data-testid="stat-registered-athletes">
                    <div className="text-3xl md:text-4xl font-bold text-blue-400 mb-2 drop-shadow-lg">
                      {heroContent.registeredAthletes || '500+'}
                    </div>
                    <div className="text-white text-sm md:text-base drop-shadow-md">Registered Athletes</div>
                  </div>
                  <div data-testid="stat-annual-events">
                    <div className="text-3xl md:text-4xl font-bold text-blue-400 mb-2 drop-shadow-lg">
                      {heroContent.annualEvents || '25+'}
                    </div>
                    <div className="text-white text-sm md:text-base drop-shadow-md">Annual Events</div>
                  </div>
                  <div data-testid="stat-years-excellence">
                    <div className="text-3xl md:text-4xl font-bold text-blue-400 mb-2 drop-shadow-lg">
                      {heroContent.yearsExcellence || '50+'}
                    </div>
                    <div className="text-white text-sm md:text-base drop-shadow-md">Years of Excellence</div>
                  </div>
                </div>
              ) : (
                // Fallback with default values if no data
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                  <div data-testid="stat-affiliated-styles">
                    <div className="text-3xl md:text-4xl font-bold text-blue-400 mb-2 drop-shadow-lg">15+</div>
                    <div className="text-white text-sm md:text-base drop-shadow-md">Affiliated Styles</div>
                  </div>
                  <div data-testid="stat-registered-athletes">
                    <div className="text-3xl md:text-4xl font-bold text-blue-400 mb-2 drop-shadow-lg">500+</div>
                    <div className="text-white text-sm md:text-base drop-shadow-md">Registered Athletes</div>
                  </div>
                  <div data-testid="stat-annual-events">
                    <div className="text-3xl md:text-4xl font-bold text-blue-400 mb-2 drop-shadow-lg">25+</div>
                    <div className="text-white text-sm md:text-base drop-shadow-md">Annual Events</div>
                  </div>
                  <div data-testid="stat-years-excellence">
                    <div className="text-3xl md:text-4xl font-bold text-blue-400 mb-2 drop-shadow-lg">50+</div>
                    <div className="text-white text-sm md:text-base drop-shadow-md">Years of Excellence</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Social Media Icons */}
          <div className="flex justify-center space-x-6">
            {!isLoading && heroContent ? (
              <>
                {heroContent.facebookUrl && (
                  <a
                    href={heroContent.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white hover:text-blue-400 transition-colors transform hover:scale-110"
                    data-testid="link-facebook"
                  >
                    <Facebook className="w-8 h-8 drop-shadow-lg" />
                  </a>
                )}
                {heroContent.twitterUrl && (
                  <a
                    href={heroContent.twitterUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white hover:text-blue-400 transition-colors transform hover:scale-110"
                    data-testid="link-twitter"
                  >
                    <Twitter className="w-8 h-8 drop-shadow-lg" />
                  </a>
                )}
                {heroContent.instagramUrl && (
                  <a
                    href={heroContent.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white hover:text-blue-400 transition-colors transform hover:scale-110"
                    data-testid="link-instagram"
                  >
                    <Instagram className="w-8 h-8 drop-shadow-lg" />
                  </a>
                )}
              </>
            ) : (
              // Default social media icons with default URLs
              <>
                <a
                  href="https://facebook.com/namibiakaratefederation"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:text-blue-400 transition-colors transform hover:scale-110"
                  data-testid="link-facebook"
                >
                  <Facebook className="w-8 h-8 drop-shadow-lg" />
                </a>
                <a
                  href="https://twitter.com/nkf_namibia"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:text-blue-400 transition-colors transform hover:scale-110"
                  data-testid="link-twitter"
                >
                  <Twitter className="w-8 h-8 drop-shadow-lg" />
                </a>
                <a
                  href="https://instagram.com/nkf_namibia"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:text-blue-400 transition-colors transform hover:scale-110"
                  data-testid="link-instagram"
                >
                  <Instagram className="w-8 h-8 drop-shadow-lg" />
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
