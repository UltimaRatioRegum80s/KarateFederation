import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, Medal, Award, Users, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface RankingCard {
  category: string;
  displayName: string;
  color: string;
  bgColor: string;
  icon: React.ComponentType<any>;
  divisions: {
    name: string;
    athletes: {
      rank: number;
      name: string;
      points: number;
      club: string;
    }[];
  }[];
}

interface NationalRankingsSectionProps {
  isLocked?: boolean;
  onLock?: () => void;
}

export default function NationalRankingsSection({ isLocked = false, onLock }: NationalRankingsSectionProps) {
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  
  // WKF Official Categories with mock top 4 data
  const rankingCards: RankingCard[] = [
    {
      category: 'Senior',
      displayName: 'Senior Division',
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50 border-yellow-200',
      icon: Trophy,
      divisions: [
        {
          name: 'Kata Male',
          athletes: [
            { rank: 1, name: 'Johannes Kowambo', points: 1250, club: 'Windhoek Karate Club' },
            { rank: 2, name: 'Andreas Shikongo', points: 1180, club: 'Walvis Bay Dojo' },
            { rank: 3, name: 'Samuel Nangolo', points: 1120, club: 'Oshakati Karate' },
            { rank: 4, name: 'Michael Tjiveze', points: 1080, club: 'Swakopmund Karate' }
          ]
        },
        {
          name: 'Kata Female',
          athletes: [
            { rank: 1, name: 'Maria Kamati', points: 1200, club: 'Windhoek Karate Club' },
            { rank: 2, name: 'Elizabeth Nangula', points: 1150, club: 'Ongwediva Dojo' },
            { rank: 3, name: 'Selma Nghiwete', points: 1100, club: 'Walvis Bay Dojo' },
            { rank: 4, name: 'Anna Shikongo', points: 1050, club: 'Katima Mulilo Karate' }
          ]
        },
        {
          name: 'Kumite Male -67kg',
          athletes: [
            { rank: 1, name: 'David Shikomba', points: 1300, club: 'Windhoek Karate Club' },
            { rank: 2, name: 'Peter Nangombe', points: 1220, club: 'Oshakati Karate' },
            { rank: 3, name: 'Joseph Katamba', points: 1180, club: 'Walvis Bay Dojo' },
            { rank: 4, name: 'Gabriel Mukuve', points: 1140, club: 'Swakopmund Karate' }
          ]
        }
      ]
    },
    {
      category: 'Junior',
      displayName: 'Junior Division',
      color: 'text-green-600',
      bgColor: 'bg-green-50 border-green-200',
      icon: Award,
      divisions: [
        {
          name: 'Kata Male',
          athletes: [
            { rank: 1, name: 'David Nghipangelwa', points: 950, club: 'Northern Warriors' },
            { rank: 2, name: 'Thomas Shaanika', points: 920, club: 'Windhoek Youth Dojo' },
            { rank: 3, name: 'Simon Nghaamwa', points: 890, club: 'Oshakati Young Lions' },
            { rank: 4, name: 'Lucas Amakali', points: 860, club: 'Walvis Bay Junior' }
          ]
        },
        {
          name: 'Kata Female',
          athletes: [
            { rank: 1, name: 'Anna Kapenda', points: 940, club: 'Rehoboth Karate Academy' },
            { rank: 2, name: 'Selma Hamunyela', points: 910, club: 'Eenhana Karate Club' },
            { rank: 3, name: 'Isabella Mukambi', points: 880, club: 'Katima Mulilo Karate' },
            { rank: 4, name: 'Christina Nghiwete', points: 850, club: 'Ongwediva Youth' }
          ]
        },
        {
          name: 'Kumite Male -55kg',
          athletes: [
            { rank: 1, name: 'Michael Uukule', points: 980, club: 'Rundu Martial Arts' },
            { rank: 2, name: 'Andreas Kamwi', points: 950, club: 'Windhoek Youth Dojo' },
            { rank: 3, name: 'Peter Shikongo', points: 920, club: 'Omuthiya Dojo' },
            { rank: 4, name: 'Samuel Hamunyela', points: 890, club: 'Northern Warriors' }
          ]
        }
      ]
    },
    {
      category: 'Under 21',
      displayName: 'Under 21 Division',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50 border-blue-200',
      icon: Medal,
      divisions: [
        {
          name: 'Kata Male',
          athletes: [
            { rank: 1, name: 'Gabriel Shikongo', points: 850, club: 'Windhoek Future Stars' },
            { rank: 2, name: 'Andreas Mukuve', points: 820, club: 'Swakopmund Rising' },
            { rank: 3, name: 'David Nangula', points: 790, club: 'Oshakati Elite' },
            { rank: 4, name: 'Thomas Kamati', points: 760, club: 'Walvis Bay U21' }
          ]
        },
        {
          name: 'Kata Female',
          athletes: [
            { rank: 1, name: 'Maria Nghipangelwa', points: 840, club: 'Northern Future' },
            { rank: 2, name: 'Elizabeth Shaanika', points: 810, club: 'Windhoek Academy' },
            { rank: 3, name: 'Selma Amakali', points: 780, club: 'Rehoboth Elite' },
            { rank: 4, name: 'Anna Mukambi', points: 750, club: 'Katima Future Stars' }
          ]
        }
      ]
    },
    {
      category: 'Cadet',
      displayName: 'Cadet Division',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50 border-purple-200',
      icon: Users,
      divisions: [
        {
          name: 'Kata Male',
          athletes: [
            { rank: 1, name: 'Samuel Tjiveze', points: 720, club: 'Windhoek Cadets' },
            { rank: 2, name: 'Michael Nghiwete', points: 690, club: 'Oshakati Young' },
            { rank: 3, name: 'David Katamba', points: 660, club: 'Swakopmund Cadets' },
            { rank: 4, name: 'Andreas Mukuve', points: 630, club: 'Walvis Bay Youth' }
          ]
        },
        {
          name: 'Kata Female',
          athletes: [
            { rank: 1, name: 'Christina Shikongo', points: 710, club: 'Northern Cadets' },
            { rank: 2, name: 'Isabella Nangula', points: 680, club: 'Windhoek Rising' },
            { rank: 3, name: 'Maria Hamunyela', points: 650, club: 'Ongwediva Cadets' },
            { rank: 4, name: 'Elizabeth Kapenda', points: 620, club: 'Rehoboth Youth' }
          ]
        }
      ]
    }
  ];

  // Auto-rotation every 4 seconds when expanded
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentCardIndex(prev => (prev + 1) % rankingCards.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [rankingCards.length]);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-5 h-5 text-yellow-500" />;
      case 2:
        return <Medal className="w-5 h-5 text-gray-400" />;
      case 3:
        return <Award className="w-5 h-5 text-amber-600" />;
      default:
        return <div className="w-5 h-5 rounded-full bg-slate-300 flex items-center justify-center text-xs font-bold text-slate-700">{rank}</div>;
    }
  };

  return (
    <Card 
      className={`group bg-gradient-to-br from-slate-900/90 to-blue-900/90 backdrop-blur-sm border-blue-200/30 text-white transition-all duration-500 transform hover:scale-105 hover:shadow-2xl overflow-hidden cursor-pointer ${isLocked ? 'ring-2 ring-blue-500 scale-105 shadow-2xl' : ''}`}
      onClick={onLock}
      data-testid="national-rankings-card"
    >
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-white">
          <Trophy className="w-6 h-6 text-yellow-400" />
          National Athletes Rankings
          {isLocked && <span className="ml-2 text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full">Pinned</span>}
        </CardTitle>
        <p className="text-blue-100">
          Official rankings following WKF competition categories and scoring system
        </p>
      </CardHeader>
      
      <CardContent className="transition-all duration-500">
        {/* Condensed View - Category Pills Only */}
        <div className={`${isLocked ? 'hidden' : 'group-hover:hidden'} transition-all duration-300`}>
          <div className="flex flex-wrap justify-center gap-3 mb-6">
            {rankingCards.map((card, index) => (
              <Badge 
                key={index} 
                variant="secondary" 
                className="bg-white/20 text-white border-white/30 hover:bg-white/30 px-4 py-2 text-sm"
              >
                {card.category}
              </Badge>
            ))}
          </div>
          
          {/* Hover Indicator */}
          <div className="text-center">
            <p className="text-sm text-blue-200 italic">Hover to view details, click to pin expanded view</p>
          </div>
        </div>

        {/* Expanded View - Full Rankings Carousel on Hover or when locked */}
        <div className={`${isLocked ? 'block' : 'hidden group-hover:block'} animate-in fade-in duration-500 transition-all duration-500`}>
          <div className="relative">
            {/* Navigation Controls */}
            <Button
              variant="outline"
              size="sm"
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/10 border-white/20 text-white hover:bg-white/20"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentCardIndex(prev => prev === 0 ? rankingCards.length - 1 : prev - 1);
              }}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>

            <Button
              variant="outline"
              size="sm" 
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/10 border-white/20 text-white hover:bg-white/20"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentCardIndex(prev => (prev + 1) % rankingCards.length);
              }}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>

            {/* Current Card */}
            <div className="px-12">
              {(() => {
                const currentCard = rankingCards[currentCardIndex];
                const IconComponent = currentCard.icon;
                return (
                  <Card className={`${currentCard.bgColor} border-2 shadow-lg`}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-3">
                        <IconComponent className={`w-8 h-8 ${currentCard.color}`} />
                        <span className="text-2xl font-bold text-slate-900">{currentCard.displayName}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {currentCard.divisions.map((division, divisionIndex) => (
                          <div key={divisionIndex} className="space-y-4">
                            <h4 className="text-lg font-semibold text-slate-800 border-b pb-2">
                              {division.name}
                            </h4>
                            <div className="space-y-3">
                              {division.athletes.map((athlete, athleteIndex) => (
                                <div key={athleteIndex} className="flex items-center justify-between bg-white/70 rounded-lg p-3 shadow-sm">
                                  <div className="flex items-center gap-3">
                                    {getRankIcon(athlete.rank)}
                                    <div>
                                      <div className="font-semibold text-slate-800">{athlete.name}</div>
                                      <div className="text-sm text-slate-600">{athlete.club}</div>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <div className="font-semibold text-slate-800">{athlete.points}</div>
                                    <div className="text-xs text-slate-500">points</div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                );
              })()}
            </div>

            {/* Carousel Indicators */}
            <div className="flex justify-center mt-6 gap-2">
              {rankingCards.map((_, index) => (
                <button
                  key={index}
                  className={`w-3 h-3 rounded-full transition-all duration-200 ${
                    index === currentCardIndex
                      ? `${rankingCards[index].color.replace('text-', 'bg-')}`
                      : 'bg-gray-300 hover:bg-gray-400'
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentCardIndex(index);
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}