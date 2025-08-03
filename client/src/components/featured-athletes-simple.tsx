import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { ChevronLeft, ChevronRight, Star, Trophy, Medal, Edit3, Plus, Settings, User, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { apiRequest } from '@/lib/queryClient';
import { useParallax } from '@/hooks/use-parallax';
import karateTeamPhoto from '@/assets/karate-team-photo.png';
import karateSparringPhoto from '@/assets/pic_1754257603911.jpg';

interface FeaturedAthlete {
  id: string;
  name: string;
  achievement: string;
  discipline: string;
  initials?: string;
  profileImage?: string;
  fullBio?: string;
  region?: string;
  club?: string;
  rank?: string;
  displayOrder: number;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

interface FeaturedAthletesProps {
  isAdminMode?: boolean;
}

export default function FeaturedAthletes({ isAdminMode = false }: FeaturedAthletesProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAthlete, setSelectedAthlete] = useState<FeaturedAthlete | null>(null);
  const [isDetailViewOpen, setIsDetailViewOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState<Partial<FeaturedAthlete>>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const parallaxOffset = useParallax(0.3);

  // Fetch featured athletes from API
  const { data: featuredAthletes = [], isLoading, error } = useQuery({
    queryKey: ['/api/featured-athletes'],
    select: (data: FeaturedAthlete[]) => data.filter(athlete => athlete.isActive).sort((a, b) => a.displayOrder - b.displayOrder)
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: (data: Partial<FeaturedAthlete>) => apiRequest('/api/featured-athletes', 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/featured-athletes'] });
      setIsCreateDialogOpen(false);
      setEditForm({});
      toast({ title: "Success", description: "Featured athlete created successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: "Failed to create featured athlete", variant: "destructive" });
    }
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Partial<FeaturedAthlete>) => apiRequest(`/api/featured-athletes/${id}`, 'PATCH', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/featured-athletes'] });
      setIsEditDialogOpen(false);
      setEditForm({});
      toast({ title: "Success", description: "Featured athlete updated successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: "Failed to update featured athlete", variant: "destructive" });
    }
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/featured-athletes/${id}`, 'DELETE'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/featured-athletes'] });
      toast({ title: "Success", description: "Featured athlete deleted successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: "Failed to delete featured athlete", variant: "destructive" });
    }
  });

  // Use data from API, fallback to loading state or empty array
  const displayAthletes = featuredAthletes.length > 0 ? featuredAthletes : [];

  // Carousel navigation
  const nextAthlete = () => {
    setCurrentIndex((prev) => (prev + 1) % displayAthletes.length);
  };

  const prevAthlete = () => {
    setCurrentIndex((prev) => (prev - 1 + displayAthletes.length) % displayAthletes.length);
  };

  // Auto-play functionality
  useEffect(() => {
    if (displayAthletes.length > 1) {
      const interval = setInterval(nextAthlete, 5000); // Change every 5 seconds
      return () => clearInterval(interval);
    }
  }, [displayAthletes.length]);

  const handleEditAthlete = (athlete: FeaturedAthlete) => {
    setEditForm(athlete);
    setSelectedAthlete(athlete);
    setIsEditDialogOpen(true);
  };

  const handleSaveEdit = () => {
    if (selectedAthlete && editForm.name) {
      updateMutation.mutate({ id: selectedAthlete.id, ...editForm });
    }
  };

  const handleCreateAthlete = () => {
    if (editForm.name && editForm.achievement && editForm.discipline) {
      const newAthleteData = {
        name: editForm.name,
        achievement: editForm.achievement,
        discipline: editForm.discipline,
        initials: editForm.name.split(' ').map(n => n[0]).join('').toUpperCase(),
        fullBio: editForm.fullBio || '',
        region: editForm.region || '',
        club: editForm.club || '',
        rank: editForm.rank || '',
        displayOrder: displayAthletes.length
      };
      createMutation.mutate(newAthleteData);
    }
  };

  const handleDeleteAthlete = (athleteId: string, athleteName: string) => {
    if (confirm(`Are you sure you want to delete ${athleteName}?`)) {
      deleteMutation.mutate(athleteId);
      if (currentIndex >= displayAthletes.length - 1) {
        setCurrentIndex(0);
      }
    }
  };

  const handleAthleteClick = (athlete: FeaturedAthlete) => {
    setSelectedAthlete(athlete);
    setIsDetailViewOpen(true);
  };

  const getBeltColor = (rank?: string) => {
    if (!rank) return 'bg-gray-100 text-gray-800';
    const colors: { [key: string]: string } = {
      'White': 'bg-gray-100 text-gray-800',
      'Yellow': 'bg-yellow-100 text-yellow-800',
      'Orange': 'bg-orange-100 text-orange-800',
      'Green': 'bg-green-100 text-green-800',
      'Blue': 'bg-blue-100 text-blue-800',
      'Brown': 'bg-amber-100 text-amber-800',
      'Sankyu': 'bg-amber-100 text-amber-800',
      'Ikkyu': 'bg-amber-200 text-amber-900',
      'Shodan': 'bg-black text-white',
      'Nidan': 'bg-black text-white',
      'Sandan': 'bg-black text-white'
    };
    
    for (const [key, value] of Object.entries(colors)) {
      if (rank.includes(key)) return value;
    }
    return 'bg-gray-100 text-gray-800';
  };

  if (isLoading) {
    return (
      <section className="relative py-16 overflow-hidden">
        {/* Parallax Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-75 ease-out"
          style={{
            backgroundImage: `url(${karateTeamPhoto})`,
            backgroundPosition: 'center center',
            transform: `translateY(${parallaxOffset}px)`,
            willChange: 'transform'
          }}
        >
          {/* Overlay for better text readability */}
          <div className="absolute inset-0 bg-black bg-opacity-60"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-white mb-4 drop-shadow-lg">Featured Athletes</h2>
            <p className="text-gray-300 drop-shadow-md">Loading athletes...</p>
          </div>
        </div>
      </section>
    );
  }

  if (displayAthletes.length === 0) {
    return (
      <section className="relative py-16 overflow-hidden">
        {/* Parallax Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-75 ease-out"
          style={{
            backgroundImage: `url(${karateTeamPhoto})`,
            backgroundPosition: 'center center',
            transform: `translateY(${parallaxOffset}px)`,
            willChange: 'transform'
          }}
        >
          {/* Overlay for better text readability */}
          <div className="absolute inset-0 bg-black bg-opacity-60"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4 drop-shadow-lg">Featured Athletes</h2>
            <p className="text-lg text-gray-300 drop-shadow-md">Celebrating our outstanding karate champions</p>
            {isAdminMode && (
              <div className="flex justify-center mt-6">
                <Badge variant="secondary" className="bg-orange-100 text-orange-800 px-4 py-2">
                  <Settings className="w-4 h-4 mr-2" />
                  Admin Mode - No Featured Athletes
                </Badge>
              </div>
            )}
          </div>
          <div className="text-center py-8">
            <User className="w-16 h-16 mx-auto mb-4 text-gray-400 drop-shadow-lg" />
            <p className="text-gray-300 mb-4 drop-shadow-md">No featured athletes available</p>
          </div>
        </div>
      </section>
    );
  }

  const currentAthlete = displayAthletes[currentIndex];

  return (
    <section className="relative py-16 overflow-hidden">
      {/* Parallax Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-75 ease-out"
        style={{
          backgroundImage: `url(${karateTeamPhoto})`,
          backgroundPosition: 'center center',
          transform: `translateY(${parallaxOffset}px)`,
          willChange: 'transform'
        }}
      >
        {/* Overlay for better text readability */}
        <div className="absolute inset-0 bg-black bg-opacity-60"></div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-4 drop-shadow-lg">Featured Athletes</h2>
          <p className="text-lg text-gray-300 max-w-3xl mx-auto drop-shadow-md">
            Celebrating our outstanding karate champions who represent the spirit and excellence of Namibian martial arts
          </p>
          {isAdminMode && (
            <div className="flex justify-center mt-6 gap-4">
              <Badge variant="secondary" className="bg-orange-100 text-orange-800 px-4 py-2">
                <Settings className="w-4 h-4 mr-2" />
                Admin Mode - Featured Athletes Management
              </Badge>
              <Button
                onClick={() => {
                  setEditForm({});
                  setIsCreateDialogOpen(true);
                }}
                size="sm"
                className="bg-green-600 hover:bg-green-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Athlete
              </Button>
            </div>
          )}
        </div>

        {/* Featured Athletes Carousel */}
        <div className="relative max-w-4xl mx-auto">
          <Card className="bg-slate-800/90 border-slate-600 overflow-hidden hover:shadow-xl transition-all duration-500 transform hover:scale-105">
            <div onClick={() => handleAthleteClick(currentAthlete)}>
              <CardHeader className="text-center pb-6">
                <div className="relative mx-auto mb-6">
                  <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-4xl font-bold border-4 border-blue-300 shadow-lg">
                    {currentAthlete.initials}
                  </div>
                  {isAdminMode && (
                    <div className="absolute -top-2 -right-2 flex gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        className="rounded-full p-2 shadow-lg"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditAthlete(currentAthlete);
                        }}
                        data-testid={`edit-athlete-${currentAthlete.id}`}
                      >
                        <Edit3 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="rounded-full p-2 shadow-lg"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteAthlete(currentAthlete.id, currentAthlete.name);
                        }}
                        data-testid={`delete-athlete-${currentAthlete.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
                <CardTitle className="text-3xl font-bold text-white mb-2">{currentAthlete.name}</CardTitle>
                <CardDescription className="text-lg">
                  <div className="flex flex-wrap justify-center gap-3 mt-3">
                    <Badge variant="outline" className="text-sm px-3 py-1">
                      {currentAthlete.discipline}
                    </Badge>
                    {currentAthlete.rank && (
                      <Badge variant="outline" className={`text-sm px-3 py-1 ${getBeltColor(currentAthlete.rank)}`}>
                        {currentAthlete.rank}
                      </Badge>
                    )}
                    <Badge variant="secondary" className="text-sm px-3 py-1 bg-yellow-100 text-yellow-800">
                      {currentAthlete.achievement}
                    </Badge>
                  </div>
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <div className="flex items-center justify-center gap-2 mb-4">
                  <Trophy className="w-6 h-6 text-yellow-400" />
                  <span className="font-semibold text-white text-lg">Featured Champion</span>
                </div>
                {currentAthlete.club && (
                  <p className="text-gray-300 mb-2">
                    <strong>Club:</strong> {currentAthlete.club}
                  </p>
                )}
                {currentAthlete.region && (
                  <p className="text-gray-300 mb-4">
                    <strong>Region:</strong> {currentAthlete.region}
                  </p>
                )}
                <div className="mt-6 px-4 py-2 bg-slate-700/50 rounded-lg">
                  <p className="text-sm text-blue-300 font-medium">
                    Click to view full athlete profile
                  </p>
                </div>
              </CardContent>
            </div>
          </Card>

          {/* Navigation Controls */}
          {featuredAthletes.length > 1 && (
            <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-between pointer-events-none">
              <Button
                variant="outline"
                size="sm"
                className="pointer-events-auto -ml-6 rounded-full bg-white shadow-xl hover:shadow-2xl hover:scale-110 transition-all duration-200"
                onClick={prevAthlete}
                data-testid="prev-athlete-btn"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="pointer-events-auto -mr-6 rounded-full bg-white shadow-xl hover:shadow-2xl hover:scale-110 transition-all duration-200"
                onClick={nextAthlete}
                data-testid="next-athlete-btn"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          )}

          {/* Carousel Indicators */}
          {featuredAthletes.length > 1 && (
            <div className="flex justify-center mt-8 gap-3">
              {featuredAthletes.map((_, index) => (
                <button
                  key={index}
                  className={`w-4 h-4 rounded-full transition-all duration-300 ${
                    index === currentIndex 
                      ? 'bg-blue-600 scale-125 shadow-lg' 
                      : 'bg-gray-300 hover:bg-gray-400'
                  }`}
                  onClick={() => setCurrentIndex(index)}
                  data-testid={`carousel-indicator-${index}`}
                />
              ))}
            </div>
          )}

          {/* Auto-play indicator */}
          <div className="text-center mt-4">
            <p className="text-sm text-gray-300 italic">
              {featuredAthletes.length} featured athletes • Use arrows to navigate
            </p>
          </div>
        </div>

        {/* Athlete Detail Modal */}
        <Dialog open={isDetailViewOpen} onOpenChange={setIsDetailViewOpen}>
          <DialogContent className="max-w-2xl">
            {selectedAthlete && (
              <>
                <DialogHeader>
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-2xl font-bold border-4 border-blue-300">
                      {selectedAthlete.initials}
                    </div>
                    <div>
                      <DialogTitle className="text-2xl">{selectedAthlete.name}</DialogTitle>
                      <DialogDescription className="text-lg text-gray-600">
                        Featured Athlete Profile
                      </DialogDescription>
                    </div>
                  </div>
                </DialogHeader>
                
                <div className="space-y-6">
                  {/* Achievement Badges */}
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="px-3 py-1">{selectedAthlete.discipline}</Badge>
                    {selectedAthlete.rank && (
                      <Badge variant="outline" className={`px-3 py-1 ${getBeltColor(selectedAthlete.rank)}`}>
                        {selectedAthlete.rank}
                      </Badge>
                    )}
                    <Badge variant="secondary" className="px-3 py-1 bg-yellow-100 text-yellow-800">
                      {selectedAthlete.achievement}
                    </Badge>
                  </div>

                  {/* Athlete Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedAthlete.club && (
                      <div className="p-3 bg-green-50 rounded-lg border border-green-100">
                        <div className="text-sm text-green-700 font-medium">Club/Team</div>
                        <div className="text-gray-900">{selectedAthlete.club}</div>
                      </div>
                    )}
                    {selectedAthlete.region && (
                      <div className="p-3 bg-amber-50 rounded-lg border border-amber-100">
                        <div className="text-sm text-amber-700 font-medium">Region</div>
                        <div className="text-gray-900">{selectedAthlete.region}</div>
                      </div>
                    )}
                    <div className="p-3 bg-green-50 rounded-lg border border-green-100">
                      <div className="text-sm text-green-700 font-medium">Discipline</div>
                      <div className="text-gray-900">{selectedAthlete.discipline}</div>
                    </div>
                    <div className="p-3 bg-amber-50 rounded-lg border border-amber-100">
                      <div className="text-sm text-amber-700 font-medium">Achievement</div>
                      <div className="text-gray-900">{selectedAthlete.achievement}</div>
                    </div>
                  </div>

                  {/* Biography */}
                  {selectedAthlete.fullBio && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <Star className="w-5 h-5 text-yellow-500" />
                        Athlete Biography
                      </h4>
                      <p className="text-gray-700 leading-relaxed text-justify">
                        {selectedAthlete.fullBio}
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Edit Athlete Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Athlete: {selectedAthlete?.name}</DialogTitle>
              <DialogDescription>
                Update athlete information and achievements.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Name *</Label>
                  <Input
                    id="name"
                    value={editForm.name || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Full name"
                  />
                </div>
                <div>
                  <Label htmlFor="discipline">Discipline *</Label>
                  <Input
                    id="discipline"
                    value={editForm.discipline || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, discipline: e.target.value }))}
                    placeholder="e.g., Kumite +84kg"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="achievement">Achievement *</Label>
                <Input
                  id="achievement"
                  value={editForm.achievement || ''}
                  onChange={(e) => setEditForm(prev => ({ ...prev, achievement: e.target.value }))}
                  placeholder="e.g., National Champion 2024"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="region">Region</Label>
                  <Input
                    id="region"
                    value={editForm.region || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, region: e.target.value }))}
                    placeholder="e.g., Khomas"
                  />
                </div>
                <div>
                  <Label htmlFor="club">Club</Label>
                  <Input
                    id="club"
                    value={editForm.club || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, club: e.target.value }))}
                    placeholder="e.g., Windhoek Karate Club"
                  />
                </div>
                <div>
                  <Label htmlFor="rank">Rank</Label>
                  <Input
                    id="rank"
                    value={editForm.rank || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, rank: e.target.value }))}
                    placeholder="e.g., Shodan (1st Dan)"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="fullBio">Biography</Label>
                <Textarea
                  id="fullBio"
                  value={editForm.fullBio || ''}
                  onChange={(e) => setEditForm(prev => ({ ...prev, fullBio: e.target.value }))}
                  placeholder="Full biography and background"
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveEdit}>
                  Save Changes
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Create Athlete Dialog */}
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Featured Athlete</DialogTitle>
              <DialogDescription>
                Add a new athlete to the featured athletes carousel.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="new-name">Name *</Label>
                  <Input
                    id="new-name"
                    value={editForm.name || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Full name"
                  />
                </div>
                <div>
                  <Label htmlFor="new-discipline">Discipline *</Label>
                  <Input
                    id="new-discipline"
                    value={editForm.discipline || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, discipline: e.target.value }))}
                    placeholder="e.g., Kumite +84kg"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="new-achievement">Achievement *</Label>
                <Input
                  id="new-achievement"
                  value={editForm.achievement || ''}
                  onChange={(e) => setEditForm(prev => ({ ...prev, achievement: e.target.value }))}
                  placeholder="e.g., National Champion 2024"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="new-region">Region</Label>
                  <Input
                    id="new-region"
                    value={editForm.region || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, region: e.target.value }))}
                    placeholder="e.g., Khomas"
                  />
                </div>
                <div>
                  <Label htmlFor="new-club">Club</Label>
                  <Input
                    id="new-club"
                    value={editForm.club || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, club: e.target.value }))}
                    placeholder="e.g., Windhoek Karate Club"
                  />
                </div>
                <div>
                  <Label htmlFor="new-rank">Rank</Label>
                  <Input
                    id="new-rank"
                    value={editForm.rank || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, rank: e.target.value }))}
                    placeholder="e.g., Shodan (1st Dan)"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="new-fullBio">Biography</Label>
                <Textarea
                  id="new-fullBio"
                  value={editForm.fullBio || ''}
                  onChange={(e) => setEditForm(prev => ({ ...prev, fullBio: e.target.value }))}
                  placeholder="Full biography and background"
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateAthlete}>
                  Add Athlete
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Second Parallax Background Section - Sparring Action */}
      <div className="relative h-96 overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-75 ease-out"
          style={{
            backgroundImage: `url(${karateSparringPhoto})`,
            backgroundPosition: 'center center',
            transform: `translateY(${parallaxOffset * 0.5}px)`, // Slower parallax for variety
            willChange: 'transform'
          }}
        >
          {/* Gradient overlay for better text readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-transparent to-black/70"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
        </div>
        
        {/* Content overlay */}
        <div className="relative z-10 h-full flex items-center justify-center">
          <div className="text-center max-w-4xl mx-auto px-4">
            <h3 className="text-4xl font-bold text-white mb-4 drop-shadow-2xl">
              Excellence in Competition
            </h3>
            <p className="text-xl text-gray-200 max-w-2xl mx-auto leading-relaxed drop-shadow-lg">
              Our athletes showcase their skills at international competitions, representing Namibia with pride and determination on the global stage.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Badge variant="secondary" className="bg-blue-100 text-blue-800 px-4 py-2 text-sm">
                International Competitions
              </Badge>
              <Badge variant="secondary" className="bg-red-100 text-red-800 px-4 py-2 text-sm">
                Kumite Excellence
              </Badge>
              <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 px-4 py-2 text-sm">
                Rising Champions
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}