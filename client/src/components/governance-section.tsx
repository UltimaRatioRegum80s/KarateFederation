import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useIntersectionParallax } from '@/hooks/use-parallax';
import { Users, Award, MapPin, Edit3, Settings, Key, User, Globe, Building, Phone, Mail, Clock, Facebook, Twitter, Instagram } from 'lucide-react';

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
  logoUrl?: string;
}

interface Region {
  id: string;
  name: string;
  affiliatedClubs: number;
  registeredAthletes: number;
}

interface OfficeInfo {
  address: {
    building: string;
    street: string;
    city: string;
    postalCode: string;
  };
  phone: string;
  email: string;
  hours: {
    weekdays: string;
    saturday: string;
    sunday: string;
  };
  socialMedia: {
    facebook: string;
    twitter: string;
    instagram: string;
  };
}

export default function GovernanceSection() {
  const [adminMode, setAdminMode] = useState(false);
  const { ref: governanceRef, offset: governanceOffset, isVisible: governanceVisible } = useIntersectionParallax(0.15, 0.3);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [memberToEdit, setMemberToEdit] = useState<ExecutiveMember | null>(null);
  const [isAffiliationEditOpen, setIsAffiliationEditOpen] = useState(false);
  const [affiliationToEdit, setAffiliationToEdit] = useState<Affiliation | null>(null);
  const [isRegionEditOpen, setIsRegionEditOpen] = useState(false);
  const [regionToEdit, setRegionToEdit] = useState<Region | null>(null);
  const [isOfficeEditOpen, setIsOfficeEditOpen] = useState(false);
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

  const [affiliations, setAffiliations] = useState<Affiliation[]>([
    { id: '1', name: 'Namibia Sports Commission (NSC)', type: 'National' },
    { id: '2', name: 'Namibia National Olympic Committee', type: 'National' },
    { id: '3', name: 'Region 5 Karate Federation', type: 'Regional' },
    { id: '4', name: 'Union for African Karate Federations (UFAK)', type: 'International' },
    { id: '5', name: 'Commonwealth Karate Federation (CKF)', type: 'International' },
    { id: '6', name: 'World Karate Federation (WKF)', type: 'International' }
  ]);

  const [regions, setRegions] = useState<Region[]>([
    { id: '1', name: 'Khomas Region', affiliatedClubs: 15, registeredAthletes: 120 },
    { id: '2', name: 'Erongo Region', affiliatedClubs: 8, registeredAthletes: 65 },
    { id: '3', name: 'Oshana Region', affiliatedClubs: 12, registeredAthletes: 85 },
    { id: '4', name: 'Otjozondjupa Region', affiliatedClubs: 6, registeredAthletes: 45 },
    { id: '5', name: 'Hardap Region', affiliatedClubs: 4, registeredAthletes: 30 },
    { id: '6', name: 'Other Regions', affiliatedClubs: 25, registeredAthletes: 155 }
  ]);

  const [officeInfo, setOfficeInfo] = useState<OfficeInfo>({
    address: {
      building: 'Olympic House, Sport Commission Building',
      street: 'Cnr Uhland & Körner Street',
      city: 'Windhoek, Namibia',
      postalCode: 'Private Bag 13386'
    },
    phone: '+264 61 284 3700',
    email: 'info@namibiakarate.org.na',
    hours: {
      weekdays: 'Monday - Friday: 8:00 AM - 5:00 PM',
      saturday: 'Saturday: 8:00 AM - 12:00 PM',
      sunday: 'Sunday: Closed'
    },
    socialMedia: {
      facebook: 'https://facebook.com/NamibiaKarateFederation',
      twitter: 'https://twitter.com/NamibiaKarate',
      instagram: 'https://instagram.com/namibiakarate'
    }
  });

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
        description: 'Affiliation updated successfully' 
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
        affiliatedClubs: parseInt(formData.get('affiliatedClubs') as string) || 0,
        registeredAthletes: parseInt(formData.get('registeredAthletes') as string) || 0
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
        description: 'Region updated successfully' 
      });
    }
  };

  const handleEditOffice = () => {
    setIsOfficeEditOpen(true);
  };

  const handleUpdateOffice = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    const updatedOfficeInfo: OfficeInfo = {
      address: {
        building: formData.get('building') as string,
        street: formData.get('street') as string,
        city: formData.get('city') as string,
        postalCode: formData.get('postalCode') as string
      },
      phone: formData.get('phone') as string,
      email: formData.get('email') as string,
      hours: {
        weekdays: formData.get('weekdays') as string,
        saturday: formData.get('saturday') as string,
        sunday: formData.get('sunday') as string
      },
      socialMedia: {
        facebook: formData.get('facebook') as string,
        twitter: formData.get('twitter') as string,
        instagram: formData.get('instagram') as string
      }
    };

    setOfficeInfo(updatedOfficeInfo);
    setIsOfficeEditOpen(false);
    toast({ 
      title: 'Success', 
      description: 'Federation office information updated successfully' 
    });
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
    <section className="py-16 bg-slate-900 relative overflow-hidden">
      {/* Parallax background with governance/leadership theme */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-fixed opacity-15"
        style={{
          backgroundImage: `url('/attached_assets/image_1753996781588.png')`,
          transform: `translateY(${governanceOffset * 0.4}px)`,
          willChange: 'transform'
        }}
      />
      {/* Professional gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-800/90 via-blue-900/70 to-slate-900/95"></div>
      
      <div 
        ref={governanceRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10"
        style={{
          transform: governanceVisible ? `translateY(${governanceOffset}px)` : 'translateY(0px)',
          willChange: 'transform'
        }}
      >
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
          <h2 className="text-3xl font-bold text-white mb-4">Federation Governance</h2>
          <p className="text-lg text-gray-200 max-w-3xl mx-auto">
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

        {/* Executive Committee - Hover Expandable */}
        <Card className="group mb-12 bg-gradient-to-br from-green-50/90 to-emerald-50/90 backdrop-blur-sm border-green-200/30 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl overflow-hidden">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Users className="w-6 h-6 text-blue-600" />
              Executive Committee
            </CardTitle>
            <CardDescription>
              Current elected leadership serving the 2022-2026 term
            </CardDescription>
          </CardHeader>
          <CardContent className="transition-all duration-500">
            {/* Condensed View - Show only first 4 members */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 group-hover:hidden">
              {executiveCommittee.slice(0, 4).map((member) => (
                <div 
                  key={member.id} 
                  className="relative bg-white rounded-lg border border-gray-200 p-4 hover:shadow-lg transition-all duration-200"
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
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-sm font-bold border-2 border-blue-300">
                      {member.initials}
                    </div>
                  </div>

                  {/* Member Details */}
                  <div className="text-center">
                    <h3 className="font-bold text-sm text-gray-900 mb-1">{member.name}</h3>
                    <p className="text-xs font-medium text-blue-600">{member.position}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Expanded View - Show all members on hover */}
            <div className="hidden group-hover:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in duration-500">
              {executiveCommittee.map((member) => (
                <div 
                  key={member.id} 
                  className="relative group/member bg-white rounded-lg border border-gray-200 p-4 hover:shadow-lg transition-all duration-200"
                >
                  {adminMode && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="absolute -top-2 -right-2 rounded-full p-2 opacity-0 group-hover/member:opacity-100 transition-opacity"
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
            
            {/* Hover Indicator */}
            <div className="group-hover:hidden mt-4 text-center">
              <p className="text-sm text-gray-500 italic">Hover to view all {executiveCommittee.length} committee members</p>
            </div>
          </CardContent>
        </Card>

        {/* Official Affiliations - Hover Expandable */}
        <Card className="group bg-gradient-to-br from-amber-50/90 to-orange-50/90 backdrop-blur-sm border-amber-200/30 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl overflow-hidden">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Globe className="w-6 h-6 text-green-600" />
              Official Affiliations
            </CardTitle>
            <CardDescription>
              NKF maintains official membership and recognition with national, regional, and international karate organizations
            </CardDescription>
          </CardHeader>
          <CardContent className="transition-all duration-500">
            {/* Condensed View - Show only first 6 affiliations */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 group-hover:hidden">
              {affiliations.slice(0, 6).map((affiliation) => (
                <div 
                  key={affiliation.id}
                  className="relative bg-white rounded-lg border border-gray-200 p-4 hover:shadow-lg transition-all duration-200"
                >
                  {adminMode && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="absolute -top-2 -right-2 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleEditAffiliation(affiliation)}
                    >
                      <Edit3 className="w-3 h-3" />
                    </Button>
                  )}

                  {/* Organization Logo */}
                  <div className="flex justify-center mb-3">
                    {affiliation.logoUrl ? (
                      <img 
                        src={affiliation.logoUrl} 
                        alt={`${affiliation.name} logo`}
                        className="w-12 h-12 object-contain rounded-lg bg-gray-50 p-1"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          e.currentTarget.nextElementSibling?.setAttribute('style', 'display: flex;');
                        }}
                      />
                    ) : null}
                    <div 
                      className={`w-12 h-12 rounded-lg bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center text-white text-sm font-bold ${affiliation.logoUrl ? 'hidden' : 'flex'}`}
                    >
                      {affiliation.name.split(' ').map(word => word[0]).join('').substring(0, 3)}
                    </div>
                  </div>

                  {/* Affiliation Details */}
                  <div className="text-center">
                    <Badge variant="secondary" className={`text-xs mb-1 ${getBadgeColor(affiliation.type)}`}>
                      {affiliation.type}
                    </Badge>
                    <h4 className="font-semibold text-gray-900 text-xs leading-tight">
                      {affiliation.name}
                    </h4>
                  </div>
                </div>
              ))}
            </div>

            {/* Expanded View - Show all affiliations on hover */}
            <div className="hidden group-hover:grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
              {affiliations.map((affiliation) => (
                <div 
                  key={affiliation.id}
                  className="relative group/affiliation bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-all duration-200"
                >
                  {adminMode && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="absolute -top-2 -right-2 rounded-full p-2 opacity-0 group-hover/affiliation:opacity-100 transition-opacity"
                      onClick={() => handleEditAffiliation(affiliation)}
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
                    <Badge variant="secondary" className={`text-xs mb-2 ${getBadgeColor(affiliation.type)}`}>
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
            <div className="group-hover:hidden mt-4 text-center">
              <p className="text-sm text-gray-500 italic">Hover to view all {affiliations.length} official affiliations</p>
            </div>
          </CardContent>
        </Card>

        {/* Regional Structure - Hover Expandable */}
        <Card className="group mt-12 bg-gradient-to-br from-green-50/90 to-teal-50/90 backdrop-blur-sm border-green-200/30 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl overflow-hidden">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <MapPin className="w-6 h-6 text-orange-600" />
              Regional Structure
            </CardTitle>
            <CardDescription>
              The NKF operates through regional associations across Namibia's 14 regions, ensuring grassroots development and national representation
            </CardDescription>
          </CardHeader>
          <CardContent className="transition-all duration-500">
            {/* Condensed View - Show only first 6 regions */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 group-hover:hidden">
              {regions.slice(0, 6).map((region) => (
                <div 
                  key={region.id}
                  className="relative bg-white rounded-lg border border-gray-200 p-4 hover:shadow-lg transition-all duration-200"
                >
                  {adminMode && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="absolute -top-2 -right-2 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleEditRegion(region)}
                    >
                      <Edit3 className="w-3 h-3" />
                    </Button>
                  )}

                  {/* Region Details */}
                  <div>
                    <h4 className="font-bold text-sm text-gray-900 mb-2">{region.name}</h4>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-blue-600">{region.affiliatedClubs} Clubs</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-green-600">{region.registeredAthletes} Athletes</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Expanded View - Show all regions on hover */}
            <div className="hidden group-hover:grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
              {regions.map((region) => (
                <div 
                  key={region.id}
                  className="relative group/region bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-all duration-200"
                >
                  {adminMode && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="absolute -top-2 -right-2 rounded-full p-2 opacity-0 group-hover/region:opacity-100 transition-opacity"
                      onClick={() => handleEditRegion(region)}
                    >
                      <Edit3 className="w-3 h-3" />
                    </Button>
                  )}

                  {/* Region Details */}
                  <div>
                    <h4 className="font-bold text-lg text-gray-900 mb-4">{region.name}</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-blue-600">{region.affiliatedClubs} Affiliated Clubs</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-green-600">{region.registeredAthletes} Registered Athletes</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Hover Indicator */}
            <div className="group-hover:hidden mt-4 text-center">
              <p className="text-sm text-gray-500 italic">Hover to view all {regions.length} regional structures</p>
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

        {/* Edit Affiliation Dialog */}
        <Dialog open={isAffiliationEditOpen} onOpenChange={setIsAffiliationEditOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Official Affiliation</DialogTitle>
              <DialogDescription>
                Update affiliation details and add organization logo.
              </DialogDescription>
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
                  <select
                    id="affiliation-type"
                    name="type"
                    defaultValue={affiliationToEdit.type}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="National">National</option>
                    <option value="Regional">Regional</option>
                    <option value="International">International</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="affiliation-logo">Logo URL</Label>
                  <Input
                    id="affiliation-logo"
                    name="logoUrl"
                    type="url"
                    defaultValue={affiliationToEdit.logoUrl || ''}
                    placeholder="https://example.com/logo.png"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Enter the URL of the organization's logo image
                  </p>
                </div>
                {affiliationToEdit.logoUrl && (
                  <div>
                    <Label>Current Logo Preview</Label>
                    <div className="mt-2 p-2 border rounded-lg bg-gray-50">
                      <img 
                        src={affiliationToEdit.logoUrl} 
                        alt="Current logo"
                        className="w-16 h-16 object-contain mx-auto"
                        onError={(e) => {
                          e.currentTarget.src = '';
                          e.currentTarget.alt = 'Failed to load logo';
                        }}
                      />
                    </div>
                  </div>
                )}
                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsAffiliationEditOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Update Affiliation</Button>
                </div>
              </form>
            )}
          </DialogContent>
        </Dialog>

        {/* Edit Region Dialog */}
        <Dialog open={isRegionEditOpen} onOpenChange={setIsRegionEditOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Regional Structure</DialogTitle>
              <DialogDescription>
                Update regional information including clubs and athlete counts.
              </DialogDescription>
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
                    min="0"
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
                    min="0"
                    defaultValue={regionToEdit.registeredAthletes}
                    required
                  />
                </div>
                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsRegionEditOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Update Region</Button>
                </div>
              </form>
            )}
          </DialogContent>
        </Dialog>

        {/* Edit Office Dialog */}
        <Dialog open={isOfficeEditOpen} onOpenChange={setIsOfficeEditOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Federation Office Information</DialogTitle>
              <DialogDescription>
                Update contact details, address, office hours, and social media links.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleUpdateOffice} className="space-y-6">
              {/* Address Section */}
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900">Address</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="building">Building</Label>
                    <Input
                      id="building"
                      name="building"
                      defaultValue={officeInfo.address.building}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="street">Street</Label>
                    <Input
                      id="street"
                      name="street"
                      defaultValue={officeInfo.address.street}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      name="city"
                      defaultValue={officeInfo.address.city}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="postalCode">Postal Code</Label>
                    <Input
                      id="postalCode"
                      name="postalCode"
                      defaultValue={officeInfo.address.postalCode}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Contact Section */}
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900">Contact Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      name="phone"
                      defaultValue={officeInfo.phone}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      defaultValue={officeInfo.email}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Office Hours Section */}
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900">Office Hours</h4>
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="weekdays">Weekdays</Label>
                    <Input
                      id="weekdays"
                      name="weekdays"
                      defaultValue={officeInfo.hours.weekdays}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="saturday">Saturday</Label>
                    <Input
                      id="saturday"
                      name="saturday"
                      defaultValue={officeInfo.hours.saturday}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="sunday">Sunday</Label>
                    <Input
                      id="sunday"
                      name="sunday"
                      defaultValue={officeInfo.hours.sunday}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Social Media Section */}
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900">Social Media</h4>
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="facebook">Facebook URL</Label>
                    <Input
                      id="facebook"
                      name="facebook"
                      type="url"
                      defaultValue={officeInfo.socialMedia.facebook}
                    />
                  </div>
                  <div>
                    <Label htmlFor="twitter">Twitter URL</Label>
                    <Input
                      id="twitter"
                      name="twitter"
                      type="url"
                      defaultValue={officeInfo.socialMedia.twitter}
                    />
                  </div>
                  <div>
                    <Label htmlFor="instagram">Instagram URL</Label>
                    <Input
                      id="instagram"
                      name="instagram"
                      type="url"
                      defaultValue={officeInfo.socialMedia.instagram}
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsOfficeEditOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Update Office Information</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
}