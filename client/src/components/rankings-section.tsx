import { useState } from 'react';
import { Trophy, Medal, Star, Users, Filter, Download } from 'lucide-react';
import { AthleteRanking } from '@shared/types';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function RankingsSection() {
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
    { id: '9', rank: 4, name: 'Elizabeth Nangolo', age: 26, category: 'Senior', division: 'Kumite', weightClass: '-55kg', gender: 'Female', points: 2480, club: 'Rehoboth Karate', region: 'Hardap', lastUpdated: '2025-01-25' },
    { id: '10', rank: 5, name: 'Martha Shipanga', age: 23, category: 'Senior', division: 'Kumite', weightClass: '-55kg', gender: 'Female', points: 2420, club: 'Windhoek Karate Club', region: 'Khomas', lastUpdated: '2025-01-25' },

    // Senior Male Kata Rankings
    { id: '11', rank: 1, name: 'Daniel Nghitevelwa', age: 28, category: 'Senior', division: 'Kata', gender: 'Male', points: 2950, club: 'Traditional Karate Center', region: 'Khomas', lastUpdated: '2025-01-25' },
    { id: '12', rank: 2, name: 'Samuel Kashululu', age: 25, category: 'Senior', division: 'Kata', gender: 'Male', points: 2870, club: 'Coastal Karate', region: 'Erongo', lastUpdated: '2025-01-25' },
    { id: '13', rank: 3, name: 'Abraham Hamukoto', age: 27, category: 'Senior', division: 'Kata', gender: 'Male', points: 2810, club: 'Northern Warriors', region: 'Oshana', lastUpdated: '2025-01-25' },
    { id: '14', rank: 4, name: 'Jacob Shaanika', age: 26, category: 'Senior', division: 'Kata', gender: 'Male', points: 2750, club: 'Central Dojo', region: 'Otjozondjupa', lastUpdated: '2025-01-25' },
    { id: '15', rank: 5, name: 'Moses Iipinge', age: 24, category: 'Senior', division: 'Kata', gender: 'Male', points: 2690, club: 'Windhoek Karate Club', region: 'Khomas', lastUpdated: '2025-01-25' },

    // Senior Female Kata Rankings  
    { id: '16', rank: 1, name: 'Anna Mukete', age: 24, category: 'Senior', division: 'Kata', gender: 'Female', points: 2820, club: 'Elite Karate Academy', region: 'Khomas', lastUpdated: '2025-01-25' },
    { id: '17', rank: 2, name: 'Grace Nashandi', age: 26, category: 'Senior', division: 'Kata', gender: 'Female', points: 2760, club: 'Swakopmund Dojo', region: 'Erongo', lastUpdated: '2025-01-25' },
    { id: '18', rank: 3, name: 'Helena Shilunga', age: 25, category: 'Senior', division: 'Kata', gender: 'Female', points: 2700, club: 'Oshakati Traditional', region: 'Oshana', lastUpdated: '2025-01-25' },
    { id: '19', rank: 4, name: 'Rebecca Kasuto', age: 23, category: 'Senior', division: 'Kata', gender: 'Female', points: 2640, club: 'Southern Karate', region: 'Hardap', lastUpdated: '2025-01-25' },
    { id: '20', rank: 5, name: 'Victoria Amaambo', age: 27, category: 'Senior', division: 'Kata', gender: 'Female', points: 2580, club: 'Traditional Forms', region: 'Khomas', lastUpdated: '2025-01-25' },

    // Junior rankings examples
    { id: '21', rank: 1, name: 'Lucas Hamunyela', age: 17, category: 'Junior', division: 'Kumite', weightClass: '-61kg', gender: 'Male', points: 2380, club: 'Youth Karate Academy', region: 'Khomas', lastUpdated: '2025-01-25' },
    { id: '22', rank: 1, name: 'Naomi Shikongo', age: 16, category: 'Junior', division: 'Kumite', weightClass: '-53kg', gender: 'Female', points: 2420, club: 'Future Champions', region: 'Erongo', lastUpdated: '2025-01-25' }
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
    if (rank === 1) return <Trophy className="w-6 h-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-gray-400" />;
    if (rank === 3) return <Medal className="w-6 h-6 text-amber-600" />;
    return <Star className="w-6 h-6 text-blue-500" />;
  };

  const getRankColor = (rank: number) => {
    if (rank === 1) return 'bg-yellow-50 border-yellow-200';
    if (rank === 2) return 'bg-gray-50 border-gray-200';  
    if (rank === 3) return 'bg-amber-50 border-amber-200';
    return 'bg-white border-gray-200';
  };

  return (
    <section id="rankings" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">National Athletes Rankings</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Official rankings following WKF competition categories and scoring system
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filter Rankings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
                    <SelectItem value="Kata">Kata (Forms)</SelectItem>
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

              {selectedDivision === 'Kumite' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Weight Class</label>
                  <Select value={selectedWeightClass} onValueChange={setSelectedWeightClass}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Weight Classes</SelectItem>
                      {weightClasses[selectedCategory as keyof typeof weightClasses]?.[selectedGender as 'Male' | 'Female']?.map((weight) => (
                        <SelectItem key={weight} value={weight}>{weight}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
            
            <div className="flex justify-end mt-4">
              <Button variant="outline" className="flex items-center gap-2">
                <Download className="w-4 h-4" />
                Export Rankings
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Rankings Display */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="px-6 py-4 bg-blue-50 border-b">
            <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Users className="w-5 h-5" />
              {selectedCategory} {selectedGender} {selectedDivision} Rankings
              {selectedDivision === 'Kumite' && selectedWeightClass !== 'All' && ` - ${selectedWeightClass}`}
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Last updated: {filteredRankings[0]?.lastUpdated || 'No data available'}
            </p>
          </div>

          <div className="divide-y divide-gray-200">
            {filteredRankings.length > 0 ? (
              filteredRankings.map((athlete) => (
                <div key={athlete.id} className={`p-6 ${getRankColor(athlete.rank)} border-l-4`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-3">
                        {getRankIcon(athlete.rank)}
                        <span className="text-2xl font-bold text-gray-900">#{athlete.rank}</span>
                      </div>
                      
                      <div>
                        <h4 className="text-lg font-bold text-gray-900">{athlete.name}</h4>
                        <div className="flex items-center space-x-4 mt-1">
                          <span className="text-sm text-gray-600">Age: {athlete.age}</span>
                          {athlete.weightClass && (
                            <Badge variant="outline">{athlete.weightClass}</Badge>
                          )}
                          <span className="text-sm text-gray-600">{athlete.club}</span>
                          <span className="text-sm text-gray-500">{athlete.region}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-600">{athlete.points}</div>
                      <div className="text-sm text-gray-500">Points</div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center">
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Rankings Available</h3>
                <p className="text-gray-600">
                  No athletes found for the selected category and filters.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Legend */}
        <div className="mt-8 bg-white rounded-lg p-6 shadow-sm">
          <h4 className="font-bold text-gray-900 mb-4">Ranking System Information</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h5 className="font-medium text-gray-900 mb-2">Scoring System</h5>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Points awarded based on WKF tournament results</li>
                <li>• International competitions: Higher point values</li>
                <li>• National championships: Standard point values</li>
                <li>• Regional competitions: Base point values</li>
              </ul>
            </div>
            <div>
              <h5 className="font-medium text-gray-900 mb-2">Update Schedule</h5>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Rankings updated after each official tournament</li>
                <li>• Points valid for 12 months from competition date</li>
                <li>• Final rankings published monthly</li>
                <li>• Special rankings for team selections</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}