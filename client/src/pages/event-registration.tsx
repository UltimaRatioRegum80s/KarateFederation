import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { EventRegistrationForm, eventRegistrationFormSchema, Event, Athlete } from '@shared/schema';
import { Calendar, Users, Clock, MapPin, Award, CheckCircle } from 'lucide-react';

export default function EventRegistration() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<EventRegistrationForm>({
    resolver: zodResolver(eventRegistrationFormSchema),
    defaultValues: {
      athleteId: '',
      eventId: '',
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
        body: JSON.stringify(data)
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Registration failed');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/event-registrations'] });
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      setIsSubmitted(true);
      toast({ title: 'Registration Successful!', description: 'You are now registered for the event!' });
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

  const availableEvents = events?.filter(event => 
    event.registrationOpen && 
    (!event.maxParticipants || (event.currentParticipants || 0) < event.maxParticipants)
  ) || [];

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
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mb-4">
            <Calendar className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Event Registration Portal</h1>
          <p className="text-lg text-gray-600 mt-2">Register for NKF Events and Competitions</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Registration Form */}
          <Card>
            <CardHeader>
              <CardTitle>Event Registration Form</CardTitle>
              <CardDescription>
                Select an athlete and event to complete your registration.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div>
                  <Label htmlFor="athleteId">Select Athlete *</Label>
                  <Select onValueChange={(value) => form.setValue('athleteId', value)}>
                    <SelectTrigger className={form.formState.errors.athleteId ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Choose an athlete" />
                    </SelectTrigger>
                    <SelectContent>
                      {athletes?.map((athlete) => (
                        <SelectItem key={athlete.id} value={athlete.id}>
                          {athlete.firstName} {athlete.lastName} - {athlete.belt}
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
                  className="w-full" 
                  disabled={registerMutation.isPending || availableEvents.length === 0 || athletes?.length === 0}
                >
                  {registerMutation.isPending ? 'Registering...' : 'Complete Registration'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Event/Athlete Details */}
          <div className="space-y-6">
            {/* Selected Event Details */}
            {selectedEvent && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Event Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg">{selectedEvent.title}</h3>
                    <p className="text-gray-600">{selectedEvent.description}</p>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-500" />
                      <span>{selectedEvent.date}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-gray-500" />
                      <span>{selectedEvent.type}</span>
                    </div>
                    
                    {selectedEvent.venue && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-gray-500" />
                        <span>{selectedEvent.venue}</span>
                      </div>
                    )}
                    
                    {selectedEvent.maxParticipants && (
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-gray-500" />
                        <span>{selectedEvent.currentParticipants || 0}/{selectedEvent.maxParticipants} registered</span>
                      </div>
                    )}
                  </div>

                  {selectedEvent.requirements && (
                    <div>
                      <h4 className="font-medium mb-2">Requirements:</h4>
                      <p className="text-sm text-gray-600">{selectedEvent.requirements}</p>
                    </div>
                  )}

                  {selectedEvent.contactEmail && (
                    <div>
                      <h4 className="font-medium mb-1">Contact:</h4>
                      <p className="text-sm text-gray-600">{selectedEvent.contactEmail}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Selected Athlete Details */}
            {selectedAthlete && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Athlete Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <h3 className="font-semibold text-lg">
                      {selectedAthlete.firstName} {selectedAthlete.lastName}
                    </h3>
                    <p className="text-gray-600">{selectedAthlete.email}</p>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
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
                    
                    {selectedAthlete.club && (
                      <div>
                        <span className="font-medium">Club:</span>
                        <span className="ml-2">{selectedAthlete.club}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Available Events List */}
            {!selectedEvent && availableEvents.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Available Events</CardTitle>
                  <CardDescription>Events currently open for registration</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {availableEvents.map((event) => (
                      <div key={event.id} className="p-3 border rounded-lg">
                        <h4 className="font-medium">{event.title}</h4>
                        <p className="text-sm text-gray-600">{event.date} • {event.type}</p>
                        {event.maxParticipants && (
                          <p className="text-xs text-gray-500">
                            {event.currentParticipants || 0}/{event.maxParticipants} registered
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}