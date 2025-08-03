import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useIntersectionParallax } from '@/hooks/use-parallax';
import { Globe, Edit3 } from 'lucide-react';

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
  isAdminMode?: boolean;
}

export default function OfficialAffiliationsSection({ isAdminMode = false }: OfficialAffiliationsSectionProps) {
  const { ref: parallaxRef } = useIntersectionParallax();
  const { toast } = useToast();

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

  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'national': return 'bg-blue-100 text-blue-800';
      case 'regional': return 'bg-green-100 text-green-800';
      case 'international': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <section 
      ref={parallaxRef}
      id="official-affiliations" 
      className="py-20 bg-gradient-to-r from-blue-50 to-indigo-100 overflow-hidden relative"
    >
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Globe className="w-8 h-8 text-blue-600" />
            <h2 className="text-4xl font-bold text-gray-900">Official Affiliations</h2>
          </div>
          <p className="text-xl text-gray-600 max-w-4xl mx-auto">
            NKF maintains official membership and recognition with national, regional, and international karate organizations
          </p>
        </div>

        <Card className="bg-white/80 backdrop-blur-lg border-gray-200">
          <CardHeader>
            <CardTitle className="text-gray-900 text-center">
              Partnership Organizations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-6">
              {affiliations.map((affiliation) => (
                <div key={affiliation.id} className="group relative">
                  <Card className="bg-white border-gray-200 transition-all duration-300 hover:shadow-lg hover:scale-105">
                    <CardContent className="p-6 text-center">
                      {affiliation.logoUrl ? (
                        <div className="w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                          <img 
                            src={affiliation.logoUrl} 
                            alt={affiliation.name}
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                      ) : (
                        <div className="w-16 h-16 rounded-lg bg-gray-200 flex items-center justify-center text-gray-500 font-bold text-lg mx-auto mb-3">
                          {affiliation.name.charAt(0)}
                        </div>
                      )}
                      
                      {/* Expanded content on hover */}
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <p className="font-medium text-gray-900 text-sm mb-2">{affiliation.name}</p>
                        <Badge className={`text-xs ${getTypeColor(affiliation.type)}`}>
                          {affiliation.type}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                  
                  {isAdminMode && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleEditAffiliation(affiliation)}
                    >
                      <Edit3 className="w-3 h-3" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
            
            <p className="text-center text-gray-500 text-sm italic">
              Hover to view detailed information for all 6 official affiliations
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Edit Affiliation Dialog */}
      <Dialog open={isAffiliationEditOpen} onOpenChange={setIsAffiliationEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Official Affiliation</DialogTitle>
            <DialogDescription>Update affiliation information</DialogDescription>
          </DialogHeader>
          {affiliationToEdit && (
            <form onSubmit={handleUpdateAffiliation} className="space-y-4">
              <div>
                <Label htmlFor="affiliation-name">Organization Name</Label>
                <Input
                  id="affiliation-name"
                  name="name"
                  defaultValue={affiliationToEdit.name}
                  required
                />
              </div>
              <div>
                <Label htmlFor="affiliation-type">Type</Label>
                <Input
                  id="affiliation-type"
                  name="type"
                  defaultValue={affiliationToEdit.type}
                  required
                />
              </div>
              <div>
                <Label htmlFor="affiliation-logo">Logo URL (Optional)</Label>
                <Input
                  id="affiliation-logo"
                  name="logoUrl"
                  defaultValue={affiliationToEdit.logoUrl || ''}
                  placeholder="https://example.com/logo.png"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsAffiliationEditOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Update Affiliation</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}