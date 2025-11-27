import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useIntersectionParallax } from '@/hooks/use-parallax';
import { MapPin, Edit3, Users, Award, Upload, Image as ImageIcon } from 'lucide-react';

interface Region {
  id: string;
  name: string;
  affiliatedClubs: number;
  registeredAthletes: number;
}

interface RegionalStructureSectionProps {
  isAdminMode: boolean;
  backgroundImage?: string;
  onBackgroundImageUpload?: (imageFile: File) => void;
  isLocked?: boolean;
  onLock?: () => void;
}

export default function RegionalStructureSection({ isAdminMode, backgroundImage, onBackgroundImageUpload, isLocked = false, onLock }: RegionalStructureSectionProps) {
  const { ref: sectionRef, offset: sectionOffset, isVisible: sectionVisible } = useIntersectionParallax(0.15, 0.3);
  const [isRegionEditOpen, setIsRegionEditOpen] = useState(false);
  const [regionToEdit, setRegionToEdit] = useState<Region | null>(null);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [regions, setRegions] = useState<Region[]>([
    { id: '1', name: 'Khomas Region', affiliatedClubs: 15, registeredAthletes: 120 },
    { id: '2', name: 'Erongo Region', affiliatedClubs: 8, registeredAthletes: 65 },
    { id: '3', name: 'Oshana Region', affiliatedClubs: 12, registeredAthletes: 85 },
    { id: '4', name: 'Otjozondjupa Region', affiliatedClubs: 6, registeredAthletes: 45 },
    { id: '5', name: 'Hardap Region', affiliatedClubs: 4, registeredAthletes: 30 },
    { id: '6', name: 'Other Regions', affiliatedClubs: 25, registeredAthletes: 155 }
  ]);

  const { toast } = useToast();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid File",
          description: "Please select an image file",
          variant: "destructive"
        });
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please select an image smaller than 5MB",
          variant: "destructive"
        });
        return;
      }
      
      setSelectedFile(file);
    }
  };

  const handleUpload = () => {
    if (selectedFile && onBackgroundImageUpload) {
      onBackgroundImageUpload(selectedFile);
      setIsUploadDialogOpen(false);
      setSelectedFile(null);
      toast({
        title: "Background Updated",
        description: "Regional Structure background image has been updated"
      });
    }
  };

  const handleRemoveBackground = () => {
    if (onBackgroundImageUpload) {
      const emptyFile = new File([''], '', { type: 'text/plain' });
      onBackgroundImageUpload(emptyFile);
      toast({
        title: "Background Removed",
        description: "Regional Structure background has been reset to white"
      });
    }
  };

  const handleEditRegion = (region: Region) => {
    setRegionToEdit(region);
    setIsRegionEditOpen(true);
  };

  const handleUpdateRegion = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    if (regionToEdit) {
      const updatedRegion: Region = {
        ...regionToEdit,
        name: formData.get('name') as string,
        affiliatedClubs: parseInt(formData.get('affiliatedClubs') as string),
        registeredAthletes: parseInt(formData.get('registeredAthletes') as string)
      };

      setRegions(prev => 
        prev.map(region => 
          region.id === regionToEdit.id ? updatedRegion : region
        )
      );

      setIsRegionEditOpen(false);
      setRegionToEdit(null);
      toast({ 
        title: 'Success', 
        description: 'Regional structure updated successfully' 
      });
    }
  };

  return (
    <section 
      ref={sectionRef}
      className="py-20 bg-white bg-cover bg-center bg-no-repeat relative overflow-hidden min-h-[600px]"
      style={{
        backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined,
        transform: sectionVisible ? `translateY(${sectionOffset * 0.5}px)` : 'translateY(0px)',
        transition: 'transform 0.6s ease-out'
      }}
      data-testid="regional-structure-section"
    >
      {/* Background overlay if image exists */}
      {backgroundImage && (
        <div className="absolute inset-0 bg-white/80"></div>
      )}
      
      {/* Admin Controls */}
      {isAdminMode && (
        <div className="absolute top-4 right-4 z-10">
          <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="bg-white/90 hover:bg-white shadow-lg"
              >
                <ImageIcon className="w-4 h-4 mr-2" />
                Change Background
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Update Regional Structure Background</DialogTitle>
                <DialogDescription>
                  Upload an image to use as the background for the Regional Structure section.
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="regional-structure-upload">Select Image</Label>
                  <Input
                    id="regional-structure-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="mt-1"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Maximum file size: 5MB. Supported formats: JPG, PNG, GIF
                  </p>
                </div>
                
                {selectedFile && (
                  <div className="p-3 bg-gray-50 rounded border">
                    <p className="text-sm font-medium">Selected file:</p>
                    <p className="text-xs text-gray-600">{selectedFile.name}</p>
                    <p className="text-xs text-gray-500">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                )}
                
                <div className="flex justify-between gap-2">
                  {backgroundImage && (
                    <Button 
                      variant="outline" 
                      onClick={handleRemoveBackground}
                      size="sm"
                    >
                      Remove Background
                    </Button>
                  )}
                  <div className="flex gap-2 ml-auto">
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setIsUploadDialogOpen(false);
                        setSelectedFile(null);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleUpload}
                      disabled={!selectedFile}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Upload
                    </Button>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      )}
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-yellow-500/20"></div>
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}></div>
      </div>

      <div className="container mx-auto px-6 relative z-5">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="p-3 bg-blue-500/20 rounded-xl">
              <MapPin className="h-8 w-8 text-blue-600" />
            </div>
            <h2 className="text-4xl font-bold text-gray-900">Regional Structure</h2>
          </div>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            The NKF operates through regional associations across Namibia's 14 regions, ensuring grassroots development and national representation
          </p>
        </div>

        {/* Regional Structure - Hover Expandable Card */}
        <Card 
          className={`group bg-gradient-to-br from-green-50/90 to-teal-50/90 backdrop-blur-sm border-green-200/30 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl overflow-hidden mb-8 cursor-pointer ${isLocked ? 'ring-2 ring-blue-500 scale-105 shadow-2xl' : ''}`}
          onClick={onLock}
          data-testid="regional-structure-card"
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl text-slate-800">
              <MapPin className="w-6 h-6 text-orange-600" />
              Regional Structure
              {isLocked && <span className="ml-2 text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full">Pinned</span>}
            </CardTitle>
            <CardDescription>
              The NKF operates through regional associations across Namibia's 14 regions, ensuring grassroots development and national representation
            </CardDescription>
          </CardHeader>
          <CardContent className="transition-all duration-500">
            {/* Condensed View - Show all regions as name-only cards */}
            <div className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3 ${isLocked ? 'hidden' : 'group-hover:hidden'}`}>
              {regions.map((region) => (
                <div 
                  key={region.id}
                  className="relative bg-white rounded-lg border border-gray-200 p-3 hover:shadow-lg transition-all duration-200 min-h-[60px] flex flex-col justify-center"
                  data-testid={`region-${region.id}`}
                >
                  {isAdminMode && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="absolute -top-1 -right-1 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleEditRegion(region)}
                      data-testid={`edit-region-${region.id}`}
                    >
                      <Edit3 className="w-2 h-2" />
                    </Button>
                  )}

                  {/* Region Name Only */}
                  <div className="text-center">
                    <h3 className="font-bold text-xs text-gray-900 leading-tight">{region.name}</h3>
                  </div>
                </div>
              ))}
            </div>

            {/* Expanded View - Show all regions on hover or when locked */}
            <div className={`${isLocked ? 'grid' : 'hidden group-hover:grid'} grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-500`}>
              {regions.map((region) => (
                <div 
                  key={region.id}
                  className="relative group/region bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-all duration-200"
                  data-testid={`region-expanded-${region.id}`}
                >
                  {isAdminMode && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="absolute -top-2 -right-2 rounded-full p-2 opacity-0 group-hover/region:opacity-100 transition-opacity"
                      onClick={() => handleEditRegion(region)}
                      data-testid={`edit-region-expanded-${region.id}`}
                    >
                      <Edit3 className="w-3 h-3" />
                    </Button>
                  )}

                  {/* Region Icon */}
                  <div className="flex justify-center mb-4">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white text-xl font-bold border-4 border-orange-300">
                      <MapPin className="w-8 h-8" />
                    </div>
                  </div>

                  {/* Region Details */}
                  <div className="text-center">
                    <h3 className="font-bold text-lg text-gray-900 mb-3">{region.name}</h3>
                    <div className="space-y-2">
                      <div className="flex items-center justify-center gap-2">
                        <Users className="h-4 w-4 text-blue-500" />
                        <span className="text-sm text-gray-600">
                          {region.affiliatedClubs} Clubs
                        </span>
                      </div>
                      <div className="flex items-center justify-center gap-2">
                        <Award className="h-4 w-4 text-yellow-500" />
                        <span className="text-sm text-gray-600">
                          {region.registeredAthletes} Athletes
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Hover Indicator */}
            <div className={`${isLocked ? 'hidden' : 'group-hover:hidden'} mt-4 text-center`}>
              <p className="text-sm text-gray-500 italic">Hover to view details, click to pin expanded view</p>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <p className="text-gray-400 text-sm">
            Hover to view detailed information for all 6 regional structures
          </p>
        </div>
      </div>

      {/* Edit Region Dialog */}
      <Dialog open={isRegionEditOpen} onOpenChange={setIsRegionEditOpen}>
        <DialogContent className="sm:max-w-md" data-testid="edit-region-dialog">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Edit Regional Structure
            </DialogTitle>
            <DialogDescription>
              Update the information for this regional structure.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateRegion} className="space-y-4">
            <div>
              <Label htmlFor="region-name">Region Name</Label>
              <Input
                id="region-name"
                name="name"
                defaultValue={regionToEdit?.name}
                required
                data-testid="input-region-name"
              />
            </div>
            <div>
              <Label htmlFor="affiliated-clubs">Affiliated Clubs</Label>
              <Input
                id="affiliated-clubs"
                name="affiliatedClubs"
                type="number"
                defaultValue={regionToEdit?.affiliatedClubs.toString()}
                required
                data-testid="input-affiliated-clubs"
              />
            </div>
            <div>
              <Label htmlFor="registered-athletes">Registered Athletes</Label>
              <Input
                id="registered-athletes"
                name="registeredAthletes"
                type="number"
                defaultValue={regionToEdit?.registeredAthletes.toString()}
                required
                data-testid="input-registered-athletes"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsRegionEditOpen(false)}
                data-testid="button-cancel-region-edit"
              >
                Cancel
              </Button>
              <Button type="submit" data-testid="button-save-region">
                Save Changes
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}