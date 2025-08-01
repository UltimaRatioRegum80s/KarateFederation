import { FederationStats } from '@shared/types';
import { useIntersectionParallax } from '@/hooks/use-parallax';

export default function StatsSection() {
  const stats: FederationStats = {
    affiliatedStyles: '15+',
    registeredAthletes: '500+',
    annualEvents: '25+',
    yearsExcellence: '50+'
  };

  const { ref: statsRef, offset, isVisible } = useIntersectionParallax(0.1, 0.3);

  return (
    <section className="bg-gradient-to-br from-yellow-100 to-amber-200 py-16 -mt-10 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div 
          ref={statsRef}
          className="bg-gradient-to-br from-yellow-50 to-amber-100/80 backdrop-blur-sm rounded-2xl shadow-xl p-8 transition-all duration-300 border border-yellow-300/50 transform hover:scale-105 hover:shadow-2xl cursor-pointer"
          style={{
            transform: isVisible ? `translateY(${offset}px)` : 'translateY(0px)',
            willChange: 'transform'
          }}
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {stats.affiliatedStyles}
              </div>
              <div className="text-gray-600">Affiliated Styles</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {stats.registeredAthletes}
              </div>
              <div className="text-gray-600">Registered Athletes</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {stats.annualEvents}
              </div>
              <div className="text-gray-600">Annual Events</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {stats.yearsExcellence}
              </div>
              <div className="text-gray-600">Years of Excellence</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
