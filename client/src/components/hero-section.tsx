import { useScrollTo } from '@/hooks/use-scroll';
import { Star, Trophy, Users, Globe } from 'lucide-react';

export default function HeroSection() {
  const { scrollToSection } = useScrollTo();

  return (
    <section id="home" className="hero-gradient pt-16 pb-20 relative">
      {/* Floating Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 text-yellow-300 opacity-20 animate-pulse">
          <Star className="w-8 h-8" fill="currentColor" />
        </div>
        <div className="absolute top-32 right-16 text-yellow-300 opacity-30 animate-bounce">
          <Trophy className="w-6 h-6" />
        </div>
        <div className="absolute bottom-40 left-20 text-white opacity-20 animate-pulse">
          <Users className="w-10 h-10" />
        </div>
        <div className="absolute bottom-32 right-10 text-yellow-300 opacity-25 animate-bounce">
          <Star className="w-6 h-6" fill="currentColor" />
        </div>
        <div className="absolute top-40 left-1/4 text-white opacity-15 animate-pulse">
          <Globe className="w-12 h-12" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 relative z-10">
        <div className="text-center animate-fade-in">
          {/* Flag-inspired accent */}
          <div className="inline-flex items-center justify-center mb-6">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-500 flex items-center justify-center shadow-lg">
              <Star className="w-8 h-8 text-blue-900" fill="currentColor" />
            </div>
          </div>

          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
            <span className="block">Namibia Karate</span>
            <span className="block bg-gradient-to-r from-yellow-300 to-yellow-400 bg-clip-text text-transparent">
              Federation
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto leading-relaxed">
            Promoting excellence in karate through strong governance, athlete development, 
            and transparent operations across the beautiful land of the brave
          </p>
          
          {/* Namibia-themed tagline */}
          <div className="mb-8">
            <p className="text-yellow-300 font-semibold text-lg">
              "Unity • Work • Progress" - Building Champions
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => scrollToSection('events')}
              className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-blue-900 px-8 py-4 rounded-xl font-bold text-lg hover:from-yellow-300 hover:to-yellow-400 transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              View Upcoming Events
            </button>
            <button 
              onClick={() => scrollToSection('athletes')}
              className="border-2 border-white text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-white hover:text-blue-900 transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              Athlete Registration
            </button>
          </div>
        </div>
      </div>

      {/* Namibian flag inspired decorative elements */}
      <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-600 via-red-500 to-green-600 opacity-80"></div>
    </section>
  );
}
