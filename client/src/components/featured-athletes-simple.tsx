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

  const prevAthlete = () => {
    setCurrentIndex((prev) => (prev - 1 + displayAthletes.length) % displayAthletes.length);
  };

  // Auto-advance carousel every 6 seconds
  useEffect(() => {
    if (displayAthletes.length > 1) {
      const interval = setInterval(nextAthlete, 6000);
      return () => clearInterval(interval);
    }
  }, [displayAthletes.length]);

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
      <section className="py-16 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-white mb-4">Featured Athletes</h2>
            <p className="text-gray-300">Loading athletes...</p>
          </div>
        </div>
      </section>
    );
  }

  if (displayAthletes.length === 0) {
    return (
      <section className="py-16 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">Featured Athletes</h2>
            <p className="text-lg text-gray-300">Celebrating our outstanding karate champions</p>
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
            <User className="w-16 h-16 mx-auto mb-4 text-gray-500" />
            <p className="text-gray-400 mb-4">No featured athletes available</p>
          </div>
        </div>
      </section>
    );
  }

  const currentAthlete = displayAthletes[currentIndex];

  return (
    <section className="py-16 bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-4">Featured Athletes</h2>
          <p className="text-lg text-gray-300 max-w-3xl mx-auto">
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

        {/* Featured Athletes - Hover Expandable Card */}
        <Card className="group bg-gradient-to-br from-slate-800/90 to-slate-700/90 backdrop-blur-sm border-slate-600/30 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl overflow-hidden">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl text-white">
              <Trophy className="w-6 h-6 text-yellow-400" />
              Featured Athletes
            </CardTitle>
            <CardDescription className="text-gray-300">
              Celebrating our outstanding karate champions who represent the spirit and excellence of Namibian martial arts
            </CardDescription>
          </CardHeader>
          <CardContent className="transition-all duration-500">
            {/* Condensed View - Show all athletes as avatar/name-only cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 group-hover:hidden">
              {displayAthletes.map((athlete) => (
                <div 
                  key={athlete.id}
                  className="relative bg-slate-700/70 rounded-lg border border-slate-600/50 p-4 hover:shadow-lg transition-all duration-200 min-h-[120px] flex flex-col justify-center cursor-pointer"
                  data-testid={`athlete-${athlete.id}`}
                  onClick={() => handleAthleteClick(athlete)}
                >
                  {/* Athlete Avatar */}
                  <div className="flex justify-center mb-3">
                    <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-lg font-bold border-2 border-blue-300">
                      {athlete.initials}
                    </div>
                  </div>

                  {/* Athlete Name Only */}
                  <div className="text-center">
                    <h3 className="font-bold text-sm text-white leading-tight">{athlete.name}</h3>
                    <p className="text-xs text-gray-300 mt-1">{athlete.achievement}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Expanded View - Show all athletes on hover */}
            <div className="hidden group-hover:grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
              {displayAthletes.map((athlete) => (
                <div 
                  key={athlete.id}
                  className="relative group/athlete bg-slate-700/70 rounded-lg border border-slate-600/50 p-6 hover:shadow-lg transition-all duration-200 cursor-pointer"
                  data-testid={`athlete-expanded-${athlete.id}`}
                  onClick={() => handleAthleteClick(athlete)}
                >
                  {isAdminMode && (
                    <div className="absolute -top-2 -right-2 flex gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        className="rounded-full p-2 opacity-0 group-hover/athlete:opacity-100 transition-opacity shadow-lg"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditAthlete(athlete);
                        }}
                        data-testid={`edit-athlete-${athlete.id}`}
                      >
                        <Edit3 className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="rounded-full p-2 opacity-0 group-hover/athlete:opacity-100 transition-opacity shadow-lg"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteAthlete(athlete.id, athlete.name);
                        }}
                        data-testid={`delete-athlete-${athlete.id}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  )}

                  {/* Athlete Avatar */}
                  <div className="flex justify-center mb-4">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-xl font-bold border-2 border-blue-300 shadow-lg">
                      {athlete.initials}
                    </div>
                  </div>

                  {/* Athlete Details */}
                  <div className="text-center">
                    <h3 className="font-bold text-lg text-white mb-3">{athlete.name}</h3>
                    
                    {/* Badges */}
                    <div className="flex flex-wrap justify-center gap-2 mb-4">
                      <Badge variant="outline" className="text-xs px-2 py-1">
                        {athlete.discipline}
                      </Badge>
                      {athlete.rank && (
                        <Badge variant="outline" className={`text-xs px-2 py-1 ${getBeltColor(athlete.rank)}`}>
                          {athlete.rank}
                        </Badge>
                      )}
                      <Badge variant="secondary" className="text-xs px-2 py-1 bg-yellow-100 text-yellow-800">
                        {athlete.achievement}
                      </Badge>
                    </div>

                    {/* Club and Region */}
                    {athlete.club && (
                      <p className="text-xs text-gray-300 mb-2">
                        <strong>Club:</strong> {athlete.club}
                      </p>
                    )}
                    {athlete.region && (
                      <p className="text-xs text-gray-300 mb-4">
                        <strong>Region:</strong> {athlete.region}
                      </p>
                    )}

                    {/* Click Indicator */}
                    <div className="mt-4 px-3 py-1 bg-slate-600/50 rounded text-xs text-blue-300">
                      Click for full profile
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Hover Indicator */}
            <div className="group-hover:hidden mt-4 text-center">
              <p className="text-sm text-gray-300 italic">Hover to view all {displayAthletes.length} featured athletes with detailed information</p>
            </div>
          </CardContent>
        </Card>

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
    </section>
  );
}