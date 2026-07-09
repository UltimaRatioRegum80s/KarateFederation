import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { EventRegistrationForm, eventRegistrationFormSchema, Event, Athlete } from '@shared/schema';
import { Calendar, Users, Clock, MapPin, Award, CheckCircle, Weight, User, Trophy } from 'lucide-react';
import Navigation from '@/components/navigation';

export default function EventRegistration() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<EventRegistrationForm>({
    resolver: zodResolver(eventRegistrationFormSchema),
    defaultValues: {
      athleteId: '',
      eventId: '',
      currentWeight: '',
      categories: [],
      notes: '',
    }
  });

  const { data: events, isLoading: eventsLoading } = useQuery({
    queryKey: ['/api/events'],
    queryFn: async (): Promise<Event[]> => {
      const response = await fetch('/api/events');
      if (!response.ok) throw new Error('Failed to fetch events');
      return response.json();
    }
  });

  const { data: athletes, isLoading: athletesLoading } = useQuery({
    queryKey: ['/api/athletes'],
    queryFn: async (): Promise<Athlete[]> => {
      const response = await fetch('/api/athletes');
      if (!response.ok) throw new Error('Failed to fetch athletes');
      return response.json();
    }
  });

  const registerMutation = useMutation({
    mutationFn: async (data: EventRegistrationForm) => {
      const response = await fetch('/api/event-registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          currentWeight: parseFloat(data.currentWeight)
        })
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Registration failed');
      }
      return response.json();
    },
    onSuccess: () => {
      setIsSubmitted(true);
      queryClient.invalidateQueries({ queryKey: ['/api/event-registrations'] });
      toast({ title: 'Success!', description: 'Event registration completed successfully' });
    },
    onError: (error: Error) => {
      toast({ title: 'Registration Failed', description: error.message, variant: 'destructive' });
    }
  });

  const onSubmit = (data: EventRegistrationForm) => {
    registerMutation.mutate(data);
  };

  const selectedEvent = events?.find(e => e.id === form.watch('eventId'));
  const selectedAthlete = athletes?.find(a => a.id === form.watch('athleteId'));
  const selectedCategories = form.watch('categories') || [];

  // Filter events for the rest of the year that are open for registration
  const availableEvents = events?.filter(event => 
    event.registrationOpen && 
    (!event.maxParticipants || (event.currentParticipants || 0) < event.maxParticipants)
  ) || [];

  const categoryOptions = [
    { id: 'kata', label: 'Kata', description: 'Individual forms competition' },
    { id: 'kumite', label: 'Kumite', description: 'Sparring competition' },
    { id: 'team_kata', label: 'Team Kata', description: 'Team forms competition' },
    { id: 'team_kumite', label: 'Team Kumite', description: 'Team sparring competition' }
  ];

  const handleCategoryChange = (categoryId: string, checked: boolean) => {
    const currentCategories = form.getValues('categories') || [];
    if (checked) {
      form.setValue('categories', [...currentCategories, categoryId as any]);
    } else {
      form.setValue('categories', currentCategories.filter(c => c !== categoryId));
    }
  };

  // Calculate athlete age for display
  const getAthleteAge = (dateOfBirth: string) => {
    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl">Event Registration Complete!</CardTitle>
            <CardDescription>
              You have successfully registered for the event. Check your email for confirmation details.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button onClick={() => window.location.href = '/'} className="mt-4">
              Return to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (eventsLoading || athletesLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading registration portal...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-12 px-4 pt-24">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mb-4">
              <Calendar className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Event Registration Portal</h1>
            <p className="text-lg text-gray-600 mt-2">Register for NKF Events and Competitions</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Registration Form - Left Side */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Event Registration Form</CardTitle>
                  <CardDescription>
                    Select an athlete and event to complete your registration.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    {/* Step 1: Select Event */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        1. Choose Event
                      </h3>
                      <div>
                        <Label htmlFor="eventId">Select Event *</Label>
                        <Select onValueChange={(value) => form.setValue('eventId', value)}>
                          <SelectTrigger className={form.formState.errors.eventId ? 'border-red-500' : ''}>
                            <SelectValue placeholder="Choose an event" />
                          </SelectTrigger>
                          <SelectContent>
                            {availableEvents.map((event) => (
                              <SelectItem key={event.id} value={event.id}>
                                {event.title} - {event.date}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {form.formState.errors.eventId && (
                          <p className="text-sm text-red-500 mt-1">{form.formState.errors.eventId.message}</p>
                        )}
                        {availableEvents.length === 0 && (
                          <p className="text-sm text-amber-600 mt-1">
                            No events currently open for registration.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Step 2: Select Athlete */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        <User className="w-5 h-5" />
                        2. Choose Athlete from Database
                      </h3>
                      <div>
                        <Label htmlFor="athleteId">Select Athlete *</Label>
                        <Select onValueChange={(value) => form.setValue('athleteId', value)}>
                          <SelectTrigger className={form.formState.errors.athleteId ? 'border-red-500' : ''}>
                            <SelectValue placeholder="Choose an athlete" />
                          </SelectTrigger>
                          <SelectContent>
                            {athletes?.map((athlete) => (
                              <SelectItem key={athlete.id} value={athlete.id}>
                                {athlete.firstName} {athlete.lastName} - {athlete.belt} ({athlete.gender}, Age: {getAthleteAge(athlete.dateOfBirth)})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {form.formState.errors.athleteId && (
                          <p className="text-sm text-red-500 mt-1">{form.formState.errors.athleteId.message}</p>
                        )}
                        {athletes?.length === 0 && (
                          <p className="text-sm text-amber-600 mt-1">
                            No athletes found. Please register an athlete first.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Step 3: Current Weight */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        <Weight className="w-5 h-5" />
                        3. Enter Current Weight
                      </h3>
                      <div>
                        <Label htmlFor="currentWeight">Current Weight (kg) *</Label>
                        <Input
                          id="currentWeight"
                          type="number"
                          step="0.1"
                          min="0.1"
                          max="200"
                          placeholder="Enter current weight in kg"
                          {...form.register('currentWeight')}
                          className={form.formState.errors.currentWeight ? 'border-red-500' : ''}
                        />
                        {form.formState.errors.currentWeight && (
                          <p className="text-sm text-red-500 mt-1">{form.formState.errors.currentWeight.message}</p>
                        )}
                        <p className="text-xs text-gray-500 mt-1">
                          This will be used to determine the appropriate weight category for competition.
                        </p>
                      </div>
                    </div>

                    {/* Step 4: Choose Categories */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        <Trophy className="w-5 h-5" />
                        4. Choose Categories to Take Part In
                      </h3>
                      <div className="space-y-3">
                        {categoryOptions.map((category) => (
                          <div key={category.id} className="flex items-start space-x-3 p-3 border rounded-lg">
                            <Checkbox
                              id={category.id}
                              checked={selectedCategories.includes(category.id as any)}
                              onCheckedChange={(checked) => handleCategoryChange(category.id, checked as boolean)}
                            />
                            <div className="flex-1">
                              <Label htmlFor={category.id} className="font-medium cursor-pointer">
                                {category.label}
                              </Label>
                              <p className="text-sm text-gray-600">{category.description}</p>
                            </div>
                          </div>
                        ))}
                        {form.formState.errors.categories && (
                          <p className="text-sm text-red-500">{form.formState.errors.categories.message}</p>
                        )}
                      </div>
                    </div>

                    {/* Additional Notes */}
                    <div>
                      <Label htmlFor="notes">Additional Notes</Label>
                      <Textarea
                        id="notes"
                        {...form.register('notes')}
                        placeholder="Any special requirements, dietary restrictions, or additional information..."
                        rows={4}
                      />
                    </div>

                    <Button 
                      type="submit" 
                      className="w-full bg-green-600 hover:bg-green-700" 
                      disabled={registerMutation.isPending || availableEvents.length === 0 || athletes?.length === 0}
                    >
                      {registerMutation.isPending ? 'Registering...' : 'Complete Registration'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Right Side - Available Events & Athlete Details */}
            <div className="space-y-6">
              {/* Available Events */}
              <Card>
                <CardHeader>
                  <CardTitle>Available Events</CardTitle>
                  <CardDescription>NKF events for the rest of the year</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {availableEvents.map((event) => (
                      <div 
                        key={event.id} 
                        className={`p-4 border rounded-lg transition-colors ${
                          selectedEvent?.id === event.id ? 'border-green-500 bg-green-50' : 'border-gray-200'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-semibold text-lg">{event.title}</h4>
                            <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                              <Clock className="w-4 h-4" />
                              {event.date}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Award className="w-4 h-4" />
                              {event.type}
                            </div>
                            {event.venue && (
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <MapPin className="w-4 h-4" />
                                {event.venue}
                              </div>
                            )}
                          </div>
                          {selectedEvent?.id === event.id && (
                            <Badge variant="secondary" className="bg-green-100 text-green-800">
                              Selected
                            </Badge>
                          )}
                        </div>
                        {event.maxParticipants && (
                          <div className="mt-2">
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <Users className="w-3 h-3" />
                              {event.currentParticipants || 0}/{event.maxParticipants} registered
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                              <div 
                                className="bg-green-600 h-2 rounded-full" 
                                style={{ 
                                  width: `${Math.min(100, ((event.currentParticipants || 0) / event.maxParticipants) * 100)}%` 
                                }}
                              ></div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Selected Athlete Details */}
              {selectedAthlete && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Athlete Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h3 className="font-semibold text-lg">
                        {selectedAthlete.firstName} {selectedAthlete.lastName}
                      </h3>
                      {selectedAthlete.nkfAthleteId && (
                        <p className="text-gray-600">{selectedAthlete.nkfAthleteId}</p>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Age:</span>
                        <span className="ml-2">{getAthleteAge(selectedAthlete.dateOfBirth)} years</span>
                      </div>
                      
                      <div>
                        <span className="font-medium">Gender:</span>
                        <span className="ml-2">{selectedAthlete.gender}</span>
                      </div>
                      
                      <div>
                        <span className="font-medium">Belt Rank:</span>
                        <span className="ml-2">{selectedAthlete.belt}</span>
                      </div>
                      
                      <div>
                        <span className="font-medium">Category:</span>
                        <span className="ml-2">{selectedAthlete.category}</span>
                      </div>
                      
                      <div>
                        <span className="font-medium">Region:</span>
                        <span className="ml-2">{selectedAthlete.region}</span>
                      </div>
                      
                      <div>
                        <span className="font-medium">Dojo:</span>
                        <span className="ml-2">{selectedAthlete.club}</span>
                      </div>
                    </div>

                    {selectedCategories.length > 0 && (
                      <div>
                        <span className="font-medium text-sm">Selected Categories:</span>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {selectedCategories.map((category) => (
                            <Badge key={category} variant="outline" className="text-xs">
                              {categoryOptions.find(c => c.id === category)?.label}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}