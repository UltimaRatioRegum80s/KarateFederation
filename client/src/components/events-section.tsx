import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Upload, Image as ImageIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import AdminEvents from '@/components/admin-events';

interface EventsSectionProps {
  isAdminMode?: boolean;
  backgroundImage?: string;
  onBackgroundImageUpload?: (imageFile: File) => void;
}

export default function EventsSection({ isAdminMode = false, backgroundImage, onBackgroundImageUpload }: EventsSectionProps) {
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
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
        description: "Events section background image has been updated"
      });
    }
  };

  const handleRemoveBackground = () => {
    if (onBackgroundImageUpload) {
      const emptyFile = new File([''], '', { type: 'text/plain' });
      onBackgroundImageUpload(emptyFile);
      toast({
        title: "Background Removed",
        description: "Events section background has been reset to white"
      });
    }
  };

  return (
    <div 
      className="relative min-h-[600px] bg-white bg-cover bg-center bg-no-repeat"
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
                <DialogTitle>Update Events Section Background</DialogTitle>
                <DialogDescription>
                  Upload an image to use as the background for the Events section.
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="events-upload">Select Image</Label>
                  <Input
                    id="events-upload"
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

      {/* Events Content - AdminEvents handles both regular and admin calendar views */}
      <div className="relative z-5">
        <AdminEvents isAdminMode={isAdminMode} />
      </div>
    </div>
  );
}