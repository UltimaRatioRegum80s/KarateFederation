import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useIntersectionParallax } from '@/hooks/use-parallax';
import { Users, Edit3 } from 'lucide-react';

interface ExecutiveMember {
  id: string;
  name: string;
  position: string;
  organization?: string;
  term: string;
  initials: string;
}

interface ExecutiveCommitteeSectionProps {
  isAdminMode?: boolean;
}

export default function ExecutiveCommitteeSection({ isAdminMode = false }: ExecutiveCommitteeSectionProps) {
  const { ref: parallaxRef } = useIntersectionParallax();
  const { toast } = useToast();

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [memberToEdit, setMemberToEdit] = useState<ExecutiveMember | null>(null);

  const [executiveCommittee, setExecutiveCommittee] = useState<ExecutiveMember[]>([
    {
      id: '1',
      name: 'DeWet Moolman',
      position: 'President',
      term: '2022-2026',
      initials: 'DM'
    },
    {
      id: '2',
      name: 'Marchelle de Jager',
      position: 'Secretary General',
      term: '2022-2026',
      initials: 'MJ'
    },
    {
      id: '3',
      name: 'Heinrich Hellmann',
      position: 'Goju Kai Representative',
      organization: 'Goju Kai',
      term: '2022-2026',
      initials: 'HH'
    },
    {
      id: '4',
      name: 'Sam Ekandjo',
      position: 'TOGKF Representative',
      organization: 'TOGKF',
      term: '2022-2026',
      initials: 'SE'
    },
    {
      id: '5',
      name: 'Damian Kapinga',
      position: 'Karate Zen Representative',
      organization: 'Karate Zen',
      term: '2022-2026',
      initials: 'DK'
    },
    {
      id: '6',
      name: 'Bonnie Kabozu',
      position: 'Ryushinkan Representative',
      organization: 'Ryushinkan',
      term: '2022-2026',
      initials: 'BK'
    },
    {
      id: '7',
      name: 'Theresa Swart',
      position: 'JSKA Namibia Representative',
      organization: 'JSKA Namibia',
      term: '2022-2026',
      initials: 'TS'
    },
    {
      id: '8',
      name: 'Nico Maritz',
      position: 'IOGKF Representative',
      organization: 'IOGKF',
      term: '2022-2026',
      initials: 'NM'
    }
  ]);

  const handleEditMember = (member: ExecutiveMember) => {
    setMemberToEdit(member);
    setIsEditDialogOpen(true);
  };

  const handleUpdateMember = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    if (memberToEdit) {
      const updatedMember: ExecutiveMember = {
        ...memberToEdit,
        name: formData.get('name') as string,
        position: formData.get('position') as string,
        organization: formData.get('organization') as string || undefined,
        term: formData.get('term') as string,
        initials: formData.get('initials') as string
      };

      setExecutiveCommittee(prev => 
        prev.map(member => 
          member.id === memberToEdit.id ? updatedMember : member
        )
      );

      setIsEditDialogOpen(false);
      setMemberToEdit(null);
      toast({ 
        title: 'Success', 
        description: 'Executive committee member updated successfully' 
      });
    }
  };

  return (
    <section 
      ref={parallaxRef}
      id="executive-committee" 
      className="py-20 bg-gradient-to-r from-slate-900 to-slate-800 text-white overflow-hidden relative"
    >
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Users className="w-8 h-8 text-blue-400" />
            <h2 className="text-4xl font-bold">Executive Committee</h2>
          </div>
          <p className="text-xl text-gray-300 max-w-4xl mx-auto">
            Current elected leadership serving the 2022-2026 term
          </p>
        </div>

        <Card className="bg-white/10 backdrop-blur-lg border-white/20">
          <CardHeader>
            <CardTitle className="text-white text-center">
              Federation Leadership
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 mb-6">
              {executiveCommittee.map((member) => (
                <div key={member.id} className="group relative">
                  <Card className="bg-white/20 border-white/30 transition-all duration-300 hover:bg-white/30 hover:scale-105">
                    <CardContent className="p-4 text-center">
                      <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-lg mx-auto mb-2">
                        {member.initials}
                      </div>
                      <p className="text-white font-medium text-sm">{member.name}</p>
                      
                      {/* Expanded content on hover */}
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 mt-2">
                        <p className="text-blue-200 text-xs font-medium">{member.position}</p>
                        {member.organization && (
                          <p className="text-gray-300 text-xs">{member.organization}</p>
                        )}
                        <p className="text-gray-400 text-xs mt-1">{member.term}</p>
                      </div>
                    </CardContent>
                  </Card>
                  
                  {isAdminMode && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleEditMember(member)}
                    >
                      <Edit3 className="w-3 h-3" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
            
            <p className="text-center text-gray-400 text-sm italic">
              Hover to view detailed information for all 8 committee members
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Edit Member Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Executive Member</DialogTitle>
            <DialogDescription>Update committee member information</DialogDescription>
          </DialogHeader>
          {memberToEdit && (
            <form onSubmit={handleUpdateMember} className="space-y-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  name="name"
                  defaultValue={memberToEdit.name}
                  required
                />
              </div>
              <div>
                <Label htmlFor="position">Position</Label>
                <Input
                  id="position"
                  name="position"  
                  defaultValue={memberToEdit.position}
                  required
                />
              </div>
              <div>
                <Label htmlFor="organization">Organization (Optional)</Label>
                <Input
                  id="organization"
                  name="organization"
                  defaultValue={memberToEdit.organization || ''}
                />
              </div>
              <div>
                <Label htmlFor="term">Term</Label>
                <Input
                  id="term"
                  name="term"
                  defaultValue={memberToEdit.term}
                  required
                />
              </div>
              <div>
                <Label htmlFor="initials">Initials</Label>
                <Input
                  id="initials"
                  name="initials"
                  defaultValue={memberToEdit.initials}
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Update Member</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}