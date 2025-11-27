import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useIntersectionParallax } from '@/hooks/use-parallax';
import { Globe, Edit3, Building } from 'lucide-react';

// Import organization logos
import nscLogo from '@/assets/nsc-logo.jpg';
import nnocLogo from '@/assets/nnoc-logo.jpg';
import region5Logo from '@/assets/region5-logo.png';
import ufakLogo from '@/assets/ufak-logo.jpg';
import commonwealthLogo from '@/assets/commonwealth-karate-logo.png';
import wkfLogo from '@/assets/wkf-logo.jpg';

interface Affiliation {
  id: string;
  name: string;
  type: string;
  logoUrl?: string;
}

interface OfficialAffiliationsSectionProps {
  isAdminMode: boolean;
  isLocked?: boolean;
  onLock?: () => void;
}

export default function OfficialAffiliationsSection({ isAdminMode, isLocked = false, onLock }: OfficialAffiliationsSectionProps) {
  const { ref: sectionRef, offset: sectionOffset, isVisible: sectionVisible } = useIntersectionParallax(0.15, 0.3);
  const [isAffiliationEditOpen, setIsAffiliationEditOpen] = useState(false);
  const [affiliationToEdit, setAffiliationToEdit] = useState<Affiliation | null>(null);

  const [affiliations, setAffiliations] = useState<Affiliation[]>([
    { 
      id: '1', 
      name: 'Namibia Sports Commission (NSC)', 
      type: 'National',
      logoUrl: nscLogo
    },
    { 
      id: '2', 
      name: 'Namibia National Olympic Committee', 
      type: 'National',
      logoUrl: nnocLogo
    },
    { 
      id: '3', 
      name: 'Region 5 Karate Federation', 
      type: 'Regional',
      logoUrl: region5Logo
    },
    { 
      id: '4', 
      name: 'Union for African Karate Federations (UFAK)', 
      type: 'International',
      logoUrl: ufakLogo
    },
    { 
      id: '5', 
      name: 'Commonwealth Karate Federation (CKF)', 
      type: 'International',
      logoUrl: commonwealthLogo
    },
    { 
      id: '6', 
      name: 'World Karate Federation (WKF)', 
      type: 'International',
      logoUrl: wkfLogo
    }
  ]);

  const { toast } = useToast();

  const handleEditAffiliation = (affiliation: Affiliation) => {
    setAffiliationToEdit(affiliation);
    setIsAffiliationEditOpen(true);
  };

  const handleUpdateAffiliation = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    if (affiliationToEdit) {
      const updatedAffiliation: Affiliation = {
        ...affiliationToEdit,
        name: formData.get('name') as string,
        type: formData.get('type') as string,
        logoUrl: formData.get('logoUrl') as string || undefined
      };

      setAffiliations(prev => 
        prev.map(affiliation => 
          affiliation.id === affiliationToEdit.id ? updatedAffiliation : affiliation
        )
      );

      setIsAffiliationEditOpen(false);
      setAffiliationToEdit(null);
      toast({ 
        title: 'Success', 
        description: 'Official affiliation updated successfully' 
      });
    }
  };

  return (
    <section 
      ref={sectionRef}
      className="py-20 relative overflow-hidden min-h-[600px]"
      style={{
        backgroundColor: '#0A1F44',
        transform: sectionVisible ? `translateY(${sectionOffset * 0.5}px)` : 'translateY(0px)',
        transition: 'transform 0.6s ease-out'
      }}
      data-testid="official-affiliations-section"
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-yellow-500/10"></div>
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%230066cc' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}></div>
      </div>

      <div className="container mx-auto px-6 relative">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="p-3 bg-blue-500/20 rounded-xl">
              <Globe className="h-8 w-8 text-blue-400" />
            </div>
            <h2 className="text-4xl font-bold text-white">Official Affiliations</h2>
          </div>
          <p className="text-xl text-gray-200 max-w-3xl mx-auto">
            NKF maintains official partnerships and recognition with national, regional, and international karate organizations
          </p>
        </div>

        {/* Official Affiliations - Hover Expandable Card */}
        <Card 
          className={`group bg-gradient-to-br from-amber-50/90 to-orange-50/90 backdrop-blur-sm border-amber-200/30 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl overflow-hidden mb-8 cursor-pointer ${isLocked ? 'ring-2 ring-blue-500 scale-105 shadow-2xl' : ''}`}
          onClick={onLock}
          data-testid="official-affiliations-card"
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl text-slate-800">
              <Globe className="w-6 h-6 text-green-600" />
              Official Affiliations
              {isLocked && <span className="ml-2 text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full">Pinned</span>}
            </CardTitle>
            <CardDescription>
              NKF maintains official membership and recognition with national, regional, and international karate organizations
            </CardDescription>
          </CardHeader>
          <CardContent className="transition-all duration-500">
            {/* Condensed View - Show all affiliations as logo-only cards */}
            <div className={`grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 ${isLocked ? 'hidden' : 'group-hover:hidden'}`}>
              {affiliations.map((affiliation) => (
                <div 
                  key={affiliation.id}
                  className="relative bg-white rounded-lg border border-gray-200 p-3 hover:shadow-lg transition-all duration-200 min-h-[80px] flex flex-col justify-center"
                  data-testid={`affiliation-${affiliation.id}`}
                >
                  {isAdminMode && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="absolute -top-1 -right-1 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleEditAffiliation(affiliation)}
                      data-testid={`edit-affiliation-${affiliation.id}`}
                    >
                      <Edit3 className="w-2 h-2" />
                    </Button>
                  )}

                  {/* Organization Logo Only */}
                  <div className="flex justify-center">
                    {affiliation.logoUrl ? (
                      <img 
                        src={affiliation.logoUrl} 
                        alt={`${affiliation.name} logo`}
                        className="w-10 h-10 object-contain rounded-lg bg-gray-50 p-1"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          e.currentTarget.nextElementSibling?.setAttribute('style', 'display: flex;');
                        }}
                      />
                    ) : null}
                    <div 
                      className={`w-10 h-10 rounded-lg bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center text-white text-xs font-bold ${affiliation.logoUrl ? 'hidden' : 'flex'}`}
                    >
                      {affiliation.name.split(' ').map(word => word[0]).join('').substring(0, 3)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Expanded View - Show all affiliations on hover or when locked */}
            <div className={`${isLocked ? 'grid' : 'hidden group-hover:grid'} grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-500`}>
              {affiliations.map((affiliation) => (
                <div 
                  key={affiliation.id}
                  className="relative group/affiliation bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-all duration-200"
                  data-testid={`affiliation-expanded-${affiliation.id}`}
                >
                  {isAdminMode && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="absolute -top-2 -right-2 rounded-full p-2 opacity-0 group-hover/affiliation:opacity-100 transition-opacity"
                      onClick={() => handleEditAffiliation(affiliation)}
                      data-testid={`edit-affiliation-expanded-${affiliation.id}`}
                    >
                      <Edit3 className="w-3 h-3" />
                    </Button>
                  )}

                  {/* Organization Logo */}
                  <div className="flex justify-center mb-4">
                    {affiliation.logoUrl ? (
                      <img 
                        src={affiliation.logoUrl} 
                        alt={`${affiliation.name} logo`}
                        className="w-16 h-16 object-contain rounded-lg bg-gray-50 p-2"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          e.currentTarget.nextElementSibling?.setAttribute('style', 'display: flex;');
                        }}
                      />
                    ) : null}
                    <div 
                      className={`w-16 h-16 rounded-lg bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center text-white text-lg font-bold ${affiliation.logoUrl ? 'hidden' : 'flex'}`}
                    >
                      {affiliation.name.split(' ').map(word => word[0]).join('').substring(0, 3)}
                    </div>
                  </div>

                  {/* Affiliation Details */}
                  <div className="text-center">
                    <Badge 
                      variant={affiliation.type === 'International' ? 'default' : 
                               affiliation.type === 'Regional' ? 'secondary' : 'outline'}
                      className="text-xs mb-2"
                    >
                      {affiliation.type}
                    </Badge>
                    <h4 className="font-semibold text-gray-900 text-sm leading-tight">
                      {affiliation.name}
                    </h4>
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
          <p className="text-slate-500 text-sm">
            Hover to view detailed information for all 6 official affiliations
          </p>
        </div>
      </div>

      {/* Edit Affiliation Dialog */}
      <Dialog open={isAffiliationEditOpen} onOpenChange={setIsAffiliationEditOpen}>
        <DialogContent className="sm:max-w-md" data-testid="edit-affiliation-dialog">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Edit Official Affiliation
            </DialogTitle>
            <DialogDescription>
              Update the information for this official affiliation.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateAffiliation} className="space-y-4">
            <div>
              <Label htmlFor="affiliation-name">Organization Name</Label>
              <Input
                id="affiliation-name"
                name="name"
                defaultValue={affiliationToEdit?.name}
                required
                data-testid="input-affiliation-name"
              />
            </div>
            <div>
              <Label htmlFor="affiliation-type">Type</Label>
              <Input
                id="affiliation-type"
                name="type"
                defaultValue={affiliationToEdit?.type}
                required
                data-testid="input-affiliation-type"
              />
            </div>
            <div>
              <Label htmlFor="affiliation-logo">Logo URL (Optional)</Label>
              <Input
                id="affiliation-logo"
                name="logoUrl"
                defaultValue={affiliationToEdit?.logoUrl || ''}
                data-testid="input-affiliation-logo"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAffiliationEditOpen(false)}
                data-testid="button-cancel-affiliation-edit"
              >
                Cancel
              </Button>
              <Button type="submit" data-testid="button-save-affiliation">
                Save Changes
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}