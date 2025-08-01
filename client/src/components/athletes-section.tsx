import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Users, Award, BookOpen, Settings, Key } from 'lucide-react';
import { useIntersectionParallax } from '@/hooks/use-parallax';
import FeaturedAthletes from '@/components/featured-athletes-simple';

interface AthletesSectionProps {
  isAdminMode?: boolean;
}

export default function AthletesSection({ isAdminMode = false }: AthletesSectionProps) {
  const { ref: programsRef, offset: programsOffset, isVisible: programsVisible } = useIntersectionParallax(0.2, 0.2);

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

  const getBadgeVariant = (type: string) => {
    switch (type) {
      case 'beginner':
        return 'bg-green-100 text-green-800';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-800';
      case 'advanced':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="relative">
      {/* Featured Athletes Section */}
      <FeaturedAthletes isAdminMode={isAdminMode} />

      {/* Development Programs Section */}
      <section className="py-16 bg-white relative overflow-hidden">
        {/* Floating background elements */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-20 left-20 w-64 h-64 bg-blue-200 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-red-200 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
        
        <div 
          ref={programsRef}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10"
          style={{
            transform: programsVisible ? `translateY(${programsOffset}px)` : 'translateY(0px)',
            willChange: 'transform'
          }}
        >
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Development Programs</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Comprehensive training programs designed to nurture talent and build excellence at every level of karate practice
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {programs.map((program) => {
              const IconComponent = program.icon;
              return (
                <Card key={program.id} className="hover:shadow-lg transition-shadow duration-300">
                  <CardHeader>
                    <div className={`w-12 h-12 rounded-lg ${program.iconBg} flex items-center justify-center mb-4`}>
                      <IconComponent className={`w-6 h-6 ${program.iconColor}`} />
                    </div>
                    <CardTitle className="text-xl mb-2">{program.title}</CardTitle>
                    <CardDescription className="text-gray-600 leading-relaxed">
                      {program.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {program.badges.map((badge, index) => (
                        <Badge
                          key={index}
                          variant="secondary"
                          className={`text-xs ${getBadgeVariant(badge.type)}`}
                        >
                          {badge.label}
                        </Badge>
                      ))}
                    </div>
                    <Button className="w-full bg-blue-600 hover:bg-blue-700">
                      Learn More
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}