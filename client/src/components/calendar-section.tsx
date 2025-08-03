import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Calendar, ChevronLeft, ChevronRight, Plus, Upload, FileText, Clock, MapPin, Users, Settings } from 'lucide-react';
import { Event, InsertEvent, insertEventSchema } from '@shared/schema';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CountdownTimer } from '@/components/countdown-timer';
import { useParallax } from '@/hooks/use-parallax';

interface CalendarSectionProps {
  isAdminMode?: boolean;
}

interface CalendarEvent extends Event {
  startDate: Date;
  endDate?: Date;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarSection({ isAdminMode = false }: CalendarSectionProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isCreateEventOpen, setIsCreateEventOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const parallaxOffset = useParallax(0.3);

  const { data: events = [], isLoading } = useQuery({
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
    }
  });

  const createEventMutation = useMutation({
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
      setIsCreateEventOpen(false);
      createEventForm.reset();
      toast({ title: 'Success', description: 'Event created successfully' });
    },
    onError: (error: Error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  });

  const uploadCalendarMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('calendar', file);
      const response = await fetch('/api/calendar/upload', {
        method: 'POST',
        body: formData
      });
      if (!response.ok) throw new Error('Failed to upload calendar');
      return response.json();
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      setIsUploadOpen(false);
      setUploadFile(null);
      toast({ 
        title: 'Success', 
        description: `Calendar uploaded successfully. ${result.eventsCreated} events imported.` 
      });
    },
    onError: (error: Error) => {
      toast({ title: 'Upload Failed', description: error.message, variant: 'destructive' });
    }
  });

  // Parse events into calendar format with proper dates
  const calendarEvents: CalendarEvent[] = useMemo(() => {
    return events.map(event => {
      // Parse date string to create proper Date objects
      let startDate: Date;
      
      if (event.date.includes('-')) {
        // Handle date ranges like "July 2-6, 2025" or "June 14 & 21, 2025"
        const match = event.date.match(/(\w+)\s+(\d+)(?:-(\d+))?,?\s*(\d{4})/);
        if (match) {
          const [, month, startDay, , year] = match;
          const monthIndex = MONTHS.findIndex(m => m.toLowerCase().startsWith(month.toLowerCase()));
          startDate = new Date(parseInt(year), monthIndex, parseInt(startDay));
        } else {
          startDate = new Date();
        }
      } else {
        // Handle simple dates or year-only dates
        const currentYear = new Date().getFullYear();
        if (event.date === '2025' || event.date === currentYear.toString()) {
          startDate = new Date(parseInt(event.date), 0, 1); // January 1st
        } else {
          startDate = new Date(event.date) || new Date();
        }
      }

      return {
        ...event,
        startDate,
        endDate: undefined
      };
    });
  }, [events]);

  // Get events for the current month
  const currentMonthEvents = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    return calendarEvents.filter(event => {
      const eventYear = event.startDate.getFullYear();
      const eventMonth = event.startDate.getMonth();
      return eventYear === year && eventMonth === month;
    });
  }, [calendarEvents, currentDate]);

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    const current = new Date(startDate);
    
    for (let i = 0; i < 42; i++) {
      const dayEvents = calendarEvents.filter(event => 
        event.startDate.toDateString() === current.toDateString()
      );
      
      days.push({
        date: new Date(current),
        isCurrentMonth: current.getMonth() === month,
        isToday: current.toDateString() === new Date().toDateString(),
        events: dayEvents
      });
      
      current.setDate(current.getDate() + 1);
    }
    
    return days;
  }, [currentDate, calendarEvents]);

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const handleCreateEvent = (data: InsertEvent) => {
    // Set the date to the selected date if available
    if (selectedDate) {
      const dateString = selectedDate.toLocaleDateString('en-US', { 
        month: 'long', 
        day: 'numeric', 
        year: 'numeric' 
      });
      data.date = dateString;
    }
    createEventMutation.mutate(data);
  };

  const handleFileUpload = () => {
    if (uploadFile) {
      uploadCalendarMutation.mutate(uploadFile);
    }
  };

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'Competition': return 'bg-blue-500';
      case 'Training': return 'bg-green-500';
      case 'International': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  if (isLoading) {
    return (
      <section className="py-16 bg-gray-50 relative overflow-hidden">
        {/* Parallax Background */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-fixed opacity-30"
          style={{
            backgroundImage: `url('/attached_assets/487421676_1277198147575558_4540496172407824571_n_1754258596527.jpg')`,
            transform: `translateY(${parallaxOffset * 0.3}px)`,
            willChange: 'transform'
          }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-gray-50 relative overflow-hidden">
      {/* Parallax Background */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-fixed opacity-30"
        style={{
          backgroundImage: `url('/attached_assets/487421676_1277198147575558_4540496172407824571_n_1754258596527.jpg')`,
          transform: `translateY(${parallaxOffset * 0.3}px)`,
          willChange: 'transform'
        }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Event Calendar</h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Our interactive event calendar centralizes information on upcoming matches, tournaments, and events. 
            Users can filter events by category and add them to personal calendars.
          </p>
        </div>

        {/* Event Calendar - Hover Expandable Card */}
        <Card className="group bg-gradient-to-br from-white to-blue-50/30 backdrop-blur-sm border-blue-200/30 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl overflow-hidden">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl text-gray-900">
              <Calendar className="w-6 h-6 text-blue-600" />
              Event Calendar
            </CardTitle>
            <CardDescription className="text-gray-600">
              Our interactive event calendar centralizes information on upcoming matches, tournaments, and events. Users can filter events by category and add them to personal calendars.
            </CardDescription>
          </CardHeader>
          <CardContent className="transition-all duration-500">
            {/* Condensed View - Show current month and upcoming events count */}
            <div className="group-hover:hidden">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Current Month Display */}
                <div className="bg-blue-50 rounded-lg border border-blue-200 p-6 text-center">
                  <Calendar className="w-12 h-12 mx-auto mb-4 text-blue-600" />
                  <h3 className="font-bold text-lg text-gray-900 mb-2">
                    {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
                  </h3>
                  <p className="text-sm text-gray-600">Current Month</p>
                </div>

                {/* Events Summary */}
                <div className="bg-green-50 rounded-lg border border-green-200 p-6 text-center">
                  <FileText className="w-12 h-12 mx-auto mb-4 text-green-600" />
                  <h3 className="font-bold text-lg text-gray-900 mb-2">
                    {currentMonthEvents.length} Events
                  </h3>
                  <p className="text-sm text-gray-600">This Month</p>
                </div>
              </div>
            </div>

            {/* Expanded View - Show full calendar on hover */}
            <div className="hidden group-hover:block animate-in fade-in duration-500">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Calendar */}
                <div className="lg:col-span-2">
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
                      </h3>
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => navigateMonth('prev')}
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => navigateMonth('next')}
                        >
                          <ChevronRight className="w-4 h-4" />
                        </Button>
                        
                        {isAdminMode && (
                          <div className="flex gap-2 ml-2">
                            <Dialog open={isCreateEventOpen} onOpenChange={setIsCreateEventOpen}>
                              <DialogTrigger asChild>
                                <Button size="sm" className="bg-green-600 hover:bg-green-700">
                                  <Plus className="w-4 h-4 mr-1" />
                                  Add Event
                                </Button>
                              </DialogTrigger>
                            </Dialog>
                            
                            <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
                              <DialogTrigger asChild>
                                <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                                  <Upload className="w-4 h-4 mr-1" />
                                  Upload Calendar
                                </Button>
                              </DialogTrigger>
                            </Dialog>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {isAdminMode && (
                      <div className="flex justify-center mb-4">
                        <Badge variant="secondary" className="bg-orange-100 text-orange-800 px-3 py-1">
                          <Settings className="w-3 h-3 mr-1" />
                          Admin Mode - Calendar Management
                        </Badge>
                      </div>
                    )}

                    {/* Calendar Grid */}
                    <div className="grid grid-cols-7 gap-1 mb-4">
                      {DAYS.map(day => (
                        <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
                          {day}
                        </div>
                      ))}
                    </div>
                    
                    <div className="grid grid-cols-7 gap-1">
                      {calendarDays.map((day, index) => (
                        <div
                          key={index}
                          className={`
                            p-2 min-h-[80px] border rounded-lg cursor-pointer transition-colors
                            ${day.isCurrentMonth ? 'bg-white hover:bg-gray-50' : 'bg-gray-50 text-gray-400'}
                            ${day.isToday ? 'ring-2 ring-blue-500' : ''}
                            ${selectedDate?.toDateString() === day.date.toDateString() ? 'bg-blue-100 border-blue-300' : ''}
                          `}
                          onClick={() => setSelectedDate(day.date)}
                          data-testid={`calendar-day-${day.date.getDate()}`}
                        >
                          <div className="text-sm font-medium mb-1">
                            {day.date.getDate()}
                          </div>
                          <div className="space-y-1">
                            {day.events.slice(0, 2).map((event, eventIndex) => (
                              <div
                                key={eventIndex}
                                className={`text-xs px-1 py-0.5 rounded text-white ${getEventTypeColor(event.type)}`}
                                title={event.title}
                              >
                                {event.title.length > 12 ? `${event.title.substring(0, 12)}...` : event.title}
                              </div>
                            ))}
                            {day.events.length > 2 && (
                              <div className="text-xs text-gray-500">
                                +{day.events.length - 2} more
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Monthly Event Summary */}
                <div>
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-4">
                      <FileText className="w-5 h-5" />
                      {MONTHS[currentDate.getMonth()]} Events
                    </h3>
                    <p className="text-sm text-gray-600 mb-4">
                      {currentMonthEvents.length} events this month
                    </p>
                    
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                      {currentMonthEvents.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
                          <p>No events scheduled for this month</p>
                        </div>
                      ) : (
                        currentMonthEvents.map((event) => (
                          <div key={event.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-semibold text-sm">{event.title}</h4>
                              <Badge variant="outline" className="text-xs">
                                {event.type}
                              </Badge>
                            </div>
                            
                            <div className="space-y-1 text-xs text-gray-600">
                              <CountdownTimer targetDate={event.date} className="text-xs mb-2" />
                              <div className="flex items-center gap-2">
                                <Clock className="w-3 h-3" />
                                <span>{event.date}</span>
                              </div>
                              
                              {event.venue && (
                                <div className="flex items-center gap-2">
                                  <MapPin className="w-3 h-3" />
                                  <span>{event.venue}</span>
                                </div>
                              )}
                              
                              {event.maxParticipants && (
                                <div className="flex items-center gap-2">
                                  <Users className="w-3 h-3" />
                                  <span>{event.currentParticipants || 0}/{event.maxParticipants}</span>
                                </div>
                              )}
                            </div>
                            
                            <p className="text-xs text-gray-600 mt-2 line-clamp-2">
                              {event.description}
                            </p>
                            
                            {event.registrationOpen && (
                              <Button size="sm" className="w-full mt-3 text-xs">
                                Register Now
                              </Button>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Hover Indicator */}
            <div className="group-hover:hidden mt-4 text-center">
              <p className="text-sm text-gray-600 italic">Hover to view the interactive calendar and detailed event information</p>
            </div>
          </CardContent>
        </Card>

        {/* Create Event Dialog */}
        <Dialog open={isCreateEventOpen} onOpenChange={setIsCreateEventOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Event</DialogTitle>
              <DialogDescription>
                {selectedDate 
                  ? `Create an event for ${selectedDate.toLocaleDateString()}`
                  : 'Create a new calendar event'
                }
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={createEventForm.handleSubmit(handleCreateEvent)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title">Event Title *</Label>
                  <Input {...createEventForm.register('title')} placeholder="Event name" />
                </div>
                <div>
                  <Label htmlFor="type">Event Type</Label>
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
              </div>
              
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea {...createEventForm.register('description')} rows={3} />
              </div>
              
              <div>
                <Label htmlFor="venue">Venue</Label>
                <Input {...createEventForm.register('venue')} placeholder="Event location" />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsCreateEventOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createEventMutation.isPending}>
                  {createEventMutation.isPending ? 'Creating...' : 'Create Event'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Upload Calendar Dialog */}
        <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Upload NKF Calendar Document</DialogTitle>
              <DialogDescription>
                Upload a calendar document to automatically populate events. Supported formats: PDF, DOC, DOCX, TXT.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="calendar-file">Calendar Document</Label>
                <Input
                  id="calendar-file"
                  type="file"
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                />
              </div>
              
              {uploadFile && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm"><strong>Selected:</strong> {uploadFile.name}</p>
                  <p className="text-xs text-gray-600">
                    The system will parse this document and extract event information automatically.
                  </p>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsUploadOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleFileUpload} 
                  disabled={!uploadFile || uploadCalendarMutation.isPending}
                >
                  {uploadCalendarMutation.isPending ? 'Uploading...' : 'Upload & Parse'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
}