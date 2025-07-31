import { Calendar } from 'lucide-react';
import { Event } from '@shared/types';

export default function EventsSection() {
  const events: Event[] = [
    {
      id: '1',
      title: 'Youth Games 2025',
      date: 'July 2-6, 2025',
      type: 'Competition',
      description: 'National youth competition featuring athletes from across Namibia. Athletes will stay in the Athletes Village in Windhoek',
      gradientFrom: 'from-blue-500',
      gradientTo: 'to-purple-600',
      buttonColor: 'bg-blue-600 hover:bg-blue-700'
    },
    {
      id: '2',
      title: 'NKF Training Camps',
      date: 'June 14 & 21, 2025',
      type: 'Training',
      description: 'Intensive training sessions in Windhoek and Swakopmund to prepare athletes for upcoming competitions',
      gradientFrom: 'from-green-500',
      gradientTo: 'to-teal-600',
      buttonColor: 'bg-green-600 hover:bg-green-700'
    },
    {
      id: '3',
      title: '50Y Angola Independence Cup',
      date: '2025',
      type: 'International',
      description: 'International karate competition celebrating Angola\'s 50th independence anniversary in Luanda',
      gradientFrom: 'from-red-500',
      gradientTo: 'to-orange-600',
      buttonColor: 'bg-red-600 hover:bg-red-700'
    }
  ];

  const getTypeColor = (type: Event['type']) => {
    switch (type) {
      case 'Competition':
        return 'bg-blue-100 text-blue-800';
      case 'Training':
        return 'bg-green-100 text-green-800';
      case 'International':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleEventAction = (eventId: string) => {
    // TODO: Implement event details/registration logic
    console.log('Event action for:', eventId);
  };

  return (
    <section id="events" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Upcoming Events</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Stay updated with our latest competitions, training camps, and federation activities across Namibia
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {events.map((event) => (
            <div key={event.id} className="bg-white rounded-xl shadow-lg overflow-hidden card-hover">
              <div className={`h-48 bg-gradient-to-br ${event.gradientFrom} ${event.gradientTo} relative`}>
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-sm font-medium px-3 py-1 rounded-full ${getTypeColor(event.type)}`}>
                    {event.type}
                  </span>
                  <span className="text-gray-500 text-sm">{event.date}</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{event.title}</h3>
                <p className="text-gray-600 mb-4">{event.description}</p>
                <button 
                  onClick={() => handleEventAction(event.id)}
                  className={`w-full text-white py-2 rounded-lg transition-colors ${event.buttonColor}`}
                >
                  {event.type === 'Training' ? 'Register Now' : event.type === 'International' ? 'View Details' : 'Learn More'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Event Calendar Integration */}
        <div className="mt-16 bg-white rounded-xl shadow-lg p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Event Calendar</h3>
          <p className="text-gray-600 mb-6">
            Our interactive event calendar centralizes information on upcoming matches, tournaments, and events. Users can filter events by category and add them to personal calendars
          </p>
          <div className="bg-gray-50 rounded-lg p-6 text-center">
            <div className="text-gray-500 mb-4">
              <Calendar className="w-16 h-16 mx-auto mb-4" />
            </div>
            <p className="text-lg font-medium text-gray-700">Interactive Calendar Coming Soon</p>
            <p className="text-gray-500">Full event management and registration system</p>
          </div>
        </div>
      </div>
    </section>
  );
}
