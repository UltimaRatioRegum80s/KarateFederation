import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Users, Award, MapPin, Edit3, Settings, Key, User, Globe } from 'lucide-react';

interface ExecutiveMember {
  id: string;
  name: string;
  position: string;
  organization?: string;
  term: string;
  initials: string;
}

interface Affiliation {
  id: string;
  name: string;
  type: string;
}

export default function GovernanceSection() {
  const [adminMode, setAdminMode] = useState(false);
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

  const affiliations: Affiliation[] = [
    { id: '1', name: 'Namibia Sports Commission (NSC)', type: 'National' },
    { id: '2', name: 'Namibia National Olympic Committee', type: 'National' },
    { id: '3', name: 'Region 5 Karate Federation', type: 'Regional' },
    { id: '4', name: 'Union for African Karate Federations (UFAK)', type: 'International' },
    { id: '5', name: 'Commonwealth Karate Federation (CKF)', type: 'International' },
    { id: '6', name: 'World Karate Federation (WKF)', type: 'International' }
  ];

  const { toast } = useToast();

  const toggleAdminMode = () => {
    setAdminMode(!adminMode);
  };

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

  const getBadgeColor = (type: string) => {
    switch (type) {
      case 'National':
        return 'bg-blue-100 text-blue-800';
      case 'Regional':
        return 'bg-green-100 text-green-800';
      case 'International':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Admin Mode Toggle */}
        <div className="flex justify-end mb-8">
          <Button
            onClick={toggleAdminMode}
            variant={adminMode ? "default" : "outline"}
            size="sm"
            className={adminMode ? "bg-orange-600 hover:bg-orange-700" : ""}
          >
            {adminMode ? <Settings className="w-4 h-4 mr-2" /> : <Key className="w-4 h-4 mr-2" />}
            {adminMode ? 'Exit Governance Admin' : 'Governance Admin'}
          </Button>
        </div>

        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Federation Governance</h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Transparent leadership and democratic governance ensuring integrity and accountability in Namibian karate
          </p>
          {adminMode && (
            <div className="flex justify-center mt-6">
              <Badge variant="secondary" className="bg-orange-100 text-orange-800 px-4 py-2">
                <Settings className="w-4 h-4 mr-2" />
                Admin Mode - Executive Committee Management
              </Badge>
            </div>
          )}
        </div>

        {/* Executive Committee - Horizontal Layout */}
        <Card className="mb-12">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Users className="w-6 h-6 text-blue-600" />
              Executive Committee
            </CardTitle>
            <CardDescription>
              Current elected leadership serving the 2022-2026 term
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {executiveCommittee.map((member) => (
                <div 
                  key={member.id} 
                  className="relative group bg-white rounded-lg border border-gray-200 p-4 hover:shadow-lg transition-all duration-200"
                >
                  {adminMode && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="absolute -top-2 -right-2 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleEditMember(member)}
                    >
                      <Edit3 className="w-3 h-3" />
                    </Button>
                  )}
                  
                  {/* Member Avatar */}
                  <div className="flex justify-center mb-4">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-xl font-bold border-4 border-blue-300">
                      {member.initials}
                    </div>
                  </div>

                  {/* Member Details */}
                  <div className="text-center">
                    <h3 className="font-bold text-lg text-gray-900 mb-1">{member.name}</h3>
                    <p className="text-sm font-medium text-blue-600 mb-2">{member.position}</p>
                    {member.organization && (
                      <p className="text-xs text-gray-600 mb-2">{member.organization}</p>
                    )}
                    <Badge variant="outline" className="text-xs">
                      Term: {member.term}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Official Affiliations */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Globe className="w-6 h-6 text-green-600" />
              Official Affiliations
            </CardTitle>
            <CardDescription>
              Organizations and federations with which NKF maintains official partnerships
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {affiliations.map((affiliation) => (
                <div 
                  key={affiliation.id}
                  className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
                >
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 text-sm">{affiliation.name}</h4>
                  </div>
                  <Badge variant="secondary" className={`text-xs ${getBadgeColor(affiliation.type)}`}>
                    {affiliation.type}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Edit Member Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Executive Member</DialogTitle>
              <DialogDescription>
                Update committee member information and details.
              </DialogDescription>
            </DialogHeader>
            {memberToEdit && (
              <form onSubmit={handleUpdateMember} className="space-y-4">
                <div>
                  <Label htmlFor="name">Full Name</Label>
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
                    maxLength={3}
                    required
                  />
                </div>
                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Update Member</Button>
                </div>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
}