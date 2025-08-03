import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useIntersectionParallax } from '@/hooks/use-parallax';
import { Event, InsertEvent, insertEventSchema } from '@shared/schema';
import { Calendar, MapPin, Users, Plus, Edit3, Image, Settings, Clock, FileText, Globe, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CountdownTimer } from '@/components/countdown-timer';

interface AdminEventsProps {
  isAdminMode: boolean;
}

export default function AdminEvents({ isAdminMode }: AdminEventsProps) {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { ref: eventsRef, offset: eventsOffset, isVisible: eventsVisible } = useIntersectionParallax(0.2, 0.2);

  const { data: events, isLoading } = useQuery({
    queryKey: ['/api/events'],
    queryFn: async (): Promise<Event[]> => {
      const response = await fetch('/api/events');
      if (!response.ok) throw new Error('Failed to fetch events');
      return response.json();
    }
  });

  const createEventForm = useForm<InsertEvent>({
    resolver: zodResolver(insertEventSchema),
    defaultValues: {
      title: '',
      date: '',
      type: 'Competition',
      description: '',
      gradientFrom: 'from-blue-500',
      gradientTo: 'to-purple-600',
      buttonColor: 'bg-blue-600 hover:bg-blue-700',
      registrationOpen: true,
      venue: '',
      requirements: '',
      contactEmail: ''
    }
  });

  const editEventForm = useForm<InsertEvent>({
    resolver: zodResolver(insertEventSchema)
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertEvent) => {
      const response = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to create event');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      setIsCreateDialogOpen(false);
      createEventForm.reset();
      toast({ title: 'Success', description: 'Event created successfully' });
    },
    onError: (error: Error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertEvent> }) => {
      const response = await fetch(`/api/events/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to update event');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      setIsEditDialogOpen(false);
      setSelectedEvent(null);
      toast({ title: 'Success', description: 'Event updated successfully' });
    },
    onError: (error: Error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/events/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete event');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      toast({ title: 'Success', description: 'Event deleted successfully' });
    },
    onError: (error: Error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  });

  const handleCreateEvent = (data: InsertEvent) => {
    createMutation.mutate(data);
  };

  const handleEditEvent = (data: InsertEvent) => {
    if (selectedEvent) {
      updateMutation.mutate({ id: selectedEvent.id, data });
    }
  };

  const handleImageUpdate = (eventId: string, imageUrl: string) => {
    updateMutation.mutate({ 
      id: eventId, 
      data: { customImageUrl: imageUrl, aiGenerated: false } 
    });
    setIsImageDialogOpen(false);
  };

  const handleDeleteEvent = (eventId: string, eventTitle: string) => {
    if (window.confirm(`Are you sure you want to delete "${eventTitle}"? This action cannot be undone.`)) {
      deleteMutation.mutate(eventId);
    }
  };

  const openEditDialog = (event: Event) => {
    setSelectedEvent(event);
    editEventForm.reset({
      title: event.title,
      date: event.date,
      type: event.type,
      description: event.description,
      gradientFrom: event.gradientFrom,
      gradientTo: event.gradientTo,
      buttonColor: event.buttonColor,
      registrationOpen: event.registrationOpen,
      venue: event.venue || '',
      requirements: event.requirements || '',
      contactEmail: event.contactEmail || '',
      maxParticipants: event.maxParticipants || undefined
    });
    setIsEditDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <section id="events" className="py-16 bg-gradient-to-br from-blue-50 to-indigo-100 relative overflow-hidden">
      {/* Parallax background with events calendar theme */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-fixed opacity-25"
        style={{
          backgroundImage: `url('/attached_assets/kata+team56_1754258413187.jpg')`,
          transform: `translateY(${eventsOffset * 0.3}px)`,
          willChange: 'transform'
        }}
      />
      {/* Dynamic gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-400/20 via-indigo-500/30 to-blue-600/25"></div>
      
      <div 
        ref={eventsRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10"
        style={{
          transform: eventsVisible ? `translateY(${eventsOffset}px)` : 'translateY(0px)',
          willChange: 'transform'
        }}
      >
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Upcoming Events</h2>
          <p className="text-lg text-gray-700 max-w-3xl mx-auto">
            Our interactive event calendar centralizes information on upcoming matches, tournaments, and events. Users can filter events by category and add them to personal calendars.
          </p>
          {isAdminMode && (
            <div className="flex justify-center mt-6">
              <Badge variant="secondary" className="bg-orange-100 text-orange-800 px-4 py-2">
                <Settings className="w-4 h-4 mr-2" />
                Admin Mode
              </Badge>
            </div>
          )}
        </div>

        {isAdminMode && (
          <div className="flex justify-center mb-8">
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-green-600 hover:bg-green-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Create New Event
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create New Event</DialogTitle>
                  <DialogDescription>
                    Add a new event to the upcoming events section.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={createEventForm.handleSubmit(handleCreateEvent)} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="title">Event Title *</Label>
                      <Input {...createEventForm.register('title')} placeholder="Event name" />
                    </div>
                    <div>
                      <Label htmlFor="date">Date *</Label>
                      <Input {...createEventForm.register('date')} placeholder="July 2-6, 2025" />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="type">Event Type *</Label>
                      <Select onValueChange={(value) => createEventForm.setValue('type', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Competition">Competition</SelectItem>
                          <SelectItem value="Training">Training</SelectItem>
                          <SelectItem value="International">International</SelectItem>
                          <SelectItem value="Seminar">Seminar</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="venue">Venue</Label>
                      <Input {...createEventForm.register('venue')} placeholder="Event location" />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="description">Description *</Label>
                    <Textarea {...createEventForm.register('description')} rows={3} placeholder="Event description" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="maxParticipants">Max Participants</Label>
                      <Input 
                        type="number" 
                        {...createEventForm.register('maxParticipants', { valueAsNumber: true })} 
                        placeholder="Optional limit" 
                      />
                    </div>
                    <div>
                      <Label htmlFor="contactEmail">Contact Email</Label>
                      <Input {...createEventForm.register('contactEmail')} placeholder="contact@nkf.na" />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="requirements">Requirements</Label>
                    <Textarea {...createEventForm.register('requirements')} rows={2} placeholder="Event requirements or prerequisites" />
                  </div>

                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={createMutation.isPending}>
                      {createMutation.isPending ? 'Creating...' : 'Create Event'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {events?.map((event) => (
            <Card key={event.id} className="overflow-hidden hover:shadow-lg transition-all duration-300 transform hover:scale-105 hover:shadow-2xl cursor-pointer">
              <div className={`h-48 bg-gradient-to-br ${event.gradientFrom} ${event.gradientTo} relative`}>
                {event.customImageUrl && (
                  <img 
                    src={event.customImageUrl} 
                    alt={event.title}
                    className="w-full h-full object-cover"
                  />
                )}
                {!event.customImageUrl && event.imageUrl && (
                  <img 
                    src={event.imageUrl} 
                    alt={event.title}
                    className="w-full h-full object-cover"
                  />
                )}
                {isAdminMode && (
                  <div className="absolute top-2 right-2 flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setSelectedEvent(event);
                        setIsImageDialogOpen(true);
                      }}
                    >
                      <Image className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => openEditDialog(event)}
                    >
                      <Edit3 className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteEvent(event.id, event.title)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>
              
              <CardHeader>
                <div className="flex justify-between items-start">
                  <Badge variant="outline" className="mb-2">
                    {event.type}
                  </Badge>
                  <span className="text-sm text-gray-500">{event.date}</span>
                </div>
                <CardTitle className="text-xl">{event.title}</CardTitle>
                <CardDescription>{event.description}</CardDescription>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-2 text-sm text-gray-600 mb-4">
                  <CountdownTimer targetDate={event.date} className="mb-3" />
                  {event.venue && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span>{event.venue}</span>
                    </div>
                  )}
                  {event.maxParticipants && (
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      <span>{event.currentParticipants || 0}/{event.maxParticipants} registered</span>
                    </div>
                  )}
                </div>
                <Button className={`w-full ${event.buttonColor}`}>
                  {event.registrationOpen ? 'Register Now' : 'Learn More'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Edit Event Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Event: {selectedEvent?.title}</DialogTitle>
              <DialogDescription>
                Update event details, logistical information, and settings.
              </DialogDescription>
            </DialogHeader>
            {selectedEvent && (
              <form onSubmit={editEventForm.handleSubmit(handleEditEvent)} className="space-y-6">
                {/* Basic Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Basic Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="title">Event Title *</Label>
                      <Input {...editEventForm.register('title')} />
                    </div>
                    <div>
                      <Label htmlFor="date">Date *</Label>
                      <Input {...editEventForm.register('date')} />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="description">Description *</Label>
                    <Textarea {...editEventForm.register('description')} rows={3} />
                  </div>
                </div>

                {/* Location & Logistics */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    Location & Logistics
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="venue">Venue/Place *</Label>
                      <Input {...editEventForm.register('venue')} placeholder="Event location" />
                    </div>
                    <div>
                      <Label htmlFor="type">Event Type</Label>
                      <Select 
                        value={editEventForm.watch('type')} 
                        onValueChange={(value) => editEventForm.setValue('type', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Competition">Competition</SelectItem>
                          <SelectItem value="Training">Training</SelectItem>
                          <SelectItem value="International">International</SelectItem>
                          <SelectItem value="Seminar">Seminar</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="requirements">Logistical Details & Requirements</Label>
                    <Textarea 
                      {...editEventForm.register('requirements')} 
                      rows={4} 
                      placeholder="Include details about accommodation, transport, equipment, entry requirements, schedule, etc."
                    />
                  </div>
                </div>

                {/* Registration & Contact */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Registration & Contact
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="maxParticipants">Maximum Participants</Label>
                      <Input 
                        type="number" 
                        {...editEventForm.register('maxParticipants', { valueAsNumber: true })} 
                        placeholder="Leave empty for unlimited" 
                      />
                    </div>
                    <div>
                      <Label htmlFor="contactEmail">Contact Email</Label>
                      <Input {...editEventForm.register('contactEmail')} placeholder="contact@nkf.na" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="registrationOpen"
                      {...editEventForm.register('registrationOpen')}
                      className="rounded"
                    />
                    <Label htmlFor="registrationOpen">Registration Open</Label>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t">
                  <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={updateMutation.isPending}>
                    {updateMutation.isPending ? 'Updating...' : 'Update Event'}
                  </Button>
                </div>
              </form>
            )}
          </DialogContent>
        </Dialog>

        {/* Image Update Dialog */}
        <Dialog open={isImageDialogOpen} onOpenChange={setIsImageDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Change Event Image</DialogTitle>
              <DialogDescription>
                Update the image for {selectedEvent?.title}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="imageUrl">Image URL</Label>
                <Input 
                  id="imageUrl" 
                  placeholder="https://example.com/image.jpg or data:image/..." 
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && selectedEvent) {
                      const input = e.target as HTMLInputElement;
                      if (input.value.trim()) {
                        handleImageUpdate(selectedEvent.id, input.value.trim());
                      }
                    }
                  }}
                />
              </div>
              <div className="text-sm text-gray-500">
                <p>You can use:</p>
                <ul className="list-disc list-inside mt-1 space-y-1">
                  <li>Direct image URLs (jpg, png, webp)</li>
                  <li>Data URLs for uploaded images</li>
                  <li>SVG data URLs for custom graphics</li>
                </ul>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsImageDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={() => {
                  const input = document.getElementById('imageUrl') as HTMLInputElement;
                  if (input.value.trim() && selectedEvent) {
                    handleImageUpdate(selectedEvent.id, input.value.trim());
                  }
                }}>
                  Update Image
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
}