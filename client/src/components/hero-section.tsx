import { useScrollTo } from '@/hooks/use-scroll';
import { useParallax } from '@/hooks/use-parallax';
import karateCompetition from '@assets/maxresdefault_1754258408801.jpg';

export default function HeroSection() {
  const { scrollToSection } = useScrollTo();
  const parallaxOffset = useParallax(0.3);

  return (
    <section id="home" className="relative pt-16 pb-20 overflow-hidden min-h-[600px]">
      {/* Parallax Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-75 ease-out"
        style={{
          backgroundImage: `url(${karateCompetition})`,
          backgroundPosition: 'center center',
          transform: `translateY(${parallaxOffset}px)`,
          willChange: 'transform'
        }}
      >
        {/* Overlay for better text readability */}
        <div className="absolute inset-0 bg-black bg-opacity-40"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 relative z-10">
        <div className="text-center animate-fade-in">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 drop-shadow-lg">
            Namibia Karate Federation
          </h1>
          <p className="text-xl md:text-2xl text-white mb-8 max-w-3xl mx-auto drop-shadow-md">
            Building champions, developing character, and uniting communities through the art of karate
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a 
              href="/register/athlete"
              className="px-8 py-4 rounded-lg font-semibold transition-all transform hover:scale-105 shadow-lg text-center text-white hover:opacity-90"
              style={{ backgroundColor: 'hsl(var(--nkf-emerald))' }}
            >
              Register as Athlete
            </a>
            <a 
              href="/register/event"
              className="border-2 text-white px-8 py-4 rounded-lg font-semibold transition-all transform hover:scale-105 text-center hover:text-white"
              style={{ 
                borderColor: 'hsl(var(--nkf-gold))',
                '--hover-bg': 'hsl(var(--nkf-gold))'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = 'hsl(var(--nkf-gold))'}
              onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
            >
              Register for Events
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
