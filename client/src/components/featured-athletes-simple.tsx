import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ChevronLeft, ChevronRight, Trophy, Edit3, Plus, Trash2, Upload } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import type { FeaturedAthlete, InsertFeaturedAthlete } from '@shared/schema';

interface FeaturedAthletesProps {
  isAdminMode?: boolean;
  isLocked?: boolean;
  onLock?: () => void;
}

export default function FeaturedAthletes({ isAdminMode = false, isLocked = false, onLock }: FeaturedAthletesProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedAthlete, setSelectedAthlete] = useState<FeaturedAthlete | null>(null);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    discipline: '',
    achievement: '',
    fullBio: '',
    profileImageUrl: '',
    initials: ''
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch featured athletes (limit to 5)
  const { data: athletes = [], isLoading } = useQuery<FeaturedAthlete[]>({
    queryKey: ['/api/featured-athletes'],
    retry: false,
  });

  // Limit to maximum 5 athletes
  const displayAthletes = athletes.slice(0, 5);

  // Auto-rotation every 4 seconds
  useEffect(() => {
    if (displayAthletes.length > 1) {
      const interval = setInterval(() => {
        setCurrentIndex(prev => (prev + 1) % displayAthletes.length);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [displayAthletes.length]);

  // Mutations
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertFeaturedAthlete> }) => {
      return apiRequest('PUT', `/api/featured-athletes/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/featured-athletes'] });
      toast({ title: "Success", description: "Athlete updated successfully" });
      setIsEditDialogOpen(false);
      resetForm();
    },
    onError: (error) => {
      toast({ title: "Error", description: `Failed to update athlete: ${error.message}`, variant: "destructive" });
    },
  });

  const addMutation = useMutation({
    mutationFn: async (data: InsertFeaturedAthlete) => {
      return apiRequest('POST', '/api/featured-athletes', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/featured-athletes'] });
      toast({ title: "Success", description: "Athlete added successfully" });
      setIsAddDialogOpen(false);
      resetForm();
    },
    onError: (error) => {
      toast({ title: "Error", description: `Failed to add athlete: ${error.message}`, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/featured-athletes/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/featured-athletes'] });
      toast({ title: "Success", description: "Athlete deleted successfully" });
    },
    onError: (error) => {
      toast({ title: "Error", description: `Failed to delete athlete: ${error.message}`, variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({ name: '', discipline: '', achievement: '', fullBio: '', profileImageUrl: '', initials: '' });
    setSelectedImageFile(null);
    setImagePreview(null);
    setSelectedAthlete(null);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast({ title: "Invalid File", description: "Please select an image file", variant: "destructive" });
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast({ title: "File Too Large", description: "Please select an image smaller than 5MB", variant: "destructive" });
        return;
      }
      
      setSelectedImageFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const openEditDialog = (athlete: FeaturedAthlete) => {
    setSelectedAthlete(athlete);
    setFormData({
      name: athlete.name,
      discipline: athlete.discipline,
      achievement: athlete.achievement,
      fullBio: athlete.fullBio || '',
      profileImageUrl: athlete.profileImageUrl || '',
      initials: athlete.initials
    });
    setIsEditDialogOpen(true);
  };

  const openAddDialog = () => {
    resetForm();
    setIsAddDialogOpen(true);
  };

  const handleSubmit = (isEdit: boolean) => {
    const generateInitials = (name: string) => {
      return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    };
    
    if (selectedImageFile) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        const submitData = { 
          ...formData, 
          profileImageUrl: dataUrl,
          initials: formData.initials || generateInitials(formData.name)
        };
        
        if (isEdit && selectedAthlete) {
          updateMutation.mutate({ id: selectedAthlete.id, data: submitData });
        } else {
          addMutation.mutate(submitData as InsertFeaturedAthlete);
        }
      };
      reader.readAsDataURL(selectedImageFile);
    } else {
      const submitData = { 
        ...formData,
        initials: formData.initials || generateInitials(formData.name)
      };
      if (isEdit && selectedAthlete) {
        updateMutation.mutate({ id: selectedAthlete.id, data: submitData });
      } else {
        addMutation.mutate(submitData as InsertFeaturedAthlete);
      }
    }
  };

  const nextAthlete = () => {
    setCurrentIndex(prev => (prev + 1) % displayAthletes.length);
  };

  const prevAthlete = () => {
    setCurrentIndex(prev => prev === 0 ? displayAthletes.length - 1 : prev - 1);
  };

  if (isLoading) {
    return (
      <Card className="group bg-gradient-to-br from-white to-blue-50 border-blue-200 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl overflow-hidden">
        <CardContent className="p-8">
          <div className="text-center">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-48 mx-auto mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-64 mx-auto"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card 
        className={`group bg-gradient-to-br from-white to-blue-50 border-blue-200 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl overflow-hidden cursor-pointer ${isLocked ? 'ring-2 ring-blue-500 scale-105 shadow-2xl' : ''}`}
        onClick={onLock}
        data-testid="featured-athletes-card"
      >
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-3 text-2xl">
            <Trophy className="w-6 h-6 text-yellow-500" />
            Featured Athletes
            {isLocked && <span className="ml-2 text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full">Pinned</span>}
          </CardTitle>
          <p className="text-slate-600">
            Celebrating our outstanding karate champions who represent the spirit and excellence of Namibian martial arts
          </p>
        </CardHeader>
        
        <CardContent className="transition-all duration-500 p-8">
          {/* Condensed View - Summary */}
          <div className={`${isLocked ? 'hidden' : 'group-hover:hidden'} transition-all duration-300`}>
            <div className="text-center">
              <Trophy className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-800 mb-2">Champion Athletes</h3>
              <p className="text-slate-600 text-sm mb-4">
                {displayAthletes.length} featured athletes representing excellence in Namibian karate
              </p>
              
              {/* Preview badges */}
              <div className="flex flex-wrap justify-center gap-2 mb-4">
                {displayAthletes.slice(0, 4).map((athlete, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {athlete.name.split(' ')[0]}
                  </Badge>
                ))}
                {displayAthletes.length > 4 && (
                  <Badge variant="outline" className="text-xs">
                    +{displayAthletes.length - 4} more
                  </Badge>
                )}
              </div>
              
              <p className="text-xs text-slate-500 italic">Hover to view details, click to pin expanded view</p>
            </div>
          </div>

          {/* Expanded View - Carousel */}
          <div className={`${isLocked ? 'block' : 'hidden group-hover:block'} animate-in fade-in duration-500`}>
            {displayAthletes.length > 0 ? (
              <div className="relative">
                {/* Admin Controls */}
                {isAdminMode && (
                  <div className="absolute top-0 right-0 z-20 flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={openAddDialog}
                      disabled={displayAthletes.length >= 5}
                      className="bg-white/90 hover:bg-white"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                )}

                {/* Navigation Controls */}
                {displayAthletes.length > 1 && (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white shadow-lg"
                      onClick={prevAthlete}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white shadow-lg"
                      onClick={nextAthlete}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </>
                )}

                {/* Current Athlete Card */}
                <div className="px-12">
                  {(() => {
                    const athlete = displayAthletes[currentIndex];
                    return (
                      <Card className="bg-white shadow-lg border-2 border-blue-100 relative overflow-hidden">
                        {isAdminMode && (
                          <div className="absolute top-2 right-2 flex gap-2 z-10">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => openEditDialog(athlete)}
                            >
                              <Edit3 className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => deleteMutation.mutate(athlete.id)}
                              disabled={deleteMutation.isPending}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {/* Image Section */}
                          <div className="relative">
                            {athlete.profileImageUrl ? (
                              <img 
                                src={athlete.profileImageUrl} 
                                alt={athlete.name}
                                className="w-full h-64 object-cover rounded-lg"
                              />
                            ) : (
                              <div className="w-full h-64 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center">
                                <Trophy className="w-16 h-16 text-blue-400" />
                              </div>
                            )}
                          </div>

                          {/* Details Section */}
                          <div className="p-6 space-y-4">
                            <div>
                              <h3 className="text-2xl font-bold text-slate-800 mb-2">{athlete.name}</h3>
                              <Badge variant="outline" className="mb-4">{athlete.discipline}</Badge>
                            </div>
                            
                            <div>
                              <h4 className="font-semibold text-slate-700 mb-2">Achievement</h4>
                              <p className="text-slate-600 text-sm">{athlete.achievement}</p>
                            </div>
                            
                            {athlete.fullBio && (
                              <div>
                                <h4 className="font-semibold text-slate-700 mb-2">About</h4>
                                <p className="text-slate-600 text-sm">{athlete.fullBio}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </Card>
                    );
                  })()}
                </div>

                {/* Carousel Indicators */}
                {displayAthletes.length > 1 && (
                  <div className="flex justify-center mt-6 gap-2">
                    {displayAthletes.map((_, index) => (
                      <button
                        key={index}
                        className={`w-3 h-3 rounded-full transition-all duration-200 ${
                          index === currentIndex ? 'bg-blue-500' : 'bg-gray-300 hover:bg-gray-400'
                        }`}
                        onClick={() => setCurrentIndex(index)}
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12">
                <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No featured athletes available</p>
                {isAdminMode && (
                  <Button onClick={openAddDialog} className="mt-4">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Featured Athlete
                  </Button>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Featured Athlete</DialogTitle>
            <DialogDescription>Update athlete information and image</DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="discipline">Discipline</Label>
                <Input
                  id="discipline"
                  value={formData.discipline}
                  onChange={(e) => setFormData(prev => ({ ...prev, discipline: e.target.value }))}
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="achievement">Achievement</Label>
              <Textarea
                id="achievement"
                value={formData.achievement}
                onChange={(e) => setFormData(prev => ({ ...prev, achievement: e.target.value }))}
              />
            </div>
            
            <div>
              <Label htmlFor="fullBio">Full Bio (Optional)</Label>
              <Textarea
                id="fullBio"
                value={formData.fullBio}
                onChange={(e) => setFormData(prev => ({ ...prev, fullBio: e.target.value }))}
              />
            </div>
            
            <div>
              <Label htmlFor="imageFile">Upload Image</Label>
              <Input
                id="imageFile"
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
              />
              <p className="text-xs text-gray-500 mt-1">Max 5MB. JPG, PNG, GIF, WebP supported</p>
            </div>
            
            {imagePreview && (
              <div>
                <Label>Preview</Label>
                <img src={imagePreview} alt="Preview" className="w-full h-32 object-cover rounded border" />
              </div>
            )}
            
            <div>
              <Label htmlFor="profileImageUrl">Or Image URL</Label>
              <Input
                id="profileImageUrl"
                value={formData.profileImageUrl}
                onChange={(e) => setFormData(prev => ({ ...prev, profileImageUrl: e.target.value }))}
              />
            </div>
            
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
              <Button 
                onClick={() => handleSubmit(true)}
                disabled={updateMutation.isPending}
              >
                {updateMutation.isPending ? 'Updating...' : 'Update Athlete'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Featured Athlete</DialogTitle>
            <DialogDescription>Add a new featured athlete (Maximum 5 total)</DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="add-name">Name</Label>
                <Input
                  id="add-name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="add-discipline">Discipline</Label>
                <Input
                  id="add-discipline"
                  value={formData.discipline}
                  onChange={(e) => setFormData(prev => ({ ...prev, discipline: e.target.value }))}
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="add-achievement">Achievement</Label>
              <Textarea
                id="add-achievement"
                value={formData.achievement}
                onChange={(e) => setFormData(prev => ({ ...prev, achievement: e.target.value }))}
              />
            </div>
            
            <div>
              <Label htmlFor="add-fullBio">Full Bio (Optional)</Label>
              <Textarea
                id="add-fullBio"
                value={formData.fullBio}
                onChange={(e) => setFormData(prev => ({ ...prev, fullBio: e.target.value }))}
              />
            </div>
            
            <div>
              <Label htmlFor="add-imageFile">Upload Image</Label>
              <Input
                id="add-imageFile"
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
              />
              <p className="text-xs text-gray-500 mt-1">Max 5MB. JPG, PNG, GIF, WebP supported</p>
            </div>
            
            {imagePreview && (
              <div>
                <Label>Preview</Label>
                <img src={imagePreview} alt="Preview" className="w-full h-32 object-cover rounded border" />
              </div>
            )}
            
            <div>
              <Label htmlFor="add-profileImageUrl">Or Image URL</Label>
              <Input
                id="add-profileImageUrl"
                value={formData.profileImageUrl}
                onChange={(e) => setFormData(prev => ({ ...prev, profileImageUrl: e.target.value }))}
              />
            </div>
            
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
              <Button 
                onClick={() => handleSubmit(false)}
                disabled={addMutation.isPending || displayAthletes.length >= 5}
              >
                {addMutation.isPending ? 'Adding...' : 'Add Athlete'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}