import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useIntersectionParallax } from '@/hooks/use-parallax';
import { MapPin, Edit3, Users, Award } from 'lucide-react';

interface Region {
  id: string;
  name: string;
  affiliatedClubs: number;
  registeredAthletes: number;
}

interface RegionalStructureSectionProps {
  isAdminMode: boolean;
}

export default function RegionalStructureSection({ isAdminMode }: RegionalStructureSectionProps) {
  const { ref: sectionRef, offset: sectionOffset, isVisible: sectionVisible } = useIntersectionParallax(0.15, 0.3);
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

  const { toast } = useToast();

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
      className="py-20 bg-slate-900 relative overflow-hidden"
      style={{
        transform: sectionVisible ? `translateY(${sectionOffset * 0.5}px)` : 'translateY(0px)',
        transition: 'transform 0.6s ease-out'
      }}
      data-testid="regional-structure-section"
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-yellow-500/20"></div>
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}></div>
      </div>

      <div className="container mx-auto px-6 relative">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="p-3 bg-blue-500/20 rounded-xl">
              <MapPin className="h-8 w-8 text-blue-400" />
            </div>
            <h2 className="text-4xl font-bold text-white">Regional Structure</h2>
          </div>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            The NKF operates through regional associations across Namibia's 14 regions, ensuring grassroots development and national representation
          </p>
        </div>

        {/* Regional Structure Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-8">
          {regions.map((region) => (
            <div
              key={region.id}
              className="group relative"
              data-testid={`region-${region.id}`}
            >
              {/* Contracted State - Region Name Only */}
              <div className="transition-all duration-300 group-hover:opacity-0 group-hover:scale-95">
                <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-lg h-20 flex items-center justify-center text-center">
                  <CardContent className="p-3">
                    <h3 className="text-sm font-semibold text-slate-800 leading-tight">
                      {region.name}
                    </h3>
                  </CardContent>
                </Card>
              </div>

              {/* Expanded State - Full Regional Details */}
              <div className="absolute inset-0 opacity-0 scale-95 transition-all duration-300 group-hover:opacity-100 group-hover:scale-100 z-10">
                <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-xl h-auto min-h-40">
                  <CardContent className="p-4 text-center">
                    <div className="w-12 h-12 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-3">
                      <MapPin className="h-6 w-6" />
                    </div>
                    <h3 className="font-bold text-slate-800 text-sm mb-3 leading-tight">
                      {region.name}
                    </h3>
                    <div className="space-y-2 mb-3">
                      <div className="flex items-center justify-center gap-2">
                        <Users className="h-4 w-4 text-blue-500" />
                        <span className="text-xs text-slate-600">
                          {region.affiliatedClubs} Clubs
                        </span>
                      </div>
                      <div className="flex items-center justify-center gap-2">
                        <Award className="h-4 w-4 text-yellow-500" />
                        <span className="text-xs text-slate-600">
                          {region.registeredAthletes} Athletes
                        </span>
                      </div>
                    </div>
                    {isAdminMode && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditRegion(region)}
                        className="mt-2 text-xs"
                        data-testid={`edit-region-${region.id}`}
                      >
                        <Edit3 className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          ))}
        </div>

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