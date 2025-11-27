import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useIntersectionParallax } from '@/hooks/use-parallax';
import { Users, Edit3, User, Upload, Image as ImageIcon } from 'lucide-react';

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
  backgroundImage?: string;
  onBackgroundImageUpload?: (imageFile: File) => void;
  isLocked?: boolean;
  onLock?: () => void;
}

export default function ExecutiveCommitteeSection({ isAdminMode, backgroundImage, onBackgroundImageUpload, isLocked = false, onLock }: ExecutiveCommitteeSectionProps) {
  const { ref: sectionRef, offset: sectionOffset, isVisible: sectionVisible } = useIntersectionParallax(0.15, 0.3);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [memberToEdit, setMemberToEdit] = useState<ExecutiveMember | null>(null);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  
  const [executiveCommittee, setExecutiveCommittee] = useState<ExecutiveMember[]>([
    {
      id: '1',
      name: 'De Wet Moolman',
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
        description: "Executive Committee background image has been updated"
      });
    }
  };

  const handleRemoveBackground = () => {
    if (onBackgroundImageUpload) {
      const emptyFile = new File([''], '', { type: 'text/plain' });
      onBackgroundImageUpload(emptyFile);
      toast({
        title: "Background Removed",
        description: "Executive Committee background has been reset to white"
      });
    }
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

  return (
    <section 
      ref={sectionRef}
      className="py-20 bg-white bg-cover bg-center bg-no-repeat relative overflow-hidden min-h-[600px]"
      style={{
        backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined,
        transform: sectionVisible ? `translateY(${sectionOffset * 0.5}px)` : 'translateY(0px)',
        transition: 'transform 0.6s ease-out'
      }}
      data-testid="executive-committee-section"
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
                <DialogTitle>Update Executive Committee Background</DialogTitle>
                <DialogDescription>
                  Upload an image to use as the background for the Executive Committee section.
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="exec-committee-upload">Select Image</Label>
                  <Input
                    id="exec-committee-upload"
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
              <Users className="h-8 w-8 text-blue-400" />
            </div>
            <h2 className="text-4xl font-bold text-gray-900">Executive Committee</h2>
          </div>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Current elected leadership serving the 2022-2026 term
          </p>
        </div>

        {/* Executive Committee - Hover Expandable Card */}
        <Card 
          className={`group bg-gradient-to-br from-green-50/90 to-emerald-50/90 backdrop-blur-sm border-green-200/30 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl overflow-hidden mb-8 cursor-pointer ${isLocked ? 'ring-2 ring-blue-500 scale-105 shadow-2xl' : ''}`}
          onClick={onLock}
          data-testid="executive-committee-card"
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl text-slate-800">
              <Users className="w-6 h-6 text-blue-600" />
              Executive Committee
              {isLocked && <span className="ml-2 text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full">Pinned</span>}
            </CardTitle>
            <CardDescription>
              Current elected leadership serving the 2022-2026 term
            </CardDescription>
          </CardHeader>
          <CardContent className="transition-all duration-500">
            {/* Condensed View - Show all 8 members as thin name-only cards */}
            <div className={`grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 ${isLocked ? 'hidden' : 'group-hover:hidden'}`}>
              {executiveCommittee.map((member) => (
                <div 
                  key={member.id} 
                  className="relative bg-white rounded-lg border border-gray-200 p-3 hover:shadow-lg transition-all duration-200 min-h-[80px] flex flex-col justify-center"
                  data-testid={`exec-member-${member.id}`}
                >
                  {isAdminMode && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="absolute -top-1 -right-1 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleEditMember(member)}
                      data-testid={`edit-member-${member.id}`}
                    >
                      <Edit3 className="w-2 h-2" />
                    </Button>
                  )}
                  
                  {/* Member Avatar - Smaller */}
                  <div className="flex justify-center mb-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-xs font-bold border border-blue-300">
                      {member.initials}
                    </div>
                  </div>

                  {/* Member Name Only */}
                  <div className="text-center">
                    <h3 className="font-bold text-xs text-gray-900 leading-tight">{member.name}</h3>
                  </div>
                </div>
              ))}
            </div>

            {/* Expanded View - Show all members on hover or when locked */}
            <div className={`${isLocked ? 'grid' : 'hidden group-hover:grid'} grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in duration-500`}>
              {executiveCommittee.map((member) => (
                <div 
                  key={member.id} 
                  className="relative group/member bg-white rounded-lg border border-gray-200 p-4 hover:shadow-lg transition-all duration-200"
                  data-testid={`exec-member-expanded-${member.id}`}
                >
                  {isAdminMode && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="absolute -top-2 -right-2 rounded-full p-2 opacity-0 group-hover/member:opacity-100 transition-opacity"
                      onClick={() => handleEditMember(member)}
                      data-testid={`edit-member-expanded-${member.id}`}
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
            <div className={`${isLocked ? 'hidden' : 'group-hover:hidden'} mt-4 text-center`}>
              <p className="text-sm text-gray-500 italic">Hover to view details, click to pin expanded view</p>
            </div>
          </CardContent>
        </Card>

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