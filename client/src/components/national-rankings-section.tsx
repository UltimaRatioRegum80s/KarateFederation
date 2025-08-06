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
  isExpanded: boolean;
  onToggle: () => void;
}

export default function NationalRankingsSection({ isExpanded, onToggle }: NationalRankingsSectionProps) {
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
            { rank: 1, name: 'Jason Shikongo', points: 980, club: 'Windhoek Karate Club' },
            { rank: 2, name: 'Paulus Nghipandulwa', points: 920, club: 'Ongwediva Dojo' },
            { rank: 3, name: 'Andre Kamati', points: 880, club: 'Walvis Bay Dojo' },
            { rank: 4, name: 'Benjamin Tjiveze', points: 840, club: 'Swakopmund Karate' }
          ]
        },
        {
          name: 'Kata Female',
          athletes: [
            { rank: 1, name: 'Sylvia Nangula', points: 950, club: 'Oshakati Karate' },
            { rank: 2, name: 'Natasha Kamwi', points: 890, club: 'Windhoek Karate Club' },
            { rank: 3, name: 'Loide Shikongo', points: 860, club: 'Katima Mulilo Karate' },
            { rank: 4, name: 'Hilma Nghiwete', points: 820, club: 'Walvis Bay Dojo' }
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
            { rank: 1, name: 'Fillemon Nangolo', points: 1050, club: 'Windhoek Karate Club' },
            { rank: 2, name: 'Albertus Shikongo', points: 1000, club: 'Ongwediva Dojo' },
            { rank: 3, name: 'Petrus Kamati', points: 950, club: 'Walvis Bay Dojo' },
            { rank: 4, name: 'Simon Tjiveze', points: 900, club: 'Swakopmund Karate' }
          ]
        },
        {
          name: 'Kumite Female -55kg',
          athletes: [
            { rank: 1, name: 'Angelina Nangula', points: 1020, club: 'Oshakati Karate' },
            { rank: 2, name: 'Bertha Kamwi', points: 980, club: 'Windhoek Karate Club' },
            { rank: 3, name: 'Martha Shikongo', points: 940, club: 'Katima Mulilo Karate' },
            { rank: 4, name: 'Susanna Nghiwete', points: 900, club: 'Walvis Bay Dojo' }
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
            { rank: 1, name: 'Junior Nangombe', points: 750, club: 'Windhoek Karate Club' },
            { rank: 2, name: 'Hosea Shikomba', points: 720, club: 'Ongwediva Dojo' },
            { rank: 3, name: 'Nikodemus Katamba', points: 690, club: 'Walvis Bay Dojo' },
            { rank: 4, name: 'Immanuel Mukuve', points: 660, club: 'Swakopmund Karate' }
          ]
        },
        {
          name: 'Kata Female',
          athletes: [
            { rank: 1, name: 'Tusnelde Kamati', points: 730, club: 'Oshakati Karate' },
            { rank: 2, name: 'Irene Nangula', points: 700, club: 'Windhoek Karate Club' },
            { rank: 3, name: 'Paulina Shikongo', points: 670, club: 'Katima Mulilo Karate' },
            { rank: 4, name: 'Ndeshi Nghiwete', points: 640, club: 'Walvis Bay Dojo' }
          ]
        }
      ]
    }
  ];

  // Auto-rotate carousel when expanded
  useEffect(() => {
    if (!isExpanded) return;
    
    const interval = setInterval(() => {
      setCurrentCardIndex((prevIndex) => (prevIndex + 1) % rankingCards.length);
    }, 4000); // Rotate every 4 seconds

    return () => clearInterval(interval);
  }, [isExpanded, rankingCards.length]);

  const nextCard = () => {
    setCurrentCardIndex((prevIndex) => (prevIndex + 1) % rankingCards.length);
  };

  const prevCard = () => {
    setCurrentCardIndex((prevIndex) => 
      prevIndex === 0 ? rankingCards.length - 1 : prevIndex - 1
    );
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Trophy className="w-5 h-5 text-yellow-500" />;
      case 2: return <Medal className="w-5 h-5 text-gray-400" />;
      case 3: return <Award className="w-5 h-5 text-amber-600" />;
      default: return <span className="w-5 h-5 flex items-center justify-center text-sm font-bold text-gray-500">#{rank}</span>;
    }
  };

  return (
    <div className="relative">
      {/* Collapsed State */}
      <div 
        className={`transition-all duration-300 cursor-pointer ${
          isExpanded ? 'opacity-0 h-0 overflow-hidden' : 'opacity-100 h-auto'
        }`}
        onClick={onToggle}
      >
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <Trophy className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-800 mb-2">National Athletes Rankings</h3>
            <p className="text-slate-600 text-sm max-w-md">
              Official rankings following WKF competition categories and scoring system
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {rankingCards.map((card, index) => (
                <Badge key={index} variant="outline" className={`${card.bgColor} ${card.color} border`}>
                  {card.displayName.replace(' Division', '')}
                </Badge>
              ))}
            </div>
            <p className="text-xs text-slate-500 mt-4 italic">Hover to access full rankings system with filters</p>
          </div>
        </div>
      </div>

      {/* Expanded State - Carousel */}
      <div 
        className={`transition-all duration-300 ${
          isExpanded ? 'opacity-100 h-auto' : 'opacity-0 h-0 overflow-hidden'
        }`}
      >
        <div className="py-16 relative">
          {/* Header */}
          <div className="text-center mb-8">
            <Trophy className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-slate-800 mb-2">Current Rankings Available</h3>
            <p className="text-slate-600">View rankings across all official WKF competition categories</p>
          </div>

          {/* Carousel Container */}
          <div className="relative max-w-4xl mx-auto">
            {/* Navigation Buttons */}
            <Button
              variant="outline"
              size="icon"
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white shadow-lg"
              onClick={prevCard}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white shadow-lg"
              onClick={nextCard}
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
                        <span className="text-2xl font-bold">{currentCard.displayName}</span>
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
                  onClick={() => setCurrentCardIndex(index)}
                />
              ))}
            </div>
          </div>

          {/* Close button */}
          <div className="text-center mt-8">
            <Button
              variant="outline"
              onClick={onToggle}
              className="px-6"
            >
              Close Rankings
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}