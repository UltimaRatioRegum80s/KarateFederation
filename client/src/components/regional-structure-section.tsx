import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useIntersectionParallax } from '@/hooks/use-parallax';
import { MapPin, Edit3, Users, Building } from 'lucide-react';

interface Region {
  id: string;
  name: string;
  affiliatedClubs: number;
  registeredAthletes: number;
}

interface RegionalStructureSectionProps {
  isAdminMode?: boolean;
}

export default function RegionalStructureSection({ isAdminMode = false }: RegionalStructureSectionProps) {
  const { ref: parallaxRef } = useIntersectionParallax();
  const { toast } = useToast();

  const [isRegionEditOpen, setIsRegionEditOpen] = useState(false);
  const [regionToEdit, setRegionToEdit] = useState<Region | null>(null);

  const [regions, setRegions] = useState<Region[]>([
    { id: '1', name: 'Khomas Region', affiliatedClubs: 15, registeredAthletes: 120 },
    { id: '2', name: 'Erongo Region', affiliatedClubs: 8, registeredAthletes: 65 },
    { id: '3', name: 'Oshana Region', affiliatedClubs: 12, registeredAthletes: 85 },
    { id: '4', name: 'Otjozondjupa Region', affiliatedClubs: 6, registeredAthletes: 45 },
    { id: '5', name: 'Hardap Region', affiliatedClubs: 4, registeredAthletes: 30 },
    { id: '6', name: 'Other Regions', affiliatedClubs: 25, registeredAthletes: 155 }
  ]);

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
      ref={parallaxRef}
      id="regional-structure" 
      className="py-20 bg-gradient-to-r from-slate-900 to-slate-800 text-white overflow-hidden relative"
    >
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-4">
            <MapPin className="w-8 h-8 text-orange-400" />
            <h2 className="text-4xl font-bold">Regional Structure</h2>
          </div>
          <p className="text-xl text-gray-300 max-w-4xl mx-auto">
            The NKF operates through regional associations across Namibia's 14 regions, ensuring grassroots development and national representation
          </p>
        </div>

        <Card className="bg-white/10 backdrop-blur-lg border-white/20">
          <CardHeader>
            <CardTitle className="text-white text-center">
              Regional Coverage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
              {regions.map((region) => (
                <div key={region.id} className="group relative">
                  <Card className="bg-white/20 border-white/30 transition-all duration-300 hover:bg-white/30 hover:scale-105">
                    <CardContent className="p-4 text-center">
                      <div className="w-12 h-12 rounded-lg bg-orange-600 flex items-center justify-center text-white font-bold text-xs mx-auto mb-2">
                        <MapPin className="w-6 h-6" />
                      </div>
                      <p className="text-white font-medium text-sm">{region.name}</p>
                      
                      {/* Expanded content on hover */}
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 mt-2 space-y-1">
                        <div className="flex items-center justify-center gap-1 text-blue-200 text-xs">
                          <Building className="w-3 h-3" />
                          <span>{region.affiliatedClubs} Clubs</span>
                        </div>
                        <div className="flex items-center justify-center gap-1 text-green-200 text-xs">
                          <Users className="w-3 h-3" />
                          <span>{region.registeredAthletes} Athletes</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  {isAdminMode && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleEditRegion(region)}
                    >
                      <Edit3 className="w-3 h-3" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
            
            <p className="text-center text-gray-400 text-sm italic">
              Hover to view detailed information for all 6 regional structures
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Edit Region Dialog */}
      <Dialog open={isRegionEditOpen} onOpenChange={setIsRegionEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Regional Structure</DialogTitle>
            <DialogDescription>Update regional information</DialogDescription>
          </DialogHeader>
          {regionToEdit && (
            <form onSubmit={handleUpdateRegion} className="space-y-4">
              <div>
                <Label htmlFor="region-name">Region Name</Label>
                <Input
                  id="region-name"
                  name="name"
                  defaultValue={regionToEdit.name}
                  required
                />
              </div>
              <div>
                <Label htmlFor="affiliated-clubs">Affiliated Clubs</Label>
                <Input
                  id="affiliated-clubs"
                  name="affiliatedClubs"
                  type="number"
                  defaultValue={regionToEdit.affiliatedClubs}
                  required
                />
              </div>
              <div>
                <Label htmlFor="registered-athletes">Registered Athletes</Label>
                <Input
                  id="registered-athletes"
                  name="registeredAthletes"
                  type="number"
                  defaultValue={regionToEdit.registeredAthletes}
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsRegionEditOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Update Region</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}