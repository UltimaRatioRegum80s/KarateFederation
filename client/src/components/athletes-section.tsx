import { Users, Award, BookOpen, Zap } from 'lucide-react';
import { Athlete } from '@shared/types';

export default function AthletesSection() {
  const featuredAthletes: Athlete[] = [
    {
      id: '1',
      name: 'Johan Smith',
      achievement: 'National Champion 2024',
      discipline: 'Kumite +84kg',
      initials: 'JS'
    },
    {
      id: '2',
      name: 'Maria Uukule',
      achievement: 'Regional Champion 2024',
      discipline: 'Kata Senior',
      initials: 'MU'
    },
    {
      id: '3',
      name: 'Peter Nehale',
      achievement: 'Youth Champion 2024',
      discipline: 'Kumite U18',
      initials: 'PN'
    },
    {
      id: '4',
      name: 'Sarah Amukwata',
      achievement: 'Rising Star 2024',
      discipline: 'Kata U16',
      initials: 'SA'
    }
  ];

  const programs = [
    {
      id: '1',
      title: 'Youth Development Program',
      description: 'Structured pathway for young athletes aged 6-18, focusing on fundamental skills, discipline, and character development',
      icon: Users,
      iconColor: 'text-green-600',
      iconBg: 'bg-green-100',
      badges: [
        { label: 'Ages 6-12', type: 'beginner' },
        { label: 'Ages 13-15', type: 'intermediate' },
        { label: 'Ages 16-18', type: 'advanced' }
      ]
    },
    {
      id: '2',
      title: 'Elite Performance Squad',
      description: 'High-performance training for competitive athletes preparing for national and international competitions',
      icon: Award,
      iconColor: 'text-blue-600',
      iconBg: 'bg-blue-100',
      badges: [
        { label: 'National Team', type: 'advanced' },
        { label: 'International Prep', type: 'advanced' }
      ]
    },
    {
      id: '3',
      title: 'Coach Education Program',
      description: 'Comprehensive training and certification programs for coaches at all levels, ensuring quality instruction nationwide',
      icon: BookOpen,
      iconColor: 'text-purple-600',
      iconBg: 'bg-purple-100',
      badges: [
        { label: 'Level 1', type: 'beginner' },
        { label: 'Level 2', type: 'intermediate' },
        { label: 'Master Coach', type: 'advanced' }
      ]
    }
  ];

  return (
    <section id="athletes" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Athlete Development</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Supporting athletes through comprehensive development pathways and programs from grassroots to elite levels
          </p>
        </div>

        {/* Development Programs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {programs.map((program) => {
            const IconComponent = program.icon;
            return (
              <div key={program.id} className="bg-gray-50 rounded-xl p-6 card-hover">
                <div className={`w-12 h-12 ${program.iconBg} rounded-lg flex items-center justify-center mb-4`}>
                  <IconComponent className={`w-6 h-6 ${program.iconColor}`} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{program.title}</h3>
                <p className="text-gray-600 mb-4">{program.description}</p>
                <div className="flex flex-wrap gap-2">
                  {program.badges.map((badge, index) => (
                    <span
                      key={index}
                      className={`program-badge ${badge.type}`}
                    >
                      {badge.label}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Featured Athletes */}
        <div className="bg-gray-50 rounded-xl p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-8 text-center">Featured Athletes</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredAthletes.map((athlete) => (
              <div key={athlete.id} className="text-center">
                <div className="w-24 h-24 bg-blue-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <span className="text-white text-2xl font-bold">{athlete.initials}</span>
                </div>
                <h4 className="font-bold text-gray-900">{athlete.name}</h4>
                <p className="text-sm text-gray-600">{athlete.achievement}</p>
                <p className="text-xs text-blue-600">{athlete.discipline}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
