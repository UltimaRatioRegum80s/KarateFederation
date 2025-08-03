import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useIntersectionParallax } from '@/hooks/use-parallax';
import { Users, Edit3, User } from 'lucide-react';

interface ExecutiveMember {
  id: string;
  name: string;
  position: string;
  organization?: string;
  term: string;
  initials: string;
}

interface ExecutiveCommitteeSectionProps {
  isAdminMode: boolean;
}

export default function ExecutiveCommitteeSection({ isAdminMode }: ExecutiveCommitteeSectionProps) {
  const { ref: sectionRef, offset: sectionOffset, isVisible: sectionVisible } = useIntersectionParallax(0.15, 0.3);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [memberToEdit, setMemberToEdit] = useState<ExecutiveMember | null>(null);
  
  const [executiveCommittee, setExecutiveCommittee] = useState<ExecutiveMember[]>([
    {
      id: '1',
      name: 'Darrius Mostert',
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

  const { toast } = useToast();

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
      ref={sectionRef}
      className="py-20 bg-slate-900 relative overflow-hidden"
      style={{
        transform: sectionVisible ? `translateY(${sectionOffset * 0.5}px)` : 'translateY(0px)',
        transition: 'transform 0.6s ease-out'
      }}
      data-testid="executive-committee-section"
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
              <Users className="h-8 w-8 text-blue-400" />
            </div>
            <h2 className="text-4xl font-bold text-white">Executive Committee</h2>
          </div>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Current elected leadership serving the 2022-2026 term
          </p>
        </div>

        {/* Executive Committee Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 mb-8">
          {executiveCommittee.map((member) => (
            <div
              key={member.id}
              className="group relative"
              data-testid={`exec-member-${member.id}`}
            >
              {/* Contracted State - Thin Name-Only Card */}
              <div className="transition-all duration-300 group-hover:opacity-0 group-hover:scale-95">
                <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-lg h-16 flex items-center justify-center text-center">
                  <CardContent className="p-2">
                    <p className="text-sm font-semibold text-slate-800 leading-tight">
                      {member.name}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Expanded State - Full Details */}
              <div className="absolute inset-0 opacity-0 scale-95 transition-all duration-300 group-hover:opacity-100 group-hover:scale-100 z-10">
                <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-xl h-auto min-h-32">
                  <CardContent className="p-4 text-center">
                    <div className="w-12 h-12 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-3">
                      {member.initials}
                    </div>
                    <h3 className="font-bold text-slate-800 text-sm mb-1 leading-tight">
                      {member.name}
                    </h3>
                    <p className="text-xs text-slate-600 mb-2 leading-tight">
                      {member.position}
                    </p>
                    {member.organization && (
                      <Badge variant="secondary" className="text-xs mb-2">
                        {member.organization}
                      </Badge>
                    )}
                    <p className="text-xs text-slate-500">
                      {member.term}
                    </p>
                    {isAdminMode && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditMember(member)}
                        className="mt-2 text-xs"
                        data-testid={`edit-member-${member.id}`}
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
            Hover to view detailed information for all 8 committee members
          </p>
        </div>
      </div>

      {/* Edit Member Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-md" data-testid="edit-member-dialog">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Edit Committee Member
            </DialogTitle>
            <DialogDescription>
              Update the information for this executive committee member.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateMember} className="space-y-4">
            <div>
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                name="name"
                defaultValue={memberToEdit?.name}
                required
                data-testid="input-member-name"
              />
            </div>
            <div>
              <Label htmlFor="position">Position</Label>
              <Input
                id="position"
                name="position"
                defaultValue={memberToEdit?.position}
                required
                data-testid="input-member-position"
              />
            </div>
            <div>
              <Label htmlFor="organization">Organization (Optional)</Label>
              <Input
                id="organization"
                name="organization"
                defaultValue={memberToEdit?.organization || ''}
                data-testid="input-member-organization"
              />
            </div>
            <div>
              <Label htmlFor="term">Term</Label>
              <Input
                id="term"
                name="term"
                defaultValue={memberToEdit?.term}
                required
                data-testid="input-member-term"
              />
            </div>
            <div>
              <Label htmlFor="initials">Initials</Label>
              <Input
                id="initials"
                name="initials"
                defaultValue={memberToEdit?.initials}
                maxLength={3}
                required
                data-testid="input-member-initials"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditDialogOpen(false)}
                data-testid="button-cancel-edit"
              >
                Cancel
              </Button>
              <Button type="submit" data-testid="button-save-member">
                Save Changes
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}