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
        <div className="bg-white rounded-2xl shadow-xl p-8 relative overflow-hidden">
          {/* Namibian flag inspired decoration */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-red-500 to-green-600"></div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div className="group">
              <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent mb-2 group-hover:from-yellow-500 group-hover:to-yellow-600 transition-all duration-300">
                {stats.affiliatedStyles}
              </div>
              <div className="text-gray-600">Affiliated Styles</div>
            </div>
            <div className="group">
              <div className="text-3xl font-bold bg-gradient-to-r from-red-500 to-red-600 bg-clip-text text-transparent mb-2 group-hover:from-yellow-500 group-hover:to-yellow-600 transition-all duration-300">
                {stats.registeredAthletes}
              </div>
              <div className="text-gray-600">Registered Athletes</div>
            </div>
            <div className="group">
              <div className="text-3xl font-bold bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent mb-2 group-hover:from-yellow-500 group-hover:to-yellow-600 transition-all duration-300">
                {stats.annualEvents}
              </div>
              <div className="text-gray-600">Annual Events</div>
            </div>
            <div className="group">
              <div className="text-3xl font-bold bg-gradient-to-r from-yellow-500 to-yellow-600 bg-clip-text text-transparent mb-2 group-hover:from-blue-600 group-hover:to-blue-700 transition-all duration-300">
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
