import { useBackgroundImage } from "@/hooks/useBackgroundImage";
import { BackgroundUploader } from "@/components/BackgroundUploader";

interface SectionWithBackgroundProps {
  sectionId: string;
  isAdminMode?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function SectionWithBackground({ 
  sectionId, 
  isAdminMode = false, 
  children, 
  className = "min-h-[600px] py-16"
}: SectionWithBackgroundProps) {
  const { data: backgroundImage, isLoading } = useBackgroundImage(sectionId);

  const backgroundStyle = backgroundImage?.imageUrl ? {
    backgroundImage: `url(${backgroundImage.imageUrl})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat'
  } : {};

  return (
    <div className={`relative ${className}`} style={backgroundStyle}>
      {/* Overlay for readability if background image exists */}
      {backgroundImage?.imageUrl && (
        <div className="absolute inset-0 bg-black/20"></div>
      )}
      
      {/* Admin controls */}
      {isAdminMode && (
        <div className="absolute top-4 right-4 z-10">
          <BackgroundUploader
            sectionId={sectionId}
            currentImageUrl={backgroundImage?.imageUrl}
            className="bg-white/90 backdrop-blur-sm rounded-lg p-2"
          />
        </div>
      )}
      
      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}