import { useParallax } from '@/hooks/use-parallax';

interface ParallaxLayerProps {
  children?: React.ReactNode;
  speed: number;
  className?: string;
  offset?: number;
  style?: React.CSSProperties;
}

export function ParallaxLayer({ children, speed, className = "", offset = 0, style }: ParallaxLayerProps) {
  const parallaxOffset = useParallax(speed);
  
  return (
    <div 
      className={className}
      style={{
        transform: `translateY(${parallaxOffset + offset}px)`,
        willChange: 'transform',
        ...style
      }}
    >
      {children}
    </div>
  );
}

interface MultiLayerParallaxProps {
  children: React.ReactNode;
  className?: string;
  backgroundLayers?: Array<{
    image: string;
    speed: number;
    opacity: number;
    className?: string;
  }>;
}

export default function MultiLayerParallax({ 
  children, 
  className = "", 
  backgroundLayers = [] 
}: MultiLayerParallaxProps) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Background layers */}
      {backgroundLayers.map((layer, index) => (
        <ParallaxLayer
          key={index}
          speed={layer.speed}
          className={`absolute inset-0 bg-cover bg-center bg-fixed ${layer.className || ''}`}
          style={{
            backgroundImage: `url('${layer.image}')`,
            opacity: layer.opacity,
            zIndex: index + 1
          }}
        />
      ))}
      
      {/* Content */}
      <div className="relative z-50">
        {children}
      </div>
    </div>
  );
}

// Floating parallax elements
interface FloatingElementProps {
  className?: string;
  speed?: number;
  delay?: number;
}

export function FloatingElement({ 
  className = "w-64 h-64 bg-blue-200 rounded-full blur-3xl", 
  speed = 0.1,
  delay = 0 
}: FloatingElementProps) {
  const parallaxOffset = useParallax(speed);
  
  return (
    <div 
      className={`absolute animate-pulse ${className}`}
      style={{
        transform: `translateY(${parallaxOffset}px)`,
        willChange: 'transform',
        animationDelay: `${delay}ms`
      }}
    />
  );
}