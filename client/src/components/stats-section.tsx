import { FederationStats } from '@shared/types';

export default function StatsSection() {
  const stats: FederationStats = {
    affiliatedStyles: '15+',
    registeredAthletes: '500+',
    annualEvents: '25+',
    yearsExcellence: '50+'
  };

  return (
    <section className="bg-white py-16 -mt-10 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-xl p-8">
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
