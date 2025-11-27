import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Users, Award, BookOpen, Settings, Key, Edit3, Upload, Image as ImageIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

import FeaturedAthletes from '@/components/featured-athletes-simple';
import NationalRankingsSection from '@/components/national-rankings-section';

interface AthletesSectionProps {
  isAdminMode?: boolean;
  backgroundImage?: string;
  onBackgroundImageUpload?: (imageFile: File) => void;
  lockedSection?: string | null;
  onSectionLock?: (sectionId: string) => void;
}

export default function AthletesSection({ isAdminMode = false, backgroundImage, onBackgroundImageUpload, lockedSection, onSectionLock }: AthletesSectionProps) {
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { toast } = useToast();

  const programs = [
    {
      id: '1',
      title: 'Youth Development Program',
      description: 'Structured pathway for young athletes aged 6-18, focusing on fundamental skills, discipline, and character development',
      icon: Users,
      iconColor: 'text-green-600',
      iconBg: 'bg-green-100',
      badges: [
        { label: 'Ages 6-12', type: 'beginner' },
        { label: 'Ages 13-15', type: 'intermediate' },
        { label: 'Ages 16-18', type: 'advanced' }
      ]
    },
    {
      id: '2',
      title: 'Elite Performance Squad',
      description: 'High-performance training for competitive athletes preparing for national and international competitions',
      icon: Award,
      iconColor: 'text-blue-600',
      iconBg: 'bg-blue-100',
      badges: [
        { label: 'National Team', type: 'advanced' },
        { label: 'International Prep', type: 'advanced' }
      ]
    },
    {
      id: '3',
      title: 'Coach Education Program',
      description: 'Comprehensive training and certification programs for coaches at all levels, ensuring quality instruction nationwide',
      icon: BookOpen,
      iconColor: 'text-purple-600',
      iconBg: 'bg-purple-100',
      badges: [
        { label: 'Level 1', type: 'beginner' },
        { label: 'Level 2', type: 'intermediate' },
        { label: 'Master Coach', type: 'advanced' }
      ]
    }
  ];

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid File",
          description: "Please select an image file",
          variant: "destructive"
        });
        return;
      }
      
      // Validate file size (max 5MB)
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
        description: "Development Programs background image has been updated"
      });
    }
  };

  const handleRemoveBackground = () => {
    if (onBackgroundImageUpload) {
      // Pass empty file to remove background
      const emptyFile = new File([''], '', { type: 'text/plain' });
      onBackgroundImageUpload(emptyFile);
      toast({
        title: "Background Removed",
        description: "Development Programs background has been reset to white"
      });
    }
  };

  const getBadgeVariant = (type: string) => {
    switch (type) {
      case 'beginner':
        return 'bg-green-100 text-green-800';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-800';
      case 'advanced':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="relative">
      {/* Featured Athletes Section */}
      <FeaturedAthletes 
        isAdminMode={isAdminMode}
        isLocked={lockedSection === 'featured-athletes'}
        onLock={() => onSectionLock?.('featured-athletes')}
      />

      {/* Development Programs Section */}
      <section 
        className="py-16 bg-white bg-cover bg-center bg-no-repeat min-h-[600px] relative"
        style={{
          backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined
        }}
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
                  <DialogTitle>Update Development Programs Background</DialogTitle>
                  <DialogDescription>
                    Upload an image to use as the background for the Development Programs section.
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4 py-4">
                  <div>
                    <Label htmlFor="dev-programs-upload">Select Image</Label>
                    <Input
                      id="dev-programs-upload"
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-5">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Development Programs</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Comprehensive training programs designed to nurture talent and build excellence at every level of karate practice
            </p>
          </div>

          {/* Development Programs - Hover Expandable Card */}
          <Card 
            className={`group bg-gradient-to-br from-white/90 to-purple-50/90 backdrop-blur-sm border-purple-200/30 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl overflow-hidden cursor-pointer ${lockedSection === 'development-programs' ? 'ring-2 ring-blue-500 scale-105 shadow-2xl' : ''}`}
            onClick={() => onSectionLock?.('development-programs')}
            data-testid="development-programs-card"
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl text-gray-900">
                <BookOpen className="w-6 h-6 text-purple-600" />
                Development Programs
                {lockedSection === 'development-programs' && <span className="ml-2 text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full">Pinned</span>}
              </CardTitle>
              <CardDescription className="text-gray-600">
                Comprehensive training programs designed to nurture talent and build excellence at every level of karate practice
              </CardDescription>
            </CardHeader>
            <CardContent className="transition-all duration-500">
              {/* Condensed View - Show all 3 programs as icon/title-only cards */}
              <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 ${lockedSection === 'development-programs' ? 'hidden' : 'group-hover:hidden'}`}>
                {programs.map((program) => {
                  const IconComponent = program.icon;
                  return (
                    <div 
                      key={program.id}
                      className="relative bg-white rounded-lg border border-gray-200 p-4 hover:shadow-lg transition-all duration-200 min-h-[100px] flex flex-col justify-center"
                      data-testid={`program-${program.id}`}
                    >
                      {/* Program Icon */}
                      <div className="flex justify-center mb-3">
                        <div className={`w-12 h-12 rounded-lg ${program.iconBg} flex items-center justify-center`}>
                          <IconComponent className={`w-6 h-6 ${program.iconColor}`} />
                        </div>
                      </div>

                      {/* Program Title Only */}
                      <div className="text-center">
                        <h3 className="font-bold text-sm text-gray-900 leading-tight">{program.title}</h3>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Expanded View - Show all programs on hover or when locked */}
              <div className={`${lockedSection === 'development-programs' ? 'grid' : 'hidden group-hover:grid'} grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in fade-in duration-500`}>
                {programs.map((program) => {
                  const IconComponent = program.icon;
                  return (
                    <div 
                      key={program.id}
                      className="relative group/program bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-all duration-200"
                      data-testid={`program-expanded-${program.id}`}
                    >
                      {isAdminMode && (
                        <Button
                          size="sm"
                          variant="secondary"
                          className="absolute -top-2 -right-2 rounded-full p-2 opacity-0 group-hover/program:opacity-100 transition-opacity"
                          data-testid={`edit-program-${program.id}`}
                        >
                          <Edit3 className="w-3 h-3" />
                        </Button>
                      )}

                      {/* Program Icon */}
                      <div className="flex justify-center mb-4">
                        <div className={`w-16 h-16 rounded-lg ${program.iconBg} flex items-center justify-center`}>
                          <IconComponent className={`w-8 h-8 ${program.iconColor}`} />
                        </div>
                      </div>

                      {/* Program Details */}
                      <div className="text-center">
                        <h3 className="font-bold text-lg text-gray-900 mb-3">{program.title}</h3>
                        <p className="text-sm text-gray-600 leading-relaxed mb-4">
                          {program.description}
                        </p>
                        <div className="flex flex-wrap justify-center gap-2 mb-4">
                          {program.badges.map((badge, index) => (
                            <Badge
                              key={index}
                              variant="secondary"
                              className={`text-xs ${getBadgeVariant(badge.type)}`}
                            >
                              {badge.label}
                            </Badge>
                          ))}
                        </div>
                        <Button className="w-full bg-blue-600 hover:bg-blue-700">
                          Learn More
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {/* Hover Indicator */}
              <div className={`${lockedSection === 'development-programs' ? 'hidden' : 'group-hover:hidden'} mt-4 text-center`}>
                <p className="text-sm text-gray-200 italic">Hover to view details, click to pin expanded view</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* National Athletes Rankings Section */}
      <section className="py-8 bg-gradient-to-br from-slate-900 to-blue-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <NationalRankingsSection 
            isLocked={lockedSection === 'national-rankings'}
            onLock={() => onSectionLock?.('national-rankings')}
          />
        </div>
      </section>
    </div>
  );
}