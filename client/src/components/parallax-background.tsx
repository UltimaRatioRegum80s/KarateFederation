import { useParallax } from '@/hooks/use-parallax';

interface ParallaxBackgroundProps {
  children: React.ReactNode;
  className?: string;
  speed?: number;
  elements?: Array<{
    size: string;
    color: string;
    position: string;
    delay?: string;
  }>;
}

export default function ParallaxBackground({ 
  children, 
  className = "", 
  speed = 0.3,
  elements = [
    { size: "w-64 h-64", color: "bg-blue-200", position: "top-20 left-20" },
    { size: "w-80 h-80", color: "bg-purple-200", position: "bottom-20 right-20", delay: "delay-500" }
  ]
}: ParallaxBackgroundProps) {
  const parallaxOffset = useParallax(speed);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Parallax floating elements */}
      <div 
        className="absolute inset-0 opacity-5"
        style={{
          transform: `translateY(${parallaxOffset}px)`,
          willChange: 'transform'
        }}
      >
        {elements.map((element, index) => (
          <div 
            key={index}
            className={`absolute ${element.size} ${element.color} ${element.position} rounded-full blur-3xl animate-pulse ${element.delay || ''}`}
          />
        ))}
      </div>
      
      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}

// Pre-defined element configurations for different sections
export const heroElements = [
  { size: "w-96 h-96", color: "bg-blue-300", position: "top-10 right-10", delay: "delay-300" },
  { size: "w-64 h-64", color: "bg-yellow-300", position: "bottom-32 left-10", delay: "delay-700" },
  { size: "w-48 h-48", color: "bg-red-300", position: "top-1/2 left-1/2", delay: "delay-1000" }
];

export const eventsElements = [
  { size: "w-72 h-72", color: "bg-green-200", position: "top-16 left-16" },
  { size: "w-56 h-56", color: "bg-orange-200", position: "bottom-32 right-32", delay: "delay-500" }
];

export const athletesElements = [
  { size: "w-64 h-64", color: "bg-purple-200", position: "top-20 right-20" },
  { size: "w-80 h-80", color: "bg-cyan-200", position: "bottom-16 left-16", delay: "delay-800" }
];