import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Trophy, Medal, Star, Crown, ChevronDown, ChevronUp, Filter, Download, Award } from 'lucide-react';

interface AthleteRanking {
  id: string;
  rank: number;
  name: string;
  age: number;
  category: string;
  division: string;
  weightClass?: string;
  gender: string;
  points: number;
  club: string;
  region: string;
  lastUpdated: string;
}

export default function CollapsibleRankings() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('Senior');
  const [selectedDivision, setSelectedDivision] = useState<string>('Kumite');
  const [selectedGender, setSelectedGender] = useState<string>('Male');
  const [selectedWeightClass, setSelectedWeightClass] = useState<string>('All');

  // Mock rankings data based on official WKF categories
  const rankings: AthleteRanking[] = [
    // Senior Male Kumite Rankings
    { id: '1', rank: 1, name: 'Johannes Shikongo', age: 24, category: 'Senior', division: 'Kumite', weightClass: '-67kg', gender: 'Male', points: 2850, club: 'Windhoek Karate Club', region: 'Khomas', lastUpdated: '2025-01-25' },
    { id: '2', rank: 2, name: 'Andreas Mukete', age: 27, category: 'Senior', division: 'Kumite', weightClass: '-67kg', gender: 'Male', points: 2720, club: 'Swakopmund Dojo', region: 'Erongo', lastUpdated: '2025-01-25' },
    { id: '3', rank: 3, name: 'Michael Hamutenya', age: 25, category: 'Senior', division: 'Kumite', weightClass: '-67kg', gender: 'Male', points: 2680, club: 'Oshakati Warriors', region: 'Oshana', lastUpdated: '2025-01-25' },
    { id: '4', rank: 4, name: 'Thomas Kamwi', age: 26, category: 'Senior', division: 'Kumite', weightClass: '-67kg', gender: 'Male', points: 2590, club: 'Gobabis Karate', region: 'Omaheke', lastUpdated: '2025-01-25' },
    { id: '5', rank: 5, name: 'Peter Shihepo', age: 23, category: 'Senior', division: 'Kumite', weightClass: '-67kg', gender: 'Male', points: 2510, club: 'Windhoek Karate Club', region: 'Khomas', lastUpdated: '2025-01-25' },
    
    // Senior Female Kumite Rankings
    { id: '6', rank: 1, name: 'Sarah Nghitevelwa', age: 22, category: 'Senior', division: 'Kumite', weightClass: '-55kg', gender: 'Female', points: 2780, club: 'Capital City Dojo', region: 'Khomas', lastUpdated: '2025-01-25' },
    { id: '7', rank: 2, name: 'Maria Uusiku', age: 25, category: 'Senior', division: 'Kumite', weightClass: '-55kg', gender: 'Female', points: 2650, club: 'Swakopmund Dojo', region: 'Erongo', lastUpdated: '2025-01-25' },
    { id: '8', rank: 3, name: 'Josephine Shikongo', age: 24, category: 'Senior', division: 'Kumite', weightClass: '-55kg', gender: 'Female', points: 2580, club: 'Northern Karate', region: 'Oshana', lastUpdated: '2025-01-25' },
    
    // Senior Male Kata Rankings
    { id: '11', rank: 1, name: 'Daniel Nghitevelwa', age: 28, category: 'Senior', division: 'Kata', gender: 'Male', points: 2950, club: 'Traditional Karate Center', region: 'Khomas', lastUpdated: '2025-01-25' },
    { id: '12', rank: 2, name: 'Samuel Kashululu', age: 25, category: 'Senior', division: 'Kata', gender: 'Male', points: 2870, club: 'Coastal Karate', region: 'Erongo', lastUpdated: '2025-01-25' },
    
    // Senior Female Kata Rankings  
    { id: '16', rank: 1, name: 'Anna Mukete', age: 24, category: 'Senior', division: 'Kata', gender: 'Female', points: 2820, club: 'Elite Karate Academy', region: 'Khomas', lastUpdated: '2025-01-25' },
    { id: '17', rank: 2, name: 'Grace Nashandi', age: 26, category: 'Senior', division: 'Kata', gender: 'Female', points: 2760, club: 'Swakopmund Dojo', region: 'Erongo', lastUpdated: '2025-01-25' },

    // Junior rankings examples
    { id: '21', rank: 1, name: 'Lucas Hamunyela', age: 17, category: 'Junior', division: 'Kumite', weightClass: '-61kg', gender: 'Male', points: 2380, club: 'Youth Karate Academy', region: 'Khomas', lastUpdated: '2025-01-25' },
    { id: '22', rank: 1, name: 'Naomi Shikongo', age: 16, category: 'Junior', division: 'Kumite', weightClass: '-53kg', gender: 'Female', points: 2420, club: 'Future Champions', region: 'Erongo', lastUpdated: '2025-01-25' },
    
    // Cadet rankings
    { id: '23', rank: 1, name: 'David Iipinge', age: 15, category: 'Cadet', division: 'Kumite', weightClass: '-50kg', gender: 'Male', points: 2200, club: 'Rising Stars', region: 'Khomas', lastUpdated: '2025-01-25' },
    { id: '24', rank: 1, name: 'Emma Nashandi', age: 14, category: 'Cadet', division: 'Kata', gender: 'Female', points: 2150, club: 'Young Warriors', region: 'Erongo', lastUpdated: '2025-01-25' }
  ];

  const weightClasses = {
    'Senior': {
      'Male': ['-60kg', '-67kg', '-75kg', '-84kg', '+84kg'],
      'Female': ['-50kg', '-55kg', '-61kg', '-68kg', '+68kg']
    },
    'Junior': {
      'Male': ['-55kg', '-61kg', '-68kg', '-76kg', '+76kg'],
      'Female': ['-48kg', '-53kg', '-59kg', '-66kg', '+66kg']
    },
    'Under 21': {
      'Male': ['-60kg', '-67kg', '-75kg', '-84kg', '+84kg'],
      'Female': ['-50kg', '-55kg', '-61kg', '-68kg', '+68kg']
    },
    'Cadet': {
      'Male': ['-40kg', '-45kg', '-50kg', '-55kg', '+55kg'],
      'Female': ['-42kg', '-47kg', '-52kg', '+52kg']
    }
  };

  const filteredRankings = rankings.filter(athlete => {
    const categoryMatch = athlete.category === selectedCategory;
    const divisionMatch = athlete.division === selectedDivision;
    const genderMatch = athlete.gender === selectedGender;
    const weightMatch = selectedWeightClass === 'All' || athlete.weightClass === selectedWeightClass || selectedDivision === 'Kata';
    
    return categoryMatch && divisionMatch && genderMatch && weightMatch;
  });

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-5 h-5 text-yellow-500" />;
      case 2:
        return <Trophy className="w-5 h-5 text-gray-400" />;
      case 3:
        return <Medal className="w-5 h-5 text-amber-600" />;
      default:
        return <Star className="w-5 h-5 text-blue-500" />;
    }
  };

  const getRankBadgeColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 2:
        return 'bg-gray-100 text-gray-800 border-gray-300';
      case 3:
        return 'bg-amber-100 text-amber-800 border-amber-300';
      default:
        return 'bg-blue-100 text-blue-800 border-blue-300';
    }
  };

  const getAvailableWeightClasses = () => {
    const categoryWeights = weightClasses[selectedCategory as keyof typeof weightClasses];
    if (categoryWeights && selectedDivision === 'Kumite') {
      return categoryWeights[selectedGender as keyof typeof categoryWeights] || [];
    }
    return [];
  };

  const getSectionTitle = () => {
    const division = selectedDivision === 'Kumite' ? 'Kumite (Sparring)' : 'Kata';
    const weightInfo = selectedDivision === 'Kumite' && selectedWeightClass !== 'All' 
      ? ` ${selectedWeightClass}` 
      : '';
    return `${selectedCategory} ${selectedGender} ${division}${weightInfo} Rankings`;
  };

  return (
    <section style={{backgroundColor: '#0A1F44'}} className="py-16 min-h-[600px]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white mb-4">National Athletes Rankings</h2>
          <p className="text-lg text-gray-200">
            Official rankings following WKF competition categories and scoring system
          </p>
        </div>

        {/* Hover Expandable Rankings Card */}
        <Card className="group bg-gradient-to-br from-white/95 to-blue-50/90 backdrop-blur-sm border-blue-200/50 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl overflow-hidden">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl text-slate-800">
              <Award className="w-6 h-6 text-blue-600" />
              National Athletes Rankings
            </CardTitle>
            <CardDescription className="text-slate-600">
              Official rankings following WKF competition categories and scoring system
            </CardDescription>
          </CardHeader>
          <CardContent className="transition-all duration-500">
            {/* Condensed View - Show simplified rankings preview */}
            <div className="group-hover:hidden">
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center justify-center mb-4">
                  <Trophy className="w-12 h-12 text-yellow-500" />
                </div>
                <div className="text-center">
                  <h3 className="font-bold text-lg text-gray-900 mb-2">Current Rankings Available</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    View rankings across all official WKF competition categories
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                    <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Senior</Badge>
                    <Badge variant="secondary" className="bg-green-100 text-green-800">Junior</Badge>
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">Under 21</Badge>
                    <Badge variant="secondary" className="bg-purple-100 text-purple-800">Cadet</Badge>
                  </div>
                </div>
              </div>
              <div className="mt-4 text-center">
                <p className="text-sm text-slate-600 italic">Hover to access full rankings system with filters</p>
              </div>
            </div>

            {/* Expanded View - Full Rankings Interface */}
            <div className="hidden group-hover:block animate-in fade-in duration-500">
              <Collapsible open={isOpen} onOpenChange={setIsOpen}>
                <CollapsibleTrigger asChild>
                  <Button 
                    variant="outline" 
                    className="w-full justify-between py-6 text-lg font-semibold mb-6 hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-3">
                      <Filter className="w-5 h-5" />
                      View Athletes Rankings & Filters
                    </div>
                    {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </Button>
                </CollapsibleTrigger>

          <CollapsibleContent className="space-y-6">
            {/* Filter Section */}
            <Card className="border-2 border-blue-100">
              <CardHeader className="bg-blue-50">
                <CardTitle className="flex items-center gap-2 text-blue-900">
                  <Filter className="w-5 h-5" />
                  Filter Rankings
                </CardTitle>
                <CardDescription>
                  Select category, division, gender, and weight class to view specific rankings
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Senior">Senior</SelectItem>
                      <SelectItem value="Junior">Junior</SelectItem>
                      <SelectItem value="Under 21">Under 21</SelectItem>
                      <SelectItem value="Cadet">Cadet</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Division</label>
                  <Select value={selectedDivision} onValueChange={setSelectedDivision}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Kumite">Kumite (Sparring)</SelectItem>
                      <SelectItem value="Kata">Kata</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                  <Select value={selectedGender} onValueChange={setSelectedGender}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Weight Class</label>
                  <Select 
                    value={selectedWeightClass} 
                    onValueChange={setSelectedWeightClass}
                    disabled={selectedDivision === 'Kata'}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Weight Classes</SelectItem>
                      {getAvailableWeightClasses().map((weight) => (
                        <SelectItem key={weight} value={weight}>
                          {weight}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>

              <div className="px-6 pb-6">
                <div className="flex justify-between items-center">
                  <Badge variant="secondary" className="px-3 py-1">
                    Last updated: 2025-01-25
                  </Badge>
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export Rankings
                  </Button>
                </div>
              </div>
            </Card>

            {/* Rankings Display */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-6 h-6 text-blue-600" />
                  {getSectionTitle()}
                </CardTitle>
                <CardDescription>
                  Showing {filteredRankings.length} ranked athletes
                </CardDescription>
              </CardHeader>
              <CardContent>
                {filteredRankings.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Award className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>No rankings available for the selected filters.</p>
                    <p className="text-sm mt-2">Try adjusting your filter criteria.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredRankings.map((athlete) => (
                      <div 
                        key={athlete.id}
                        className={`flex items-center justify-between p-4 rounded-lg border transition-all duration-200 hover:shadow-md ${
                          athlete.rank === 1 ? 'bg-yellow-50 border-yellow-200' :
                          athlete.rank === 2 ? 'bg-gray-50 border-gray-200' :
                          athlete.rank === 3 ? 'bg-amber-50 border-amber-200' :
                          'bg-blue-50 border-blue-200'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            {getRankIcon(athlete.rank)}
                            <Badge variant="outline" className={`font-bold text-lg px-3 py-1 ${getRankBadgeColor(athlete.rank)}`}>
                              #{athlete.rank}
                            </Badge>
                          </div>
                          
                          <div>
                            <h3 className="font-bold text-lg text-gray-900">{athlete.name}</h3>
                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              <span>Age: {athlete.age}</span>
                              {athlete.weightClass && (
                                <span>{athlete.weightClass}</span>
                              )}
                              <span>{athlete.club}</span>
                              <span>{athlete.region}</span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-2xl font-bold text-blue-600">
                            {athlete.points.toLocaleString()}
                          </div>
                          <div className="text-sm text-gray-500">Points</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </CollapsibleContent>
        </Collapsible>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}