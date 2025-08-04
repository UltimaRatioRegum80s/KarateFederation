import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Upload, X } from "lucide-react";

interface BackgroundUploaderProps {
  sectionId: string;
  currentImageUrl?: string;
  onImageUploaded?: (imageUrl: string) => void;
  className?: string;
}

export function BackgroundUploader({ 
  sectionId, 
  currentImageUrl, 
  onImageUploaded,
  className = "" 
}: BackgroundUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const uploadBackgroundMutation = useMutation({
    mutationFn: async (file: File) => {
      // Get upload URL
      const uploadRes = await apiRequest("POST", "/api/background-images/upload");
      const response = await uploadRes.json() as { uploadURL: string };

      // Upload file to object storage
      const uploadResponse = await fetch(response.uploadURL, {
        method: "PUT",
        body: file,
        headers: {
          "Content-Type": file.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error("Failed to upload file");
      }

      // Save to database
      const saveRes = await apiRequest("POST", "/api/background-images", {
        sectionId,
        imageURL: response.uploadURL.split('?')[0] // Remove query parameters
      });
      const saveResponse = await saveRes.json() as { imageUrl: string };

      return saveResponse.imageUrl;
    },
    onSuccess: (imageUrl) => {
      toast({
        title: "Success",
        description: "Background image uploaded successfully!",
      });
      onImageUploaded?.(imageUrl);
      queryClient.invalidateQueries({ queryKey: [`/api/background-images/${sectionId}`] });
    },
    onError: (error) => {
      console.error("Upload error:", error);
      toast({
        title: "Upload Failed",
        description: "Failed to upload background image. Please try again.",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsUploading(false);
    }
  });

  const deleteBackgroundMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/background-images/${sectionId}`);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Background image removed successfully!",
      });
      onImageUploaded?.("");
      queryClient.invalidateQueries({ queryKey: [`/api/background-images/${sectionId}`] });
    },
    onError: (error) => {
      console.error("Delete error:", error);
      toast({
        title: "Delete Failed",
        description: "Failed to remove background image. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Invalid File Type",
        description: "Please select a JPEG, PNG, or WebP image file.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      toast({
        title: "File Too Large",
        description: "Please select an image smaller than 10MB.",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    uploadBackgroundMutation.mutate(file);
  };

  const handleRemoveBackground = () => {
    deleteBackgroundMutation.mutate();
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center gap-2">
        <label htmlFor={`background-upload-${sectionId}`}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isUploading || uploadBackgroundMutation.isPending}
            className="cursor-pointer"
            data-testid={`button-upload-background-${sectionId}`}
          >
            <Upload className="w-4 h-4 mr-2" />
            {isUploading ? "Uploading..." : "Change Background"}
          </Button>
        </label>
        
        {currentImageUrl && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRemoveBackground}
            disabled={deleteBackgroundMutation.isPending}
            className="text-red-600 hover:text-red-700"
            data-testid={`button-remove-background-${sectionId}`}
          >
            <X className="w-4 h-4 mr-2" />
            Remove
          </Button>
        )}
      </div>

      <input
        id={`background-upload-${sectionId}`}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        onChange={handleFileSelect}
        className="hidden"
        data-testid={`input-background-upload-${sectionId}`}
      />

      {currentImageUrl && (
        <div className="text-xs text-gray-500">
          Background image active
        </div>
      )}
    </div>
  );
}