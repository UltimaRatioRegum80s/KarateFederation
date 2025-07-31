import { useState } from 'react';
import { Calendar, Edit2, Upload, X } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Event } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

export default function EventsSection() {
  const [adminMode, setAdminMode] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: events, isLoading } = useQuery({
    queryKey: ['/api/events'],
    queryFn: async (): Promise<Event[]> => {
      const response = await fetch('/api/events');
      if (!response.ok) throw new Error('Failed to fetch events');
      return response.json();
    }
  });
  
  const updateEventMutation = useMutation({
    mutationFn: async ({ id, customImageUrl }: { id: string; customImageUrl: string }) => {
      const response = await fetch(`/api/events/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customImageUrl, aiGenerated: false })
      });
      if (!response.ok) throw new Error('Failed to update event');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      setIsEditDialogOpen(false);
      setImageUrl('');
      toast({ title: 'Event image updated successfully' });
    },
    onError: () => {
      toast({ title: 'Failed to update event image', variant: 'destructive' });
    }
  });

  const getTypeColor = (type: string) => {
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
    console.log('Event action for:', eventId);
  };

  const handleEditImage = (event: Event) => {
    setSelectedEvent(event);
    setImageUrl(event.customImageUrl || '');
    setIsEditDialogOpen(true);
  };

  const handleImageUpdate = () => {
    if (!selectedEvent || !imageUrl.trim()) return;
    updateEventMutation.mutate({ id: selectedEvent.id, customImageUrl: imageUrl.trim() });
  };

  const getEventImage = (event: Event) => {
    return event.customImageUrl || event.imageUrl || null;
  };

  if (isLoading) {
    return (
      <section id="events" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-pulse">Loading events...</div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="events" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Upcoming Events</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Stay updated with our latest competitions, training camps, and federation activities across Namibia
          </p>
        </div>

        <div className="flex justify-between items-center mb-8">
          <div></div>
          <Button
            onClick={() => setAdminMode(!adminMode)}
            variant="outline"
            size="sm"
          >
            {adminMode ? 'Exit Admin' : 'Admin Mode'}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {(events || []).map((event) => (
            <div key={event.id} className="bg-white rounded-xl shadow-lg overflow-hidden card-hover">
              <div className={`h-48 bg-gradient-to-br ${event.gradientFrom} ${event.gradientTo} relative`}>
                {getEventImage(event) && (
                  <img 
                    src={getEventImage(event)!} 
                    alt={event.title}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                {adminMode && (
                  <div className="absolute top-2 right-2">
                    <Button
                      onClick={() => handleEditImage(event)}
                      size="sm"
                      variant="secondary"
                      className="bg-white/90 hover:bg-white text-gray-900"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                  </div>
                )}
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

        {/* Admin Image Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Event Image</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="imageUrl">Image URL</Label>
                <Input
                  id="imageUrl"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Enter image URL"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => setIsEditDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleImageUpdate}
                  disabled={updateEventMutation.isPending || !imageUrl.trim()}
                >
                  {updateEventMutation.isPending ? 'Updating...' : 'Update Image'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
}
